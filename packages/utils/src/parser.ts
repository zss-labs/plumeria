import { transformStyleAttribute } from 'lightningcss';
import { readSource } from './sourceCache';
import { setStyleProp } from './styled';
import { resolveNamespaceMembers } from './namespaceImport';
import { componentFunctions, wrappedBindings } from './component';
import type {
  CSSObject,
  CSSValue,
  Tables,
  StaticTable,
  KeyframesHashTable,
  KeyframesObjectTable,
  ViewTransitionHashTable,
  VarTypeHashTable,
  PositionTryHashTable,
  ViewTransitionObjectTable,
  CreateHashTable,
  CreateObjectTable,
  CreateAtomicMapTable,
  CreateThemeHashTable,
  CreateThemeObjectTable,
  CreateThemeSelectorTable,
  CreateStaticHashTable,
  CreateStaticObjectTable,
  CreateTheme,
  Condition,
  TableEntry,
  SheetSink,
} from './types';

import { createTheme, themeHashOf } from './createTheme';

import { parseSync } from '@swc/core';
import type {
  Module,
  Expression,
  CallExpression,
  Identifier,
  KeyValueProperty,
  StringLiteral,
  NumericLiteral,
  BooleanLiteral,
  ObjectExpression,
  MemberExpression,
  TemplateLiteral,
  BinaryExpression,
  UnaryExpression,
  ParenthesisExpression,
  VariableDeclaration,
  VariableDeclarator,
  ExportDeclaration,
  ConditionalExpression,
  ImportSpecifier,
  HasSpan,
  JSXExpression,
  ArrowFunctionExpression,
  FunctionExpression,
  ArrayExpression,
} from '@swc/core';
import * as path from 'path';
import * as fs from 'fs';
import * as rs from '@rust-gear/glob';

import {
  camelToKebabCase,
  findInvalidSelector,
  MAX_SELECTOR_NESTING,
  stripSelectorComments,
  genBase36Hash,
} from 'zss-engine';
import { transpile } from './engine';
import type { CSSProperties } from 'zss-engine';
import { createViewTransition } from './viewTransition';
import { checkedVarTypeHash, createVarType } from './varType';
import { createPositionTry } from './positionTry';
import { DEFAULT_STYLE_PROP } from './constants';
import { needsCompile } from './stylePropFilter';
import { getStyleRecords } from './create';
import {
  styleFunctionsOf,
  hasFallback,
  resolveDynamicStyle,
  isDefinedArgument,
} from './dynamicKey';
import type { DynamicStyleTables } from './dynamicKey';
import type { StyleRecord } from './create';
import {
  getSourcePackages,
  resolveImportPath,
  resetImportResolutionCache,
  sourceDirsOf,
  sourcePackagesStale,
} from './resolver';

function hasLoneSurrogate(raw: string): boolean {
  let pendingHighSurrogate = false;
  for (let index = 0; index < raw.length; index++) {
    let code = raw.charCodeAt(index);
    if (code === 0x5c) {
      code = raw.charCodeAt(++index);
      if (code === 0x0d) {
        if (raw.charCodeAt(index + 1) === 0x0a) index++;
        continue;
      }
      if (code === 0x0a || code === 0x2028 || code === 0x2029) continue;
      if (code === 0x75) {
        if (raw[index + 1] === '{') {
          const end = raw.indexOf('}', index + 2);
          code = parseInt(raw.slice(index + 2, end), 16);
          index = end;
        } else {
          code = parseInt(raw.slice(index + 1, index + 5), 16);
          index += 4;
        }
      }
    }
    const lowSurrogate = code >= 0xdc00 && code <= 0xdfff;
    if (pendingHighSurrogate !== lowSurrogate) return true;
    pendingHighSurrogate = code >= 0xd800 && code <= 0xdbff;
  }
  return pendingHighSurrogate;
}

function wellFormed(value: string, raw: string | undefined): string {
  if (raw === undefined || !hasLoneSurrogate(raw)) return value;
  throw new Error(
    `[plumeria] The string "${value}" contains a lone surrogate, which CSS cannot represent. Write the complete character instead.`,
  );
}

const stringValue = (node: StringLiteral): string =>
  wellFormed(node.value, node.raw);

export function unwrapExpression(node: any): any {
  while (
    node &&
    [
      'ParenthesisExpression',
      'TsConstAssertion',
      'TsAsExpression',
      'TsSatisfiesExpression',
      'TsNonNullExpression',
      'TsTypeAssertion',
    ].includes(node.type)
  )
    node = node.expression;
  if (node?.type === 'OptionalChainingExpression')
    return unwrapExpression(node.base);
  if (node?.type === 'MemberExpression') {
    const object = unwrapExpression(node.object);
    if (object !== node.object) return { ...node, object };
  }
  return node;
}

const toIdent = (value: string): string => value.replace(/[^A-Za-z0-9-]/g, '');

const getMarkerVar = (id: string, pseudo: string): string => {
  const hash = genBase36Hash({ [id]: pseudo }, 1, 8);
  return `--${hash}-${id}-${toIdent(pseudo.split('(')[0])}`;
};

const hasImportant = (value: string): boolean => {
  if (!value.includes('!')) return false;
  try {
    return transformStyleAttribute({ code: Buffer.from(`--x:${value}`) })
      .code.toString()
      .endsWith('!important');
  } catch {
    return false;
  }
};

const markerVarOf = (method: string, id: string, pseudo: string): string => {
  const valid = [...id].every((char) => {
    const c = char.charCodeAt(0);
    return (
      (c >= 48 && c <= 57) ||
      (c >= 65 && c <= 90) ||
      (c >= 97 && c <= 122) ||
      c === 45 ||
      c === 95
    );
  });
  if (!valid)
    throw new Error(
      `[plumeria] css.${method}() id ${JSON.stringify(id)} can only contain letters, digits, "-" and "_".`,
    );
  return getMarkerVar(id, pseudo);
};

const isMarkerEntry = (name: string, value: unknown, pseudo: string) => {
  if (value !== 1) return false;
  const rest = /^--[^-]+-(.+)$/.exec(name)?.[1];
  const head = toIdent(pseudo.split('(')[0]);
  if (!rest?.endsWith(`-${head}`)) return false;
  return getMarkerVar(rest.slice(0, -head.length - 1), pseudo) === name;
};

const isStyleObject = (value: unknown): value is CSSObject =>
  typeof value === 'object' && value !== null;

const keepMarkers = (previous: CSSObject, obj: CSSObject) => {
  for (const key of Object.keys(previous)) {
    const existing = previous[key];
    const incoming = obj[key];
    if (
      !key.startsWith(':') ||
      existing === incoming ||
      !isStyleObject(existing) ||
      !isStyleObject(incoming)
    )
      continue;
    const entries = Object.entries(incoming);
    const onlyMarkers =
      entries.length > 0 &&
      entries.every(([name, value]) => isMarkerEntry(name, value, key));
    const merged: CSSObject = Object.create(null);
    for (const [name, value] of Object.entries(existing)) {
      if (
        !(name in incoming) &&
        (onlyMarkers || isMarkerEntry(name, value, key))
      )
        merged[name] = value;
    }
    if (Object.keys(merged).length > 0)
      obj[key] = Object.assign(merged, incoming);
  }
};

export const getRootIdentifier = (node: Expression): string | null => {
  node = unwrapExpression(node);
  if (t.isIdentifier(node)) {
    return node.value;
  }
  if (t.isMemberExpression(node)) {
    return getRootIdentifier(node.object);
  }
  if (t.isCallExpression(node)) {
    const callee = node.callee;
    if (callee.type !== 'Super' && callee.type !== 'Import') {
      return getRootIdentifier(callee as Expression);
    }
  }
  return null;
};

const EXPRESSION_KINDS: Record<string, string> = {
  NullLiteral: 'null',
  ObjectExpression: 'an object literal',
  ArrayExpression: 'an array literal',
  CallExpression: 'a function call',
  NewExpression: 'a new expression',
  ConditionalExpression: 'a conditional expression',
  ArrowFunctionExpression: 'a function',
  FunctionExpression: 'a function',
  TaggedTemplateExpression: 'a tagged template',
  AwaitExpression: 'an await expression',
};

export const expressionLabel = (node: Expression): string => {
  node = unwrapExpression(node);
  if (t.isIdentifier(node)) return node.value;
  if (t.isStringLiteral(node)) return `'${node.value}'`;
  if (t.isNumericLiteral(node)) return String(node.value);
  if (t.isMemberExpression(node)) {
    const property = node.property;
    if (property.type === 'Identifier')
      return `${expressionLabel(node.object)}.${property.value}`;
    if (property.type === 'Computed')
      return `${expressionLabel(node.object)}[${expressionLabel(property.expression)}]`;
  }
  return EXPRESSION_KINDS[node.type] ?? 'an expression';
};

const getNamespaceMember = (
  node: Expression,
  rootName: string,
): string | null => {
  node = unwrapExpression(node);
  if (t.isCallExpression(node)) {
    const callee = node.callee;
    if (callee.type === 'Super' || callee.type === 'Import') return null;
    return getNamespaceMember(callee as Expression, rootName);
  }
  if (t.isMemberExpression(node)) {
    const object = unwrapExpression(node.object);
    if (t.isIdentifier(object) && object.value === rootName) {
      return t.isIdentifier(node.property) ? node.property.value : null;
    }
    return getNamespaceMember(object, rootName);
  }
  return null;
};

export function resolveOriginError(
  node: Expression,
  rootName: string | null,
  localImports: Record<string, { actualPath: string; importedName: string }>,
): { filePath: string; message: string } | undefined {
  const origin = rootName ? localImports[rootName] : undefined;
  if (!origin) return undefined;
  const exportName =
    origin.importedName === '*' && rootName
      ? (getNamespaceMember(node, rootName) ?? '*')
      : origin.importedName;
  return resolveFileError(origin.actualPath, exportName);
}

export function resolveComponentKey(
  nameNode: any,
  filePath: string,
  localImports: Record<string, { actualPath: string; importedName: string }>,
): string | null {
  if (nameNode?.type === 'Identifier') {
    const name = nameNode.value;
    if (name[0] !== name[0].toUpperCase()) return null;
    const site = aliased(resolveBinding(filePath, name, localImports));
    return `${site.filePath}-${site.localName}`;
  }
  if (nameNode?.type !== 'JSXMemberExpression') return null;

  const links: string[] = [];
  let current = nameNode;
  while (current.type === 'JSXMemberExpression') {
    if (current.property?.type !== 'Identifier') return null;
    links.unshift(current.property.value);
    current = current.object;
  }
  if (current.type !== 'Identifier') return null;

  let site = resolveBinding(filePath, current.value, localImports);
  for (const link of links) {
    site = resolveExport(site.filePath, link) ??
      followImport(site.filePath, link) ?? {
        filePath: site.filePath,
        localName: link,
      };
  }
  site = aliased(site);
  return `${site.filePath}-${site.localName}`;
}

type Site = { filePath: string; localName: string };

function aliased(site: Site, visited = new Set<string>()): Site {
  const alias = fileCache[site.filePath]?.exports?.aliases[site.localName];
  const key = `${site.filePath}-${site.localName}`;
  if (!alias || visited.has(key)) return site;
  visited.add(key);
  if (alias.source === null)
    return aliased(
      { filePath: site.filePath, localName: alias.localName },
      visited,
    );
  const actualPath = resolveImportPath(alias.source, site.filePath);
  if (!actualPath) return site;
  return aliased(
    resolveExport(actualPath, alias.localName) ?? {
      filePath: actualPath,
      localName: alias.localName,
    },
    visited,
  );
}

function resolveBinding(
  filePath: string,
  name: string,
  localImports: Record<string, { actualPath: string; importedName: string }>,
): { filePath: string; localName: string } {
  const imported = localImports[name];
  if (!imported) return { filePath, localName: name };
  if (imported.importedName === '*') {
    return { filePath: imported.actualPath, localName: name };
  }
  return (
    resolveExport(imported.actualPath, imported.importedName) ?? {
      filePath: imported.actualPath,
      localName: imported.importedName,
    }
  );
}

function followImport(
  filePath: string,
  name: string,
): { filePath: string; localName: string } | null {
  const imported = fileCache[filePath]?.exports?.imports?.[name];
  if (!imported || imported.importedName === '*') return null;
  const actualPath = resolveImportPath(imported.source, filePath);
  if (!actualPath) return null;
  return (
    resolveExport(actualPath, imported.importedName) ?? {
      filePath: actualPath,
      localName: imported.importedName,
    }
  );
}

export const t = {
  isObjectExpression: (node: any): node is ObjectExpression =>
    node?.type === 'ObjectExpression',
  isObjectProperty: (node: any): node is KeyValueProperty =>
    node?.type === 'KeyValueProperty',
  isIdentifier: (node: any, opts?: { name?: string }): node is Identifier => {
    if (node?.type !== 'Identifier') return false;
    if (opts?.name && node.value !== opts.name) return false;
    return true;
  },
  isStringLiteral: (node: any): node is StringLiteral =>
    node?.type === 'StringLiteral',
  isNumericLiteral: (node: any): node is NumericLiteral =>
    node?.type === 'NumericLiteral',
  isBooleanLiteral: (node: any): node is BooleanLiteral =>
    node?.type === 'BooleanLiteral',
  isMemberExpression: (node: any): node is MemberExpression =>
    node?.type === 'MemberExpression',
  isUnaryExpression: (node: any): node is UnaryExpression =>
    node?.type === 'UnaryExpression',
  isParenthesisExpression: (node: any): node is ParenthesisExpression =>
    node?.type === 'ParenthesisExpression',
  isTemplateLiteral: (node: any): node is TemplateLiteral =>
    node?.type === 'TemplateLiteral',
  isBinaryExpression: (node: any): node is BinaryExpression =>
    node?.type === 'BinaryExpression',
  isVariableDeclaration: (node: any): node is VariableDeclaration =>
    node?.type === 'VariableDeclaration',
  isExportDeclaration: (node: any): node is ExportDeclaration =>
    node?.type === 'ExportDeclaration',
  isVariableDeclarator: (node: any): node is VariableDeclarator =>
    node?.type === 'VariableDeclarator',
  isCallExpression: (node: any): node is CallExpression =>
    node?.type === 'CallExpression',
  isNullLiteral: (node: any): boolean => node?.type === 'NullLiteral',
  isConditionalExpression: (node: any): node is ConditionalExpression =>
    node?.type === 'ConditionalExpression',
  isArrowFunctionExpression: (node: any): node is ArrowFunctionExpression =>
    node?.type === 'ArrowFunctionExpression',
  isFunctionExpression: (node: any): node is FunctionExpression =>
    node?.type === 'FunctionExpression',
};

export function traverse(
  node: Module | JSXExpression,
  visitor: { [key: string]: (path: { node: any; stop: () => void }) => void },
) {
  let stopped = false;
  const stop = () => {
    stopped = true;
  };

  function walk(n: any) {
    if (stopped) return;
    if (!n || typeof n !== 'object') return;

    if (n.type && visitor[n.type]) {
      visitor[n.type]({ node: n, stop });
    }

    for (const key in n) {
      if (key === 'span') continue;
      const child = n[key];
      if (Array.isArray(child)) {
        for (const c of child) {
          walk(c);
        }
      } else {
        walk(child);
      }
    }
  }
  walk(node);
}

/*
These internal functions are executed through the loader function, so they are already comprehensively covered by the current tests.
Implementation details: These are implementation details that are not exposed, and you end up testing the implementation instead of the behavior.
*/

export function objectExpressionToObject(
  node: ObjectExpression,
  staticTable: StaticTable,
  keyframesHashTable: KeyframesHashTable,
  viewTransitionHashTable: ViewTransitionHashTable,
  createThemeHashTable: CreateThemeHashTable,
  createThemeObjectTable: CreateThemeObjectTable,
  createHashTable: CreateHashTable,
  createStaticHashTable: CreateStaticHashTable,
  createStaticObjectTable: CreateStaticObjectTable,
  resolveVariable?: (name: string) => any,
  varTypeHashTable: VarTypeHashTable = {},
  positionTryHashTable: PositionTryHashTable = {},
): CSSObject {
  const obj: CSSObject = Object.create(null);

  const applyProperty = (prop: (typeof node.properties)[number]) => {
    if (prop.type === 'SpreadElement') {
      const arg = prop.arguments;
      const spreadVal = evaluateExpression(
        arg,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        varTypeHashTable,
        positionTryHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createStaticHashTable,
        createStaticObjectTable,
      );
      if (typeof spreadVal === 'object' && spreadVal !== null) {
        Object.assign(obj, spreadVal);
      } else if (
        spreadVal === null &&
        !t.isNullLiteral(unwrapExpression(arg))
      ) {
        throw new Error(
          `[plumeria] Cannot spread ${expressionLabel(arg)} at build time. Spread a const object, or pass a runtime value through the function form, css.create({ name: (value) => ({ ... }) }).`,
        );
      }
      return;
    }

    // Handle shorthand properties: { width } => { width: width }
    if (t.isIdentifier(prop) && !t.isObjectProperty(prop)) {
      const key = prop.value;
      if (resolveVariable) {
        const resolved = resolveVariable(key);
        if (resolved !== undefined) {
          obj[key] = resolved;
          return;
        }
      }
      try {
        obj[key] = evaluateExpression(
          prop,
          staticTable,
          keyframesHashTable,
          viewTransitionHashTable,
          varTypeHashTable,
          positionTryHashTable,
          createThemeHashTable,
          createThemeObjectTable,
          createStaticHashTable,
          createStaticObjectTable,
        ) as CSSValue;
      } catch {
        // Left unset: an argument passes it at runtime, a style fails the value check.
      }
      return;
    }

    if (!t.isObjectProperty(prop)) {
      throw new Error(
        `[plumeria] Cannot read the method or accessor "${(prop as any).key?.value ?? ''}" at build time. Write it as a plain property.`,
      );
    }

    const rawKey = getPropertyKey(
      prop.key,
      staticTable,
      keyframesHashTable,
      viewTransitionHashTable,
      varTypeHashTable,
      positionTryHashTable,
      createThemeHashTable,
      createThemeObjectTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
    if (!rawKey) return;
    const key =
      typeof rawKey === 'string' ? stripSelectorComments(rawKey) : rawKey;

    if (
      typeof key === 'string' &&
      (key.startsWith(':') || key.startsWith('['))
    ) {
      const nesting = findInvalidSelector(key);
      if (nesting?.kind === 'same-name')
        throw new Error(
          `[plumeria] "${nesting.name}()" cannot be nested inside another "${nesting.name}()": "${key}". Rewrite the selector without nesting.`,
        );
      if (nesting?.kind === 'stray-quote')
        throw new Error(
          `[plumeria] Unexpected quote in selector: "${key}". Close the string inside brackets or parentheses, or remove the quote.`,
        );
      if (nesting?.kind === 'too-deep')
        throw new Error(
          `[plumeria] Selector nests deeper than ${MAX_SELECTOR_NESTING} levels: "${key}". Rewrite the selector with fewer levels.`,
        );
    }

    const val = unwrapExpression(prop.value);

    if (t.isIdentifier(val) || t.isMemberExpression(val)) {
      if (resolveVariable && t.isMemberExpression(val)) {
        const root = getRootIdentifier(val);
        const resolved = root ? resolveVariable(root) : undefined;
        if (resolved !== undefined && root) {
          const member = resolveStaticTableMemberExpression(
            val,
            Object.assign(Object.create(staticTable) as StaticTable, {
              [root]: resolved,
            }),
          );
          if (member === undefined)
            throw new Error(
              `[plumeria] Unknown style member: ${expressionLabel(val)} does not exist.`,
            );
          obj[key] = member;
          return;
        }
      }

      const resolvedKeyframe = resolveKeyframesTableMemberExpression(
        val,
        keyframesHashTable,
      );
      if (resolvedKeyframe !== undefined) {
        obj[key] = 'kf-' + resolvedKeyframe;
        return;
      }
      const resolvedViewTransitioin =
        resolveViewTransitionTableMemberExpression(
          val,
          viewTransitionHashTable,
        );
      if (resolvedViewTransitioin !== undefined) {
        obj[key] = 'vt-' + resolvedViewTransitioin;
        return;
      }
      if (t.isIdentifier(val) && varTypeHashTable[val.value] !== undefined) {
        obj[key] = '--pr-' + varTypeHashTable[val.value];
        return;
      }
      if (
        t.isIdentifier(val) &&
        positionTryHashTable[val.value] !== undefined
      ) {
        obj[key] = '--pt-' + positionTryHashTable[val.value];
        return;
      }
      const resolvedCreate = resolveCreateTableMemberExpression(
        val,
        createHashTable,
      );
      if (resolvedCreate !== undefined) {
        obj[key] = 'cr-' + resolvedCreate;
        return;
      }
      const resolvedTheme = resolveCreateThemeTableMemberExpressionByNode(
        val,
        staticTable,
        createThemeHashTable,
        createThemeObjectTable,
      );
      if (resolvedTheme !== undefined) {
        obj[key] = resolvedTheme;
        return;
      }
      const resolvedStatic = resolveCreateStaticTableMemberExpression(
        val,
        staticTable,
        createStaticHashTable,
        createStaticObjectTable,
      );
      if (resolvedStatic !== undefined) {
        obj[key] = resolvedStatic;
        return;
      }
    }

    if (
      t.isStringLiteral(val) ||
      t.isNumericLiteral(val) ||
      t.isBooleanLiteral(val)
    ) {
      obj[key] = t.isStringLiteral(val) ? stringValue(val) : val.value;
    } else if (t.isUnaryExpression(val)) {
      obj[key] = evaluateExpression(
        val,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        varTypeHashTable,
        positionTryHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createStaticHashTable,
        createStaticObjectTable,
      ) as CSSValue;
    } else if (t.isObjectExpression(val)) {
      obj[key] = objectExpressionToObject(
        val,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createHashTable,
        createStaticHashTable,
        createStaticObjectTable,
        resolveVariable,
        varTypeHashTable,
        positionTryHashTable,
      );
    } else if (t.isBinaryExpression(val) || t.isTemplateLiteral(val)) {
      obj[key] = evaluateExpression(
        val,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        varTypeHashTable,
        positionTryHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createStaticHashTable,
        createStaticObjectTable,
      ) as CSSObject;
    } else if (t.isMemberExpression(val)) {
      const resolved = resolveStaticTableMemberExpression(val, staticTable);
      if (resolved !== undefined) {
        obj[key] = resolved;
      }
    } else if (t.isIdentifier(val)) {
      if (resolveVariable) {
        const resolved = resolveVariable(val.value);
        if (resolved !== undefined) {
          obj[key] = resolved;
          return;
        }
      }
      if (staticTable[val.value] !== undefined) {
        obj[key] = staticTable[val.value];
      }
    }
  };

  node.properties.forEach((prop) => {
    const previous = { ...obj };
    applyProperty(prop);
    if (prop.type !== 'SpreadElement') {
      for (const key in obj) {
        const value = obj[key];
        if (
          value !== previous[key] &&
          typeof value === 'string' &&
          hasImportant(value)
        ) {
          throw new Error(
            `[plumeria] !important is not supported: "${key}: ${value}". Remove it.`,
          );
        }
      }
    }
    keepMarkers(previous, obj);
  });

  return obj;
}

export function collectLocalConstNodes(ast: Module): Map<string, any> {
  const decls = new Map<string, any>();

  for (const node of ast.body) {
    let declarations: VariableDeclarator[] = [];

    if (t.isVariableDeclaration(node)) {
      declarations = node.declarations;
    } else if (
      t.isExportDeclaration(node) &&
      t.isVariableDeclaration(node.declaration)
    ) {
      declarations = node.declaration.declarations;
    }

    for (const decl of declarations) {
      if (
        t.isVariableDeclarator(decl) &&
        t.isIdentifier(decl.id) &&
        decl.init
      ) {
        decls.set(decl.id.value, decl.init);
      }
    }
  }

  return decls;
}

export function collectLocalConsts(ast: Module): Record<string, any> {
  const localConsts: Record<string, any> = {};
  const decls = collectLocalConstNodes(ast);

  const visiting = new Set<string>();

  function resolveValue(name: string): any {
    if (localConsts[name] !== undefined) return localConsts[name];
    if (!decls.has(name) || visiting.has(name)) return undefined;

    visiting.add(name);
    const init = unwrapExpression(decls.get(name));
    let result: any;
    try {
      if (
        t.isStringLiteral(init) ||
        t.isNumericLiteral(init) ||
        t.isBooleanLiteral(init)
      ) {
        result = t.isStringLiteral(init) ? stringValue(init) : init.value;
      } else if (t.isIdentifier(init)) {
        result = resolveValue(init.value);
      } else if (t.isObjectExpression(init)) {
        result = objectExpressionToObject(
          init,
          localConsts,
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          resolveValue,
        );
      } else if (
        t.isBinaryExpression(init) ||
        t.isTemplateLiteral(init) ||
        t.isUnaryExpression(init)
      ) {
        result = evaluateExpression(
          init,
          localConsts,
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
        );
      }
    } catch (e) {
      // Ignore
    }

    visiting.delete(name);
    if (result !== undefined) {
      localConsts[name] = result;
    }
    return result;
  }

  for (const name of decls.keys()) {
    resolveValue(name);
  }

  return localConsts;
}

function paramNames(func: ArrowFunctionExpression | FunctionExpression) {
  const names = new Set<string>();
  const add = (pattern: any) => {
    if (!pattern) return;
    if (t.isIdentifier(pattern)) {
      names.add(pattern.value);
    } else if (pattern.type === 'ObjectPattern') {
      for (const item of pattern.properties ?? []) {
        if (item.type === 'AssignmentPatternProperty') add(item.key);
        else if (item.type === 'KeyValuePatternProperty') add(item.value);
        else if (item.type === 'RestElement') add(item.argument);
      }
    } else if (pattern.type === 'ArrayPattern') {
      (pattern.elements ?? []).forEach(add);
    } else if (pattern.type === 'AssignmentPattern') {
      add(pattern.left);
    } else if (pattern.type === 'RestElement') {
      add(pattern.argument);
    }
  };
  func.params.forEach((param: any) => add(param?.pat ?? param));
  return names;
}

// True when the subtree reads one of the function's own parameters, which is
// the one thing the defining file cannot resolve on the consumer's behalf.
export function readsParams(node: any, params: Set<string>): boolean {
  if (Array.isArray(node))
    return node.some((item) => readsParams(item, params));
  if (!node || typeof node !== 'object') return false;
  if (node.type === 'Identifier') return params.has(node.value);
  if (node.type === 'KeyValueProperty') return readsParams(node.value, params);
  if (node.type === 'MemberExpression')
    return (
      readsParams(node.object, params) ||
      (node.property?.type === 'Computed' && readsParams(node.property, params))
    );
  return Object.entries(node).some(
    ([key, child]) => key !== 'span' && readsParams(child, params),
  );
}

function literalFromValue(value: CSSValue, span: any): any {
  if (typeof value === 'string') return { type: 'StringLiteral', span, value };
  if (typeof value === 'number') return { type: 'NumericLiteral', span, value };
  if (typeof value === 'boolean')
    return { type: 'BooleanLiteral', span, value };
  if (typeof value !== 'object' || value === null) return undefined;

  const properties = [];
  for (const [key, entry] of Object.entries(value)) {
    const node = literalFromValue(entry, span);
    if (!node) return undefined;
    properties.push({
      type: 'KeyValueProperty',
      key: { type: 'StringLiteral', span, value: key },
      value: node,
    });
  }
  return { type: 'ObjectExpression', span, properties };
}

// A function key is stored as source and evaluated again where it is called,
// so every name it reads other than its own parameters is resolved here, in
// the file that declares it, and written back into the stored AST as a value.
function inlineOuterScope(
  objExpression: ObjectExpression,
  resolveProperty: (property: any) => CSSObject,
): ObjectExpression {
  const rewriteProperty = (prop: any, params: Set<string>): any => {
    if (prop.type === 'KeyValueProperty') {
      if (prop.key?.type === 'Computed') {
        const expression = rewriteExpression(prop.key.expression, params);
        prop = { ...prop, key: { ...prop.key, expression } };
      }
      const val = prop.value;
      if (val.type === 'ObjectExpression') {
        const rewritten = rewriteObject(val, params);
        return rewritten === val ? prop : { ...prop, value: rewritten };
      }
      if (
        t.isStringLiteral(val) ||
        t.isNumericLiteral(val) ||
        t.isBooleanLiteral(val)
      )
        return prop;
    } else if (prop.type !== 'SpreadElement' && !t.isIdentifier(prop)) {
      return prop;
    }
    if (readsParams(prop, params)) {
      if (prop.type !== 'KeyValueProperty') return prop;
      const value = rewriteExpression(prop.value, params);
      return value === prop.value ? prop : { ...prop, value };
    }

    const entries = Object.entries(resolveProperty(prop));
    if (entries.length === 0) return prop;

    const span = (prop.value ?? prop).span;
    if (prop.type === 'KeyValueProperty') {
      const value = literalFromValue(entries[0][1], span);
      return value ? { ...prop, value } : prop;
    }

    const properties = [];
    for (const [key, entry] of entries) {
      const value = literalFromValue(entry, span);
      if (!value) return prop;
      properties.push({
        type: 'KeyValueProperty',
        key: { type: 'StringLiteral', span, value: key },
        value,
      });
    }
    return properties;
  };

  // One value can hold a parameter and a name from the declaring file at once,
  // so the halves are settled apart from each other.
  const rewriteExpression = (node: any, params: Set<string>): any => {
    if (!node || typeof node !== 'object') return node;
    if (!readsParams(node, params)) {
      const entries = Object.entries(
        resolveProperty({
          type: 'KeyValueProperty',
          key: { type: 'Identifier', span: node.span, value: 'value' },
          value: node,
        }),
      );
      if (entries.length !== 1) return node;
      return literalFromValue(entries[0][1], node.span) ?? node;
    }

    if (node.type === 'ObjectExpression') return rewriteObject(node, params);
    if (node.type === 'ParenthesisExpression') {
      const inner = rewriteExpression(node.expression, params);
      return inner === node.expression ? node : { ...node, expression: inner };
    }
    if (node.type === 'TemplateLiteral') {
      let changed = false;
      const expressions = node.expressions.map((expr: any) => {
        const rewritten = rewriteExpression(expr, params);
        if (rewritten !== expr) changed = true;
        return rewritten;
      });
      return changed ? { ...node, expressions } : node;
    }
    if (node.type === 'BinaryExpression') {
      const left = rewriteExpression(node.left, params);
      const right = rewriteExpression(node.right, params);
      return left === node.left && right === node.right
        ? node
        : { ...node, left, right };
    }
    return node;
  };

  const rewriteObject = (
    node: ObjectExpression,
    params: Set<string>,
  ): ObjectExpression => {
    let changed = false;
    const properties: any[] = [];
    for (const prop of node.properties) {
      const rewritten = rewriteProperty(prop, params);
      if (rewritten !== prop) changed = true;
      if (Array.isArray(rewritten)) properties.push(...rewritten);
      else properties.push(rewritten);
    }
    return changed ? { ...node, properties } : node;
  };

  const rewriteBody = (node: any, params: Set<string>): any => {
    if (node?.type === 'ParenthesisExpression') {
      const inner = rewriteBody(node.expression, params);
      return inner === node.expression ? node : { ...node, expression: inner };
    }
    if (node?.type === 'BlockStatement') {
      const first = node.stmts?.[0];
      if (first?.type !== 'ReturnStatement' || !first.argument) return node;
      const inner = rewriteBody(first.argument, params);
      if (inner === first.argument) return node;
      const stmts = [{ ...first, argument: inner }, ...node.stmts.slice(1)];
      return { ...node, stmts };
    }
    if (node?.type === 'ObjectExpression') return rewriteObject(node, params);
    return node;
  };

  let changed = false;
  const properties = objExpression.properties.map((prop: any) => {
    if (
      prop.type !== 'KeyValueProperty' ||
      (prop.value.type !== 'ArrowFunctionExpression' &&
        prop.value.type !== 'FunctionExpression')
    )
      return prop;

    const func = prop.value;
    const names = paramNames(func);
    const rewriteParam = (p: any): any => {
      if (!p || typeof p !== 'object') return p;
      if (p.type === 'AssignmentPattern')
        return { ...p, right: rewriteExpression(p.right, names) };
      if (p.type === 'AssignmentPatternProperty' && p.value)
        return { ...p, value: rewriteExpression(p.value, names) };
      if (p.pat) return { ...p, pat: rewriteParam(p.pat) };
      if (p.properties)
        return { ...p, properties: p.properties.map(rewriteParam) };
      if (p.type === 'KeyValuePatternProperty')
        return { ...p, value: rewriteParam(p.value) };
      return p;
    };
    const params = func.params.map(rewriteParam);
    const body = rewriteBody(func.body, names);
    changed = true;
    return { ...prop, value: { ...func, body, params } };
  });

  return changed ? { ...objExpression, properties } : objExpression;
}

/* istanbul ignore next */
function getPropertyKey(
  node: any,
  staticTable: StaticTable,
  keyframesHashTable: KeyframesHashTable,
  viewTransitionHashTable: ViewTransitionHashTable,
  varTypeHashTable: VarTypeHashTable,
  positionTryHashTable: PositionTryHashTable,
  createThemeHashTable: CreateThemeHashTable,
  createThemeObjectTable: CreateThemeObjectTable,
  createStaticHashTable: CreateStaticHashTable,
  createStaticObjectTable: CreateStaticObjectTable,
): string | number {
  if (t.isIdentifier(node)) {
    return node.value;
  }
  if (t.isStringLiteral(node)) {
    return stringValue(node);
  }
  if (node?.type === 'NumericLiteral') {
    throw new Error(
      `[plumeria] The style key ${node.value} is a number. Style keys have to be names — quote it as '${node.value}' or rename it.`,
    );
  }
  if (node.type === 'Computed') {
    const expr = node.expression;
    if (t.isStringLiteral(expr)) {
      return stringValue(expr);
    }
    if (t.isIdentifier(expr)) {
      if (
        staticTable[expr.value] &&
        typeof staticTable[expr.value] === 'string'
      ) {
        return staticTable[expr.value] as string;
      }
      if (varTypeHashTable[expr.value] !== undefined) {
        return '--pr-' + varTypeHashTable[expr.value];
      }
      if (positionTryHashTable[expr.value] !== undefined) {
        return '--pt-' + positionTryHashTable[expr.value];
      }
    }
    if (t.isCallExpression(expr)) {
      const result = evaluateExpression(
        expr,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        varTypeHashTable,
        positionTryHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createStaticHashTable,
        createStaticObjectTable,
      );
      if (typeof result === 'string') return result;
    }
    if (t.isMemberExpression(expr)) {
      const result = resolveStaticTableMemberExpression(expr, staticTable);
      if (typeof result === 'string') return result;

      const staticResult = resolveCreateStaticTableMemberExpression(
        expr,
        staticTable,
        createStaticHashTable,
        createStaticObjectTable,
      );
      if (typeof staticResult === 'string') return staticResult;

      const themeResult = resolveCreateThemeTableMemberExpressionByNode(
        expr,
        staticTable,
        createThemeHashTable,
        createThemeObjectTable,
      );
      if (typeof themeResult === 'string') return themeResult;
    }
    if (t.isTemplateLiteral(expr)) {
      return evaluateTemplateLiteral(
        expr,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        varTypeHashTable,
        positionTryHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createStaticHashTable,
        createStaticObjectTable,
      );
    }
    if (t.isBinaryExpression(expr)) {
      return evaluateBinaryExpression(
        expr,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        varTypeHashTable,
        positionTryHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createStaticHashTable,
        createStaticObjectTable,
      );
    }
    throw new Error(
      `[plumeria] Cannot inline the computed key [${expressionLabel(expr)}] at build time. Declare it with css.createStatic, such as const breakpoints = css.createStatic({ sm: '...' }), and read it as [breakpoints.sm]. A definition in a package needs a plumeria export condition.`,
    );
  }

  if (t.isTemplateLiteral(node)) {
    return evaluateTemplateLiteral(
      node,
      staticTable,
      keyframesHashTable,
      viewTransitionHashTable,
      varTypeHashTable,
      positionTryHashTable,
      createThemeHashTable,
      createThemeObjectTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
  }

  if (t.isBinaryExpression(node)) {
    return evaluateBinaryExpression(
      node,
      staticTable,
      keyframesHashTable,
      viewTransitionHashTable,
      varTypeHashTable,
      positionTryHashTable,
      createThemeHashTable,
      createThemeObjectTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
  }
  return '';
}
/* istanbul ignore next */
function evaluateTemplateLiteral(
  node: TemplateLiteral,
  staticTable: StaticTable,
  keyframesHashTable: KeyframesHashTable,
  viewTransitionHashTable: ViewTransitionHashTable,
  varTypeHashTable: VarTypeHashTable,
  positionTryHashTable: PositionTryHashTable,
  createThemeHashTable: CreateThemeHashTable,
  createThemeObjectTable: CreateThemeObjectTable,
  createStaticHashTable: CreateStaticHashTable,
  createStaticObjectTable: CreateStaticObjectTable,
): string {
  let result = '';

  for (let i = 0; i < node.quasis.length; i++) {
    const quasi = node.quasis[i];
    result += quasi.cooked ? wellFormed(quasi.cooked, quasi.raw) : quasi.raw;

    if (i < node.expressions.length) {
      const expr = node.expressions[i];
      const evaluatedExpr = evaluateExpression(
        expr as Expression,
        staticTable,
        keyframesHashTable,
        viewTransitionHashTable,
        varTypeHashTable,
        positionTryHashTable,
        createThemeHashTable,
        createThemeObjectTable,
        createStaticHashTable,
        createStaticObjectTable,
      );
      if (evaluatedExpr === null || typeof evaluatedExpr === 'object')
        throw new Error(
          `[plumeria] Template value cannot be resolved to a primitive: ${expressionLabel(expr as Expression)} inside \${} must resolve to a string or number at build time.`,
        );
      result += String(evaluatedExpr);
    }
  }

  return result;
}

/* istanbul ignore next */
function evaluateBinaryExpression(
  node: BinaryExpression,
  staticTable: StaticTable,
  keyframesHashTable: KeyframesHashTable,
  viewTransitionHashTable: ViewTransitionHashTable,
  varTypeHashTable: VarTypeHashTable,
  positionTryHashTable: PositionTryHashTable,
  createThemeHashTable: CreateThemeHashTable,
  createThemeObjectTable: CreateThemeObjectTable,
  createStaticHashTable: CreateStaticHashTable,
  createStaticObjectTable: CreateStaticObjectTable,
): any {
  const left = evaluateExpression(
    node.left as Expression,
    staticTable,
    keyframesHashTable,
    viewTransitionHashTable,
    varTypeHashTable,
    positionTryHashTable,
    createThemeHashTable,
    createThemeObjectTable,
    createStaticHashTable,
    createStaticObjectTable,
  );
  if (node.operator === '&&' && !left) return left;
  if (node.operator === '||' && left) return left;
  if (node.operator === '??' && left !== null) return left;
  const right = evaluateExpression(
    node.right as Expression,
    staticTable,
    keyframesHashTable,
    viewTransitionHashTable,
    varTypeHashTable,
    positionTryHashTable,
    createThemeHashTable,
    createThemeObjectTable,
    createStaticHashTable,
    createStaticObjectTable,
  );

  if (['&&', '||', '??'].includes(node.operator)) return right;
  if (typeof left === 'number' && typeof right === 'number') {
    if (node.operator === '+') {
      return left + right;
    }
    if (node.operator === '-') {
      return left - right;
    }
    if (node.operator === '*') {
      return left * right;
    }
    if (node.operator === '/') {
      return left / right;
    }
    if (node.operator === '%') {
      return left % right;
    }
    if (node.operator === '**') {
      return left ** right;
    }
    if (node.operator === '&') {
      return left & right;
    }
    if (node.operator === '<<') {
      return left << right;
    }
    if (node.operator === '>>') {
      return left >> right;
    }
    if (node.operator === '>>>') {
      return left >>> right;
    }
    if (node.operator === '^') {
      return left ^ right;
    }
    if (node.operator === '|') {
      return left | right;
    }
  }

  if (
    node.operator === '+' &&
    left !== null &&
    right !== null &&
    typeof left !== 'object' &&
    typeof right !== 'object'
  ) {
    return String(left) + String(right);
  }

  if (
    ['+', '-', '*', '/', '%', '**', '&', '<<', '>>', '>>>', '^', '|'].includes(
      node.operator,
    )
  ) {
    const expected = node.operator === '+' ? 'non-null primitive' : 'numeric';
    const leftType = left === null ? 'null' : typeof left;
    const rightType = right === null ? 'null' : typeof right;
    throw new Error(
      `[plumeria] Binary operator ${node.operator} requires ${expected} operands; received ${leftType} and ${rightType}.`,
    );
  }

  throw new Error(
    `[plumeria] Unsupported binary operator: ${node.operator}. Use arithmetic, bitwise, &&, ||, or ?? operators, which can be resolved at build time.`,
  );
}

const coreCalls = new WeakMap<
  CallExpression,
  { method: string; root: string }
>();
let shadowedNames: ReadonlySet<string> = new Set();

export const setShadowedNames = (names: ReadonlySet<string>) => {
  const previous = shadowedNames;
  shadowedNames = names;
  return previous;
};

export function bindMarkerCalls(ast: Module) {
  const aliases = new Map<string, string>();
  for (const stmt of ast.body) {
    if (
      stmt.type !== 'ImportDeclaration' ||
      stmt.source.value !== '@plumeria/core'
    )
      continue;
    for (const spec of stmt.specifiers)
      aliases.set(
        spec.local.value,
        spec.type === 'ImportSpecifier'
          ? (spec.imported ?? spec.local).value
          : 'NAMESPACE',
      );
  }
  if (!aliases.size) return;
  traverse(ast, {
    CallExpression({ node }: { node: CallExpression }) {
      const { callee } = node;
      if (t.isIdentifier(callee)) {
        const method = aliases.get(callee.value);
        if (method) coreCalls.set(node, { method, root: callee.value });
      } else if (
        t.isMemberExpression(callee) &&
        t.isIdentifier(callee.object) &&
        t.isIdentifier(callee.property) &&
        aliases.get(callee.object.value) === 'NAMESPACE'
      )
        coreCalls.set(node, {
          method: callee.property.value,
          root: callee.object.value,
        });
    },
  });
}

/* istanbul ignore next */
function evaluateCallExpression(
  node: CallExpression,
  staticTable: StaticTable,
): string | CSSObject | null {
  const call = coreCalls.get(node);
  const method =
    call && !shadowedNames.has(call.root) ? call.method : undefined;

  if (!method) return null;

  if (method === 'marker') {
    const args = node.arguments;
    if (args.length >= 2) {
      const id = evaluateExpression(
        args[0].expression,
        staticTable,
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
      );
      const pseudo = evaluateExpression(
        args[1].expression,
        staticTable,
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
      );
      if (typeof id === 'string' && typeof pseudo === 'string') {
        const varName = markerVarOf(method, id, pseudo);
        return {
          [pseudo]: {
            [varName]: 1,
          },
        };
      }
    }
  }

  if (method === 'extended') {
    const args = node.arguments;
    if (args.length >= 2) {
      const id = evaluateExpression(
        args[0].expression,
        staticTable,
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
      );
      const pseudo = evaluateExpression(
        args[1].expression,
        staticTable,
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
      );
      if (typeof id === 'string' && typeof pseudo === 'string') {
        const varName = markerVarOf(method, id, pseudo);
        return `@container style(${varName}: 1)`;
      }
    }
  }

  return null;
}

/* istanbul ignore next */
function evaluateExpression(
  node: Expression,
  staticTable: StaticTable,
  keyframesHashTable: KeyframesHashTable,
  viewTransitionHashTable: ViewTransitionHashTable,
  varTypeHashTable: VarTypeHashTable,
  positionTryHashTable: PositionTryHashTable,
  createThemeHashTable: CreateThemeHashTable,
  createThemeObjectTable: CreateThemeObjectTable,
  createStaticHashTable: CreateStaticHashTable,
  createStaticObjectTable: CreateStaticObjectTable,
): string | number | boolean | null | CSSObject {
  node = unwrapExpression(node);
  if (t.isCallExpression(node)) {
    return evaluateCallExpression(node, staticTable);
  }
  if (t.isStringLiteral(node)) {
    return stringValue(node);
  }

  if (t.isNumericLiteral(node)) {
    return node.value;
  }

  if (t.isBooleanLiteral(node)) {
    return node.value;
  }

  if (t.isNullLiteral(node)) {
    return null;
  }

  if (t.isIdentifier(node)) {
    if (staticTable[node.value] !== undefined) {
      return staticTable[node.value];
    }

    // The same binding read as a value elsewhere carries its prefix, and the
    // prefix is what names the rule in the sheet. Reading it through a template
    // or a concatenation has to yield the same string.
    if (keyframesHashTable[node.value] !== undefined) {
      return 'kf-' + keyframesHashTable[node.value];
    }

    if (viewTransitionHashTable[node.value] !== undefined) {
      return 'vt-' + viewTransitionHashTable[node.value];
    }

    if (varTypeHashTable[node.value] !== undefined) {
      return '--pr-' + varTypeHashTable[node.value];
    }

    if (positionTryHashTable[node.value] !== undefined) {
      return '--pt-' + positionTryHashTable[node.value];
    }

    if (createStaticHashTable[node.value] !== undefined) {
      const hash = createStaticHashTable[node.value];
      if (createStaticObjectTable[hash] !== undefined) {
        return createStaticObjectTable[hash];
      }
    }

    throw new Error(
      `[plumeria] Cannot resolve static value: ${node.value}. It must be a const holding a string or number, declared in this file or imported from a module plumeria can read.`,
    );
  }

  if (t.isMemberExpression(node)) {
    const resolved = resolveStaticTableMemberExpression(node, staticTable);
    if (resolved !== undefined) {
      return resolved;
    }
    const resolvedTheme = resolveCreateThemeTableMemberExpressionByNode(
      node,
      staticTable,
      createThemeHashTable,
      createThemeObjectTable,
    );
    if (resolvedTheme !== undefined) {
      return resolvedTheme;
    }

    const resolvedStatic = resolveCreateStaticTableMemberExpression(
      node,
      staticTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
    if (resolvedStatic !== undefined) {
      return resolvedStatic;
    }

    throw new Error(
      `[plumeria] Cannot resolve static member expression: ${expressionLabel(node)}. Its object must be a const or a value created by css.createStatic or css.createTheme.`,
    );
  }

  if (t.isBinaryExpression(node)) {
    return evaluateBinaryExpression(
      node,
      staticTable,
      keyframesHashTable,
      viewTransitionHashTable,
      varTypeHashTable,
      positionTryHashTable,
      createThemeHashTable,
      createThemeObjectTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
  }

  if (t.isTemplateLiteral(node)) {
    return evaluateTemplateLiteral(
      node,
      staticTable,
      keyframesHashTable,
      viewTransitionHashTable,
      varTypeHashTable,
      positionTryHashTable,
      createThemeHashTable,
      createThemeObjectTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
  }

  if (t.isUnaryExpression(node)) {
    const value = evaluateExpression(
      node.argument,
      staticTable,
      keyframesHashTable,
      viewTransitionHashTable,
      varTypeHashTable,
      positionTryHashTable,
      createThemeHashTable,
      createThemeObjectTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
    if (node.operator === '!') return !value;
    if (typeof value === 'number') {
      if (node.operator === '-') return -value;
      if (node.operator === '+') return value;
      if (node.operator === '~') return ~value;
    }
    throw new Error(
      `[plumeria] Unsupported unary operand for ${node.operator}: ${expressionLabel(node.argument)} must resolve to a number at build time.`,
    );
  }

  if (t.isParenthesisExpression(node)) {
    return evaluateExpression(
      node.expression,
      staticTable,
      keyframesHashTable,
      viewTransitionHashTable,
      varTypeHashTable,
      positionTryHashTable,
      createThemeHashTable,
      createThemeObjectTable,
      createStaticHashTable,
      createStaticObjectTable,
    );
  }

  throw new Error(
    `[plumeria] Unsupported expression type: ${expressionLabel(node)}. Style values must be literals, consts, or arithmetic and template expressions of them.`,
  );
}

function resolveKeyframesTableMemberExpression(
  node: Identifier | MemberExpression,
  keyframesHashTable: KeyframesHashTable,
): string | undefined {
  if (t.isIdentifier(node)) {
    return keyframesHashTable[node.value];
  }
  if (t.isMemberExpression(node)) {
    if (t.isIdentifier(node.object)) {
      return keyframesHashTable[node.object.value];
    }
  }
}

function resolveViewTransitionTableMemberExpression(
  node: Identifier | MemberExpression,
  viewTransitionHashTable: ViewTransitionHashTable,
): string | undefined {
  if (t.isIdentifier(node)) {
    return viewTransitionHashTable[node.value];
  }
  if (t.isMemberExpression(node)) {
    if (t.isIdentifier(node.object)) {
      return viewTransitionHashTable[node.object.value];
    }
  }
}

function resolveCreateTableMemberExpression(
  node: Identifier | MemberExpression,
  createHashTable: CreateHashTable,
): string | undefined {
  if (t.isIdentifier(node)) {
    return createHashTable[node.value];
  }
}

function memberKey(
  node: MemberExpression,
  staticTable: StaticTable,
): string | undefined {
  const property = node.property;
  if (t.isIdentifier(property)) return property.value;
  if (property.type !== 'Computed') return undefined;
  const key = unwrapExpression(property.expression);
  const value =
    t.isStringLiteral(key) || t.isNumericLiteral(key)
      ? key.value
      : t.isIdentifier(key)
        ? staticTable[key.value]
        : undefined;
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : undefined;
}

function resolveStaticTableMemberExpression(
  node: MemberExpression,
  staticTable: StaticTable,
): CSSValue | undefined {
  const keys: string[] = [];
  let current: Expression = node;
  while (t.isMemberExpression(current)) {
    const key = memberKey(current, staticTable);
    if (key === undefined) return undefined;
    keys.unshift(key);
    current = unwrapExpression(current.object);
  }
  if (!t.isIdentifier(current)) return undefined;

  let value = staticTable[current.value];
  for (const key of keys) {
    if (!value || typeof value !== 'object' || !Object.hasOwn(value, key))
      return undefined;
    value = (value as Record<string, CSSValue>)[key];
  }
  return value;
}
/* istanbul ignore next */
function resolveCreateThemeTableMemberExpressionByNode(
  node: Identifier | MemberExpression,
  staticTable: StaticTable,
  createThemeHashTable: CreateThemeHashTable,
  createThemeObjectTable: CreateThemeObjectTable,
): CSSValue | undefined {
  if (t.isMemberExpression(node) && t.isIdentifier(node.object)) {
    const varName = node.object.value;
    const hash = createThemeHashTable[varName];

    if (hash) {
      const themeObj = createThemeObjectTable[hash];
      if (themeObj) {
        const key = memberKey(node, staticTable);

        if (key && themeObj[key] !== undefined) {
          const value = themeObj[key];
          const atomicHash = genBase36Hash(
            { _theme: hash, [key]: value },
            1,
            8,
          );
          const cssVarName = camelToKebabCase(key);
          return `var(--${atomicHash}-${cssVarName})`;
        }
      }
    }
  }
  return undefined;
}

function resolveCreateStaticTableMemberExpression(
  node: Identifier | MemberExpression,
  staticTable: StaticTable,
  createStaticHashTable: CreateStaticHashTable,
  createStaticObjectTable: CreateStaticObjectTable,
): CSSValue | undefined {
  if (t.isMemberExpression(node) && t.isIdentifier(node.object)) {
    const varName = node.object.value;
    const hash = createStaticHashTable[varName];

    if (hash) {
      const staticObj = createStaticObjectTable[hash];
      if (staticObj) {
        const key = memberKey(node, staticTable);

        if (key && staticObj[key] !== undefined) {
          return staticObj[key];
        }
      }
    }
  }
  return undefined;
}

// The theme selector decides both the emitted CSS selector and the variable
// hash, so a name the declaring file resolves for itself has to be settled
// here. Left unresolved it collapses to '', which drops the theme's own rule
// and hashes every such theme alike.
export function resolveThemeSelector(
  node: Expression,
  staticTable: StaticTable,
  createStaticHashTable: CreateStaticHashTable,
  createStaticObjectTable: CreateStaticObjectTable,
): string {
  try {
    const value = evaluateExpression(
      node,
      staticTable,
      {},
      {},
      {},
      {},
      {},
      {},
      createStaticHashTable,
      createStaticObjectTable,
    );
    return typeof value === 'string' ? value : '';
  } catch {
    return '';
  }
}

const fileErrors: Record<string, string> = {};
const DIAGNOSTIC_PREFIX = '[plumeria] ';

function recordFileError(filePath: string, e: unknown): void {
  const message = e instanceof Error ? e.message : String(e);
  fileErrors[filePath] = message.startsWith(DIAGNOSTIC_PREFIX)
    ? message.slice(DIAGNOSTIC_PREFIX.length)
    : message;
}

export function resolveFileError(
  actualPath: string,
  importedName: string,
): { filePath: string; message: string } | undefined {
  const resolved = resolveExport(actualPath, importedName);
  const candidates = resolved ? [resolved.filePath, actualPath] : [actualPath];
  for (const filePath of candidates) {
    const message = fileErrors[filePath];
    if (message) return { filePath, message };
  }
  return undefined;
}

// Cache for incremental scanning
interface CachedData {
  mtimeMs?: number;
  exportsMtimeMs?: number;
  dependencies?: string[];
  exports?: {
    localExports: string[];
    reExports: Record<string, { source: string | null; localName: string }>;
    starExports: string[];
    // Bindings this module imports, so a name that is used here without being
    // re-exported can still be traced back to where it is declared.
    imports: Record<string, { source: string; importedName: string }>;
    aliases: Record<string, { source: string | null; localName: string }>;
  };
  staticTable: StaticTable;
  keyframesHashTable: KeyframesHashTable;
  keyframesObjectTable: KeyframesObjectTable;
  viewTransitionHashTable: ViewTransitionHashTable;
  varTypeHashTable: VarTypeHashTable;
  positionTryHashTable: PositionTryHashTable;
  viewTransitionObjectTable: ViewTransitionObjectTable;
  varTypeObjectTable?: Record<string, CSSObject>;
  positionTryObjectTable?: Record<string, CSSObject>;
  createThemeHashTable: CreateThemeHashTable;
  createThemeSelectorTable: CreateThemeSelectorTable;
  createThemeObjectTable: CreateThemeObjectTable;
  createHashTable: CreateHashTable;
  createObjectTable: CreateObjectTable;
  createAtomicMapTable: CreateAtomicMapTable;
  createStaticHashTable: CreateStaticHashTable;
  createStaticObjectTable: CreateStaticObjectTable;
  componentPropsTable?: Record<string, Record<string, TableEntry[]>>;
  unresolvedImports?: string[];
  hasCssUsage: boolean;
}

const fileCache: Record<string, CachedData> = {};

const receiverKeysByFile = new Map<string, string[]>();

// Global reverse dependency map and known file tracking for incremental updates
const dependentsMap = new Map<string, Set<string>>();
let knownFiles = new Set<string>();

function updateDependencyEdges(
  filePath: string,
  oldDeps: string[] | undefined,
  newDeps: string[] | undefined,
) {
  if (oldDeps) {
    for (const dep of oldDeps) {
      dependentsMap.get(dep)?.delete(filePath);
    }
  }
  if (newDeps) {
    for (const dep of newDeps) {
      let set = dependentsMap.get(dep);
      if (!set) {
        set = new Set();
        dependentsMap.set(dep, set);
      }
      set.add(filePath);
    }
  }
}

const globalAgregatedTables: Tables = {
  staticTable: {},
  keyframesHashTable: {},
  keyframesObjectTable: {},
  viewTransitionHashTable: {},
  varTypeHashTable: {},
  positionTryHashTable: {},
  viewTransitionObjectTable: {},
  varTypeObjectTable: {},
  positionTryObjectTable: {},
  createThemeObjectTable: {},
  createThemeSelectorTable: {},
  createHashTable: {},
  createObjectTable: {},
  createFunctionTable: {},
  createAtomicMapTable: {},
  createThemeHashTable: {},
  createStaticHashTable: {},
  createStaticObjectTable: {},
  componentPropsTable: {},
  styleReceiverTable: {},
};
let hasComputedOnce = false;
let resolutionConfigStamp: string | undefined;
let scannedCwd: string | undefined;
let scannedStyleProp: string | undefined;

// Content-hash-keyed "Object" tables (keyframesObjectTable, createObjectTable,
// etc.) have keys derived purely from style content, not from the file that
// wrote them, so two files can legitimately share one entry. Reference-count
// each entry by contributing file so it can be safely removed once its last
// owning file is invalidated/deleted, without disturbing an entry another
// live file still relies on.
const objectTableOwners = new Map<string, Set<string>>();
const fileObjectContributions = new Map<string, Map<string, Set<string>>>();
const fileKeyContributions = new Map<string, Map<string, Set<string>>>();
const detachedTables = new Set([
  'staticTable',
  'keyframesHashTable',
  'viewTransitionHashTable',
  'varTypeHashTable',
  'positionTryHashTable',
  'createHashTable',
  'createObjectTable',
  'createFunctionTable',
  'createThemeHashTable',
  'componentPropsTable',
]);
const detachedOverlayTables = new Set([
  'createThemeHashTable',
  'componentPropsTable',
]);
let overlayScan = false;
let tablesGeneration = 0;
const compileRevisions = new Map<string, number>();
export function compilationGeneration(): number {
  return tablesGeneration;
}
export function compilationRevision(file: string): number {
  return compileRevisions.get(file) ?? 0;
}
let overlayBaseGeneration = -1;
let overlayBase: Tables | undefined;

function layerTables(source: Tables, detached: ReadonlySet<string>): Tables {
  return Object.fromEntries(
    Object.entries(source).map(([key, value]) => [
      key,
      key === 'styleReceiverTable'
        ? value
        : detached.has(key)
          ? { ...value }
          : Object.create(value as object),
    ]),
  ) as Tables;
}

function snapshotTables(): Tables {
  if (!overlayScan) return layerTables(globalAgregatedTables, detachedTables);
  if (overlayBaseGeneration !== tablesGeneration) {
    overlayBase = Object.fromEntries(
      Object.entries(globalAgregatedTables).map(([key, value]) => [
        key,
        key === 'styleReceiverTable' ? value : { ...value },
      ]),
    ) as Tables;
    overlayBaseGeneration = tablesGeneration;
  }
  return layerTables(overlayBase!, detachedOverlayTables);
}
function releaseFileObjects(filePath: string) {
  const contributions = fileObjectContributions.get(filePath);
  if (!contributions) return;
  for (const [tableName, hashes] of contributions) {
    for (const hash of hashes)
      releaseObjectOwner(
        tableName,
        hash,
        filePath,
        (globalAgregatedTables as any)[tableName],
      );
  }
  fileObjectContributions.delete(filePath);
}

export function fileTableKeys(
  filePath: string,
  tableName: string,
): ReadonlySet<string> | undefined {
  return fileKeyContributions.get(filePath)?.get(tableName);
}

function registerFileKey(tableName: string, key: string, filePath: string) {
  let contributions = fileKeyContributions.get(filePath);
  if (!contributions)
    fileKeyContributions.set(filePath, (contributions = new Map()));
  let keys = contributions.get(tableName);
  if (!keys) contributions.set(tableName, (keys = new Set()));
  keys.add(key);
}

function registerObjectOwner(
  tableName: string,
  hash: string,
  filePath: string,
) {
  let contributions = fileObjectContributions.get(filePath);
  if (!contributions)
    fileObjectContributions.set(filePath, (contributions = new Map()));
  let hashes = contributions.get(tableName);
  if (!hashes) contributions.set(tableName, (hashes = new Set()));
  hashes.add(hash);
  const key = `${tableName}:${hash}`;
  let owners = objectTableOwners.get(key);
  if (!owners) {
    owners = new Set();
    objectTableOwners.set(key, owners);
  }
  owners.add(filePath);
}

function releaseObjectOwner(
  tableName: string,
  hash: string,
  filePath: string,
  table: Record<string, unknown>,
) {
  const key = `${tableName}:${hash}`;
  const owners = objectTableOwners.get(key);
  if (!owners) return;
  owners.delete(filePath);
  if (owners.size === 0) {
    objectTableOwners.delete(key);
    delete table[hash];
  }
}

// Removes one file's previously-recorded contributions from the persistent
// aggregated tables. Must be called with that file's OLD fileCache entry,
// and BEFORE that entry is overwritten or deleted, since the composite keys
// to remove are derived from it.
function stripFileContributions(filePath: string, cached: CachedData) {
  releaseFileObjects(filePath);
  const receiverKeys = receiverKeysByFile.get(filePath);
  if (receiverKeys) {
    for (const key of receiverKeys)
      delete globalAgregatedTables.styleReceiverTable![key];
    receiverKeysByFile.delete(filePath);
  }
  const keyContributions = fileKeyContributions.get(filePath);
  if (keyContributions) {
    for (const [tableName, keys] of keyContributions) {
      const table = (globalAgregatedTables as any)[tableName];
      for (const key of keys) delete table[key];
    }
    fileKeyContributions.delete(filePath);
  }

  if (cached.componentPropsTable) {
    const table = globalAgregatedTables.componentPropsTable!;
    for (const compKey of Object.keys(cached.componentPropsTable)) {
      const propTable = table[compKey];
      if (!propTable) continue;
      for (const propName of Object.keys(cached.componentPropsTable[compKey])) {
        const entries = propTable[propName];
        if (!entries) continue;
        const filtered = entries.filter((x) => x.filePath !== filePath);
        if (filtered.length > 0) {
          propTable[propName] = filtered;
        } else {
          delete propTable[propName];
        }
      }
      if (Object.keys(propTable).length === 0) {
        delete table[compKey];
      }
    }
  }
}

const propEntryKeys = new WeakMap<TableEntry[], Set<string>>();

const propEntryKey = (entry: TableEntry) =>
  JSON.stringify([
    entry.filePath,
    entry.spanStart,
    entry.slot,
    entry.key,
    entry.conditions,
  ]);

const statMemo = new Map<string, fs.Stats | Error>();
let scanning = false;

function statFile(filePath: string): fs.Stats {
  if (!scanning) return fs.statSync(filePath);
  const memo = statMemo.get(filePath);
  if (memo) {
    if (memo instanceof Error) throw memo;
    return memo;
  }
  try {
    const stats = fs.statSync(filePath);
    statMemo.set(filePath, stats);
    return stats;
  } catch (e) {
    statMemo.set(filePath, e as Error);
    throw e;
  }
}

const hasScanned = (cwd: string, styleProp: string) =>
  hasComputedOnce && scannedCwd === cwd && scannedStyleProp === styleProp;

export function scanOverlay(
  scanCwd: string = process.cwd(),
  styleProp: string = DEFAULT_STYLE_PROP,
  reuseScan = false,
): Tables {
  overlayScan = true;
  try {
    if (reuseScan && hasScanned(path.resolve(scanCwd), styleProp)) {
      setStyleProp(styleProp);
      return snapshotTables();
    }
    return scanAll(scanCwd, styleProp);
  } finally {
    overlayScan = false;
  }
}

export function scanAll(
  scanCwd: string = process.cwd(),
  styleProp: string = DEFAULT_STYLE_PROP,
): Tables {
  scanning = true;
  statMemo.clear();
  setStyleProp(styleProp);
  try {
    return runScan(scanCwd, styleProp);
  } finally {
    scanning = false;
    statMemo.clear();
  }
}

function runScan(scanCwd: string, styleProp: string): Tables {
  const cwd = path.resolve(scanCwd);
  if (process.env.NODE_ENV === 'production' && hasScanned(cwd, styleProp)) {
    return snapshotTables();
  }

  const localTables = globalAgregatedTables;
  scannedCwd = cwd;
  const stylePropChanged =
    scannedStyleProp !== undefined && scannedStyleProp !== styleProp;
  scannedStyleProp = styleProp;

  const configPath = path.join(cwd, 'tsconfig.json');
  let configStamp = configPath;
  try {
    configStamp += `:${fs.statSync(configPath).mtimeMs}`;
  } catch {
    /* No config. */
  }
  const manifestStamp = fs.statSync(path.join(cwd, 'package.json'), {
    throwIfNoEntry: false,
  });
  if (manifestStamp) configStamp += `:${manifestStamp.mtimeMs}`;
  const packagesStale = sourcePackagesStale();
  const resolutionChanged =
    packagesStale ||
    (resolutionConfigStamp !== undefined &&
      resolutionConfigStamp !== configStamp);
  if (packagesStale || resolutionConfigStamp !== configStamp)
    resetImportResolutionCache(cwd);
  resolutionConfigStamp = configStamp;

  const segments = cwd.split(path.sep);
  const dependencyDirectory = segments.indexOf('node_modules');
  const root =
    dependencyDirectory < 0
      ? cwd
      : segments.slice(0, dependencyDirectory).join(path.sep) ||
        path.parse(cwd).root;
  const exclude = ['**/node_modules/**', 'dist/**', 'build/**', '**/.next/**'];
  const files = [
    ...new Set([
      ...rs
        .globSync('**/*.{js,jsx,ts,tsx}', {
          exclude,
          cwd: root,
          sort: true,
        })
        .map((file) => path.resolve(root, file)),
      ...getSourcePackages()
        .flatMap(sourceDirsOf)
        .flatMap((dir) =>
          rs
            .globSync('**/*.{js,jsx,ts,tsx}', { exclude, cwd: dir })
            .map((file) => path.join(dir, file)),
        ),
    ]),
  ].sort();
  const currentFiles = new Set(files);

  // Detect deleted files
  const deletedFiles: string[] = [];
  for (const fp of knownFiles) {
    if (!currentFiles.has(fp)) deletedFiles.push(fp);
  }
  const appeared = files.some((fp) => !knownFiles.has(fp));
  knownFiles = currentFiles;

  // Detect changed files and files affected by them using dependentsMap (BFS)
  const invalidated = new Set<string>();
  const queue: string[] = [];

  for (const filePath of files) {
    try {
      const stats = fs.statSync(filePath);
      const cached = fileCache[filePath];
      if (
        resolutionChanged ||
        stylePropChanged ||
        !cached ||
        cached.mtimeMs !== stats.mtimeMs
      ) {
        invalidated.add(filePath);
        queue.push(filePath);
      }
    } catch (e) {
      invalidated.add(filePath);
      queue.push(filePath);
    }
  }
  for (const dependency of dependentsMap.keys()) {
    if (currentFiles.has(dependency)) continue;
    const cached = fileCache[dependency];
    if (!cached) continue;
    let changed: boolean;
    try {
      changed =
        (cached.exportsMtimeMs ?? cached.mtimeMs) !==
        fs.statSync(dependency).mtimeMs;
    } catch {
      changed = true;
    }
    if (changed) {
      invalidated.add(dependency);
      queue.push(dependency);
    }
  }
  for (const fp of deletedFiles) {
    invalidated.add(fp);
    queue.push(fp);
  }

  // A file that came back leaves the files that imported it holding a
  // specifier which resolved to nothing while it was gone.
  if (appeared) {
    for (const [filePath, cached] of Object.entries(fileCache)) {
      if (
        invalidated.has(filePath) ||
        !currentFiles.has(filePath) ||
        !cached.unresolvedImports?.length
      )
        continue;
      const resolves = cached.unresolvedImports.some((specifier) =>
        resolveImportPath(specifier, filePath),
      );
      if (resolves) {
        invalidated.add(filePath);
        queue.push(filePath);
      }
    }
  }

  for (let head = 0; head < queue.length; head++) {
    const fp = queue[head];
    const deps = dependentsMap.get(fp);
    if (deps) {
      for (const dep of deps) {
        if (!invalidated.has(dep)) {
          invalidated.add(dep);
          queue.push(dep);
        }
      }
    }
  }

  // Return the most recent aggregated data immediately if there are no changes
  if (invalidated.size === 0 && hasComputedOnce) {
    return snapshotTables();
  }

  tablesGeneration++;
  for (const file of invalidated) compileRevisions.set(file, tablesGeneration);
  for (const file of deletedFiles) compileRevisions.delete(file);

  // Strip deleted files' stale contributions, then clean up cache/dependency edges
  for (const fp of deletedFiles) {
    const cached = fileCache[fp];
    if (cached) stripFileContributions(fp, cached);
    updateDependencyEdges(fp, cached?.dependencies, undefined);
    delete fileCache[fp];
    delete fileErrors[fp];
  }

  // Only invalidated files need work. Their stale contributions are stripped
  // BEFORE reparsing below — cross-file resolution during the 2-pass scan must
  // not see a changed file's old data. Files whose cache is still valid are
  // left untouched in `localTables`: no per-file copy work at all.
  const uncachedFiles = files.filter((f) => invalidated.has(f));
  for (const filePath of uncachedFiles) {
    delete fileErrors[filePath];
    const cached = fileCache[filePath];
    if (cached) stripFileContributions(filePath, cached);
  }

  // Parsing of uncached or modified files
  const parsedFiles: { filePath: string; ast: Module; mtimeMs: number }[] = [];
  for (const filePath of uncachedFiles) {
    try {
      const stats = fs.statSync(filePath);
      const source = readSource(filePath);
      if (
        (!source.includes('@plumeria/') &&
          !(styleProp && source.includes(styleProp))) ||
        !needsCompile(source, styleProp, filePath)
      ) {
        // Store an empty record in the cache and clear old dependency edges
        updateDependencyEdges(
          filePath,
          fileCache[filePath]?.dependencies,
          undefined,
        );
        fileCache[filePath] = {
          mtimeMs: stats.mtimeMs,
          staticTable: {},
          keyframesHashTable: {},
          keyframesObjectTable: {},
          viewTransitionHashTable: {},
          varTypeHashTable: {},
          positionTryHashTable: {},
          viewTransitionObjectTable: {},
          createThemeHashTable: {},
          createThemeSelectorTable: {},
          createThemeObjectTable: {},
          createHashTable: {},
          createObjectTable: {},
          createAtomicMapTable: {},
          createStaticHashTable: {},
          createStaticObjectTable: {},
          hasCssUsage: false,
        };
        continue;
      }

      const ast = parseSync(source, {
        syntax: 'typescript',
        tsx: true,
        target: 'es2022',
      });
      resolveNamespaceMembers(ast, filePath);
      parsedFiles.push({ filePath, ast, mtimeMs: stats.mtimeMs });
    } catch (e) {
      recordFileError(filePath, e);
    }
  }

  type JsxPhaseEntry = {
    filePath: string;
    ast: Module;
    mtimeMs: number;
    localDependencies: Set<string>;
    localStaticTable: StaticTable;
    localKeyframesHashTable: KeyframesHashTable;
    localKeyframesObjectTable: KeyframesObjectTable;
    localViewTransitionHashTable: ViewTransitionHashTable;
    localVarTypeHashTable: VarTypeHashTable;
    localPositionTryHashTable: PositionTryHashTable;
    localViewTransitionObjectTable: ViewTransitionObjectTable;
    localVarTypeObjectTable: Record<string, CSSObject>;
    localPositionTryObjectTable: Record<string, CSSObject>;
    localCreateThemeObjectTable: CreateThemeObjectTable;
    localCreateThemeSelectorTable: CreateThemeSelectorTable;
    localCreateHashTable: CreateHashTable;
    localCreateObjectTable: CreateObjectTable;
    localCreateAtomicMapTable: CreateAtomicMapTable;
    localCreateThemeHashTable: CreateThemeHashTable;
    localCreateStaticHashTable: CreateStaticHashTable;
    localCreateStaticObjectTable: CreateStaticObjectTable;
    localImports: Record<string, { actualPath: string; importedName: string }>;
  };
  const jsxPhaseQueue: JsxPhaseEntry[] = [];

  for (const file of parsedFiles) {
    try {
      extractAndCacheExports(file.filePath, file.ast, file.mtimeMs);
    } catch (error) {
      recordFileError(file.filePath, error);
    }
  }
  const byPath = new Map(parsedFiles.map((file) => [file.filePath, file]));
  const ordered: typeof parsedFiles = [];
  const visitedFiles = new Set<string>();
  const visitFile = (file: (typeof parsedFiles)[number]) => {
    if (visitedFiles.has(file.filePath)) return;
    visitedFiles.add(file.filePath);
    for (const dependency of getFileDependencies(file.filePath)) {
      const imported = byPath.get(dependency);
      if (imported) visitFile(imported);
    }
    ordered.push(file);
  };
  parsedFiles.forEach(visitFile);

  // 2 pass scanning
  for (let passNumber = 1; passNumber <= 2; passNumber++) {
    const isFirstPass = passNumber === 1;

    for (const { filePath, ast, mtimeMs } of ordered) {
      try {
        delete fileErrors[filePath];
        let localConsts: Record<string, any> | undefined;
        const localDependencies = new Set<string>();
        const localStaticTable: StaticTable = {};
        const localKeyframesHashTable: KeyframesHashTable = {};
        const localKeyframesObjectTable: KeyframesObjectTable = {};
        const localViewTransitionHashTable: ViewTransitionHashTable = {};
        const localVarTypeHashTable: VarTypeHashTable = {};
        const localViewTransitionObjectTable: ViewTransitionObjectTable = {};
        const localVarTypeObjectTable: Record<string, CSSObject> = {};
        const localPositionTryHashTable: PositionTryHashTable = {};
        const localPositionTryObjectTable: Record<string, CSSObject> = {};
        const localCreateThemeObjectTable: CreateThemeObjectTable = {};
        const localCreateThemeSelectorTable: CreateThemeSelectorTable = {};
        const localCreateHashTable: CreateHashTable = {};
        const localCreateObjectTable: CreateObjectTable = {};
        const localCreateAtomicMapTable: CreateAtomicMapTable = {};
        const localCreateThemeHashTable: CreateThemeHashTable = {};
        const localCreateStaticHashTable: CreateStaticHashTable = {};
        const localCreateStaticObjectTable: CreateStaticObjectTable = {};
        const plumeriaAliases: Record<string, string> = {};
        const localImports: Record<
          string,
          { actualPath: string; importedName: string }
        > = {};

        for (const node of ast.body) {
          if (node.type === 'ImportDeclaration') {
            const sourceValue = node.source.value;
            if (sourceValue === '@plumeria/core') {
              node.specifiers.forEach((specifier: ImportSpecifier) => {
                if (specifier.type === 'ImportNamespaceSpecifier') {
                  if (specifier.local) {
                    plumeriaAliases[specifier.local.value] = 'NAMESPACE';
                  }
                } else if (specifier.type === 'ImportSpecifier') {
                  const importedName = specifier.imported
                    ? specifier.imported.value
                    : specifier.local.value;
                  const localName = specifier.local.value;
                  plumeriaAliases[localName] = importedName;
                } else if (specifier.type === 'ImportDefaultSpecifier') {
                  if (specifier.local) {
                    plumeriaAliases[specifier.local.value] = 'NAMESPACE';
                  }
                }
              });
            } else {
              const actualPath = resolveImportPath(sourceValue, filePath);
              if (actualPath) {
                localDependencies.add(actualPath);
                node.specifiers.forEach((specifier: ImportSpecifier) => {
                  if (specifier.type === 'ImportNamespaceSpecifier') {
                    // `import * as Icons` carries no export name of its own;
                    // `<Icons.Foo />` resolves from the module it points at.
                    localImports[specifier.local.value] = {
                      actualPath,
                      importedName: '*',
                    };
                    return;
                  }
                  if (
                    specifier.type === 'ImportSpecifier' ||
                    specifier.type === 'ImportDefaultSpecifier'
                  ) {
                    const importedName =
                      specifier.type === 'ImportDefaultSpecifier'
                        ? 'default'
                        : specifier.imported
                          ? specifier.imported.value
                          : specifier.local.value;
                    const localName = specifier.local.value;
                    let resolvedKey = `${actualPath}-${importedName}`;
                    const resolved = resolveExport(actualPath, importedName);
                    if (resolved) {
                      resolvedKey = `${resolved.filePath}-${resolved.localName}`;
                    }
                    const uniqueKey = resolvedKey;
                    localImports[localName] = { actualPath, importedName };

                    if (localTables.createStaticHashTable[uniqueKey]) {
                      const hash = localTables.createStaticHashTable[uniqueKey];
                      localCreateStaticHashTable[localName] = hash;
                      if (localTables.createStaticObjectTable[hash]) {
                        localCreateStaticObjectTable[hash] =
                          localTables.createStaticObjectTable[hash];
                      }
                    }
                    if (localTables.createThemeHashTable[uniqueKey]) {
                      const hash = localTables.createThemeHashTable[uniqueKey];
                      localCreateThemeHashTable[localName] = hash;
                      if (localTables.createThemeObjectTable[hash]) {
                        localCreateThemeObjectTable[hash] =
                          localTables.createThemeObjectTable[hash];
                      }
                    }
                    if (localTables.keyframesHashTable[uniqueKey]) {
                      const hash = localTables.keyframesHashTable[uniqueKey];
                      localKeyframesHashTable[localName] = hash;
                      if (localTables.keyframesObjectTable[hash]) {
                        localKeyframesObjectTable[hash] =
                          localTables.keyframesObjectTable[hash];
                      }
                    }
                    if (localTables.varTypeHashTable?.[uniqueKey]) {
                      const hash = localTables.varTypeHashTable[uniqueKey];
                      localVarTypeHashTable[localName] = hash;
                      if (localTables.varTypeObjectTable?.[hash]) {
                        localVarTypeObjectTable[hash] =
                          localTables.varTypeObjectTable[hash];
                      }
                    }
                    if (localTables.positionTryHashTable?.[uniqueKey]) {
                      const hash = localTables.positionTryHashTable[uniqueKey];
                      localPositionTryHashTable[localName] = hash;
                      if (localTables.positionTryObjectTable?.[hash]) {
                        localPositionTryObjectTable[hash] =
                          localTables.positionTryObjectTable[hash];
                      }
                    }
                    if (localTables.viewTransitionHashTable[uniqueKey]) {
                      const hash =
                        localTables.viewTransitionHashTable[uniqueKey];
                      localViewTransitionHashTable[localName] = hash;
                      if (localTables.viewTransitionObjectTable[hash]) {
                        localViewTransitionObjectTable[hash] =
                          localTables.viewTransitionObjectTable[hash];
                      }
                    }
                    if (localTables.createHashTable[uniqueKey]) {
                      const hash = localTables.createHashTable[uniqueKey];
                      localCreateHashTable[localName] = hash;
                      localCreateObjectTable[hash] =
                        localTables.createObjectTable[hash];
                    }
                  }
                });
              }
            }
          } else if (node.type === 'ExportNamedDeclaration') {
            if (node.source) {
              const actualPath = resolveImportPath(node.source.value, filePath);
              if (actualPath) {
                localDependencies.add(actualPath);
              }
            }
          } else if (node.type === 'ExportAllDeclaration') {
            if (node.source) {
              const actualPath = resolveImportPath(node.source.value, filePath);
              if (actualPath) {
                localDependencies.add(actualPath);
              }
            }
          }
        }
        for (const { wrapped } of wrappedBindings(ast)) {
          if (typeof wrapped !== 'object' || !('source' in wrapped)) continue;
          const actualPath = resolveImportPath(wrapped.source, filePath);
          if (actualPath) localDependencies.add(actualPath);
        }

        const initializers = new Map<string, Expression>();
        for (const statement of ast.body) {
          const declaration =
            statement.type === 'ExportDeclaration'
              ? statement.declaration
              : statement;
          if (
            t.isVariableDeclaration(declaration) &&
            declaration.kind === 'const'
          ) {
            for (const variable of declaration.declarations)
              if (t.isIdentifier(variable.id) && variable.init)
                initializers.set(variable.id.value, variable.init);
          }
        }
        const objectArgument = (
          expression: Expression,
          visiting = new Set<string>(),
        ): Expression => {
          const value = unwrapExpression(expression);
          if (
            t.isIdentifier(value) &&
            initializers.has(value.value) &&
            !visiting.has(value.value)
          ) {
            visiting.add(value.value);
            return objectArgument(initializers.get(value.value)!, visiting);
          }
          return value;
        };

        for (const node of ast.body) {
          let declarations: VariableDeclarator[] = [];

          if (t.isVariableDeclaration(node)) {
            declarations = node.declarations;
          } else if (
            t.isExportDeclaration(node) &&
            t.isVariableDeclaration(node.declaration)
          ) {
            declarations = node.declaration.declarations;
          }

          for (const decl of declarations) {
            if (decl.init) decl.init = unwrapExpression(decl.init);
            if (t.isCallExpression(decl.init))
              for (const arg of decl.init.arguments)
                arg.expression = unwrapExpression(arg.expression);
            if (
              t.isVariableDeclarator(decl) &&
              t.isIdentifier(decl.id) &&
              decl.init &&
              t.isCallExpression(decl.init)
            ) {
              const callee = decl.init.callee;
              let method: string | undefined;

              if (
                t.isMemberExpression(callee) &&
                t.isIdentifier(callee.object) &&
                t.isIdentifier(callee.property)
              ) {
                const objectName = callee.object.value;
                const propertyName = callee.property.value;
                const alias = plumeriaAliases[objectName];
                if (alias === 'NAMESPACE') {
                  method = propertyName;
                }
              } else if (t.isIdentifier(callee)) {
                const calleeName = callee.value;
                const originalName = plumeriaAliases[calleeName];
                if (originalName) {
                  method = originalName;
                }
              }

              if (
                method &&
                [
                  'create',
                  'createTheme',
                  'createStatic',
                  'keyframes',
                  'viewTransitionClass',
                  'positionTry',
                  'varType',
                ].includes(method)
              ) {
                const argument =
                  decl.init.arguments[method === 'createTheme' ? 1 : 0];
                if (argument)
                  argument.expression = objectArgument(argument.expression);
              }
              const isCreateTheme = method === 'createTheme';
              if (
                method &&
                decl.init.arguments.length > 0 &&
                ((!isCreateTheme &&
                  t.isObjectExpression(decl.init.arguments[0].expression)) ||
                  (isCreateTheme &&
                    decl.init.arguments.length >= 2 &&
                    t.isObjectExpression(decl.init.arguments[1].expression)))
              ) {
                const name = decl.id.value;
                const init = decl.init;

                const resolveVariable = (name: string) => {
                  const hash = localCreateHashTable[name];
                  if (hash && localCreateObjectTable[hash]) {
                    return localCreateObjectTable[hash];
                  }
                  return undefined;
                };

                // Names the file declares for itself are part of what a style
                // reads, and they have to be resolved here: a consumer that
                // imports the style has no sight of them.
                const scopedStaticTable = {
                  ...(localConsts ??= collectLocalConsts(ast)),
                  ...localStaticTable,
                };

                // Two-pass scanning:
                // Pass 1: Collect all createStatic, createTheme, keyframes, and viewTransitionClass definitions for global resolution
                // Pass 2: Process css.create (with all global definitions available)
                const isPassOneMethod =
                  method === 'createStatic' ||
                  method === 'createTheme' ||
                  method === 'keyframes' ||
                  method === 'viewTransitionClass' ||
                  method === 'positionTry' ||
                  method === 'varType';
                if (isFirstPass && !isPassOneMethod) continue;

                const objExpression = isCreateTheme
                  ? (init.arguments[1].expression as ObjectExpression)
                  : (init.arguments[0].expression as ObjectExpression);

                const obj = objectExpressionToObject(
                  objExpression,
                  scopedStaticTable,
                  localKeyframesHashTable,
                  localViewTransitionHashTable,
                  localCreateThemeHashTable,
                  localCreateThemeObjectTable,
                  localCreateHashTable,
                  localCreateStaticHashTable,
                  localCreateStaticObjectTable,
                  resolveVariable,
                  localVarTypeHashTable,
                  localPositionTryHashTable,
                );

                const uniqueKey = `${filePath}-${name}`;

                if (method === 'createStatic') {
                  localStaticTable[name] = obj;
                  localTables.staticTable[uniqueKey] = obj;
                  registerFileKey('staticTable', uniqueKey, filePath);

                  const hash = genBase36Hash(obj, 1, 8);
                  localCreateStaticHashTable[name] = hash;
                  localTables.createStaticHashTable[uniqueKey] = hash;
                  registerFileKey('createStaticHashTable', uniqueKey, filePath);

                  localTables.createStaticObjectTable[hash] = obj;
                  localCreateStaticObjectTable[hash] = obj;
                  registerObjectOwner(
                    'createStaticObjectTable',
                    hash,
                    filePath,
                  );
                } else if (method === 'keyframes') {
                  const hash = genBase36Hash(obj, 1, 8);
                  localKeyframesHashTable[name] = hash;
                  localTables.keyframesHashTable[uniqueKey] = hash;
                  registerFileKey('keyframesHashTable', uniqueKey, filePath);
                  localTables.keyframesObjectTable[hash] = obj;
                  localKeyframesObjectTable[hash] = obj;
                  registerObjectOwner('keyframesObjectTable', hash, filePath);
                } else if (method === 'varType') {
                  const hash = checkedVarTypeHash(name, obj);
                  localVarTypeHashTable[name] = hash;
                  localTables.varTypeHashTable![uniqueKey] = hash;
                  registerFileKey('varTypeHashTable', uniqueKey, filePath);
                  (localTables.varTypeObjectTable ??= {})[hash] = obj;
                  localVarTypeObjectTable[hash] = obj;
                  registerObjectOwner('varTypeObjectTable', hash, filePath);
                } else if (method === 'positionTry') {
                  const hash = genBase36Hash(obj, 1, 8);
                  localPositionTryHashTable[name] = hash;
                  localTables.positionTryHashTable![uniqueKey] = hash;
                  registerFileKey('positionTryHashTable', uniqueKey, filePath);
                  (localTables.positionTryObjectTable ??= {})[hash] = obj;
                  localPositionTryObjectTable[hash] = obj;
                  registerObjectOwner('positionTryObjectTable', hash, filePath);
                } else if (method === 'viewTransitionClass') {
                  const hash = genBase36Hash(obj, 1, 8);
                  localViewTransitionHashTable[name] = hash;
                  localTables.viewTransitionHashTable[uniqueKey] = hash;
                  registerFileKey(
                    'viewTransitionHashTable',
                    uniqueKey,
                    filePath,
                  );
                  localTables.viewTransitionObjectTable[hash] = obj;
                  localViewTransitionObjectTable[hash] = obj;
                  registerObjectOwner(
                    'viewTransitionObjectTable',
                    hash,
                    filePath,
                  );
                } else if (method === 'createTheme') {
                  const selector = resolveThemeSelector(
                    init.arguments[0].expression,
                    scopedStaticTable,
                    localCreateStaticHashTable,
                    localCreateStaticObjectTable,
                  );
                  if (!selector)
                    throw new Error(
                      '[plumeria] createTheme needs a non-empty selector it can read at build time. Pass a string literal such as ".dark", or a name this file declares as one.',
                    );
                  const hash = themeHashOf(selector, obj);
                  localTables.createThemeObjectTable[hash] = obj;
                  localCreateThemeObjectTable[hash] = obj;
                  registerObjectOwner('createThemeObjectTable', hash, filePath);
                  localCreateThemeHashTable[name] = hash;
                  localTables.createThemeHashTable[uniqueKey] = hash;
                  registerFileKey('createThemeHashTable', uniqueKey, filePath);
                  localTables.createThemeSelectorTable[hash] = selector;
                  localCreateThemeSelectorTable[hash] = selector;
                  registerObjectOwner(
                    'createThemeSelectorTable',
                    hash,
                    filePath,
                  );
                  const hashMap: Record<string, any> = {};
                  for (const [key, value] of Object.entries(obj)) {
                    const atomicHash = genBase36Hash(
                      { _theme: hash, [key]: value },
                      1,
                      8,
                    );
                    const cssVarName = camelToKebabCase(key);
                    hashMap[key] = `var(--${atomicHash}-${cssVarName})`;
                  }
                  localCreateAtomicMapTable[hash] = hashMap;
                  localTables.createAtomicMapTable[hash] = hashMap;
                  registerObjectOwner('createAtomicMapTable', hash, filePath);
                } else if (method === 'create') {
                  const hash = genBase36Hash(obj, 1, 8);
                  localCreateHashTable[name] = hash;
                  localTables.createHashTable[uniqueKey] = hash;
                  registerFileKey('createHashTable', uniqueKey, filePath);
                  localTables.createObjectTable[hash] = obj;
                  localCreateObjectTable[hash] = obj;
                  registerObjectOwner('createObjectTable', hash, filePath);

                  const hasFunctionKey = objExpression.properties.some(
                    (prop) =>
                      prop.type === 'KeyValueProperty' &&
                      (prop.value.type === 'ArrowFunctionExpression' ||
                        prop.value.type === 'FunctionExpression'),
                  );
                  if (hasFunctionKey) {
                    localTables.createFunctionTable[uniqueKey] =
                      inlineOuterScope(objExpression, (property) =>
                        objectExpressionToObject(
                          {
                            ...objExpression,
                            properties: [property],
                          } as ObjectExpression,
                          scopedStaticTable,
                          localKeyframesHashTable,
                          localViewTransitionHashTable,
                          localCreateThemeHashTable,
                          localCreateThemeObjectTable,
                          localCreateHashTable,
                          localCreateStaticHashTable,
                          localCreateStaticObjectTable,
                          resolveVariable,
                          localVarTypeHashTable,
                          localPositionTryHashTable,
                        ),
                      );
                    registerFileKey('createFunctionTable', uniqueKey, filePath);
                  }

                  const hashMap: Record<string, Record<string, string>> = {};

                  Object.entries(obj).forEach(([key, style]) => {
                    const records = getStyleRecords(style as CSSProperties);
                    const atomMap: Record<string, string> = {};
                    records.forEach((r) => (atomMap[r.key] = r.hash));
                    hashMap[key] = atomMap;
                  });
                  localCreateAtomicMapTable[hash] = hashMap;
                  localTables.createAtomicMapTable[hash] = hashMap;
                  registerObjectOwner('createAtomicMapTable', hash, filePath);
                }
              }
            }
          }
        }

        if (isFirstPass) continue;

        jsxPhaseQueue.push({
          filePath,
          ast,
          mtimeMs,
          localDependencies,
          localStaticTable,
          localKeyframesHashTable,
          localKeyframesObjectTable,
          localViewTransitionHashTable,
          localVarTypeHashTable,
          localPositionTryHashTable,
          localViewTransitionObjectTable,
          localVarTypeObjectTable,
          localPositionTryObjectTable,
          localCreateThemeObjectTable,
          localCreateThemeSelectorTable,
          localCreateHashTable,
          localCreateObjectTable,
          localCreateAtomicMapTable,
          localCreateThemeHashTable,
          localCreateStaticHashTable,
          localCreateStaticObjectTable,
          localImports,
        });
      } catch (e) {
        recordFileError(filePath, e);
      }
    }
  }

  for (const entry of jsxPhaseQueue) {
    try {
      delete fileErrors[entry.filePath];
      const {
        filePath,
        ast,
        mtimeMs,
        localDependencies,
        localStaticTable,
        localKeyframesHashTable,
        localKeyframesObjectTable,
        localViewTransitionHashTable,
        localVarTypeHashTable,
        localPositionTryHashTable,
        localViewTransitionObjectTable,
        localVarTypeObjectTable,
        localPositionTryObjectTable,
        localCreateThemeObjectTable,
        localCreateThemeSelectorTable,
        localCreateHashTable,
        localCreateObjectTable,
        localCreateAtomicMapTable,
        localCreateThemeHashTable,
        localCreateStaticHashTable,
        localCreateStaticObjectTable,
        localImports,
      } = entry;

      const localCreateFunctionTable: Record<string, ObjectExpression> = {};

      for (const localName of Object.keys(localImports)) {
        const { actualPath, importedName } = localImports[localName];
        let resolvedKey = `${actualPath}-${importedName}`;
        const resolved = resolveExport(actualPath, importedName);
        if (resolved) {
          resolvedKey = `${resolved.filePath}-${resolved.localName}`;
        }
        const hash = localTables.createHashTable[resolvedKey];
        if (hash) {
          localCreateHashTable[localName] = hash;
        }
        const fnObj = localTables.createFunctionTable[resolvedKey];
        if (fnObj) {
          localCreateFunctionTable[localName] = fnObj;
        }
      }

      const dynamicStyleTables: DynamicStyleTables = {
        keyframesHashTable: localKeyframesHashTable,
        viewTransitionHashTable: localViewTransitionHashTable,
        varTypeHashTable: localVarTypeHashTable,
        positionTryHashTable: localPositionTryHashTable,
        createThemeHashTable: localCreateThemeHashTable,
        createThemeObjectTable: localTables.createThemeObjectTable,
        createHashTable: localCreateHashTable,
        createStaticHashTable: localCreateStaticHashTable,
        createStaticObjectTable: localTables.createStaticObjectTable,
      };

      const dynamicStaticTable: StaticTable = {
        ...collectLocalConsts(ast),
        ...localStaticTable,
      };

      // The class a dynamic key resolves to has to be known here, because the
      // component that receives the style through a prop only ever sees the
      // key this scan hands it. The values stay behind in the caller and reach
      // the element as custom properties, so no argument is read.
      const resolveDynamicCallInScan = (
        expr: CallExpression,
      ): { style: CSSObject; hasVars: boolean } | null => {
        const callee = expr.callee;
        if (
          callee.type !== 'MemberExpression' ||
          callee.object.type !== 'Identifier' ||
          callee.property.type !== 'Identifier'
        )
          return null;

        const fnObj =
          localCreateFunctionTable[callee.object.value] ??
          localTables.createFunctionTable[`${filePath}-${callee.object.value}`];
        if (!fnObj) return null;

        const func = styleFunctionsOf(fnObj)[callee.property.value];
        if (!func) return null;

        const callArgs = expr.arguments;
        if (callArgs.some((a) => a.spread)) return null;

        const runtime: string[] = [];
        const definite = new Set<string>();
        if (func.named) {
          const argExpr = callArgs[0]?.expression;
          if (
            callArgs.length > 1 ||
            (argExpr && argExpr.type !== 'ObjectExpression')
          )
            return null;
          const given = new Map<string, Expression>();
          ((argExpr as ObjectExpression)?.properties ?? []).forEach((prop) => {
            if (prop.type === 'Identifier') given.set(prop.value, prop);
            else if (
              prop.type === 'KeyValueProperty' &&
              (t.isIdentifier(prop.key) || t.isStringLiteral(prop.key))
            )
              given.set(String(prop.key.value), prop.value);
          });
          for (const { key, local } of func.named) {
            const source = given.get(key);
            if (source) {
              runtime.push(local);
              if (isDefinedArgument(source)) definite.add(local);
            } else if (!func.defaults?.[local]) return null;
          }
        } else if (
          callArgs.length === 1 &&
          callArgs[0].expression.type === 'ObjectExpression'
        ) {
          return null;
        } else {
          callArgs.forEach((callArg, i) => {
            const param = func.params[i];
            if (!param) return;
            runtime.push(param);
            if (isDefinedArgument(callArg.expression)) definite.add(param);
          });
        }

        const resolved = resolveDynamicStyle(
          func,
          runtime,
          dynamicStaticTable,
          dynamicStyleTables,
          new Set(),
          definite,
        );

        const hasVars = [
          ...runtime,
          ...resolved.derived.map(({ name }) => name),
          ...Object.keys(func.defaults ?? {}).filter((param) =>
            hasFallback(func, param),
          ),
        ].some((param) => (resolved.varGroups.get(param) ?? []).length > 0);
        return { style: resolved.style, hasVars };
      };

      let constAliases: Map<
        string,
        { context: number; init: Expression }
      > | null = null;
      const styleAlias = (ident: Identifier): Expression | null => {
        if (!constAliases) {
          constAliases = new Map();
          for (const item of ast.body) {
            const declaration =
              item.type === 'ExportDeclaration' ? item.declaration : item;
            if (
              declaration.type !== 'VariableDeclaration' ||
              declaration.kind !== 'const'
            )
              continue;
            for (const declarator of declaration.declarations) {
              if (declarator.id.type === 'Identifier' && declarator.init)
                constAliases.set(declarator.id.value, {
                  context: (declarator.id as Identifier & { ctxt: number })
                    .ctxt,
                  init: declarator.init,
                });
            }
          }
        }
        const alias = constAliases.get(ident.value);
        if (
          !alias ||
          alias.context !== (ident as Identifier & { ctxt: number }).ctxt
        )
          return null;
        const target = unwrapExpression(alias.init);
        if (
          target.type !== 'MemberExpression' ||
          target.object.type !== 'Identifier'
        )
          return null;
        const object = target.object.value;
        return localCreateHashTable[object] ||
          localTables.createHashTable[`${filePath}-${object}`]
          ? target
          : null;
      };

      const resolveCallStylePropInScan = (
        expr: Expression,
      ): {
        classString: string;
        styleObj: CSSObject;
        hasVars?: boolean;
      } | null => {
        expr = unwrapExpression(expr);
        if (expr.type === 'Identifier') {
          const alias = styleAlias(expr);
          return alias ? resolveCallStylePropInScan(alias) : null;
        }
        if (expr.type === 'ArrayExpression') {
          let mergedStyle: CSSObject = {};
          const classList: string[] = [];
          let valid = false;
          let hasVars = false;
          for (const el of expr.elements) {
            if (el && el.expression) {
              if (el.spread) return null;
              const res = resolveCallStylePropInScan(el.expression);
              if (!res) continue;
              mergedStyle = deepMerge(mergedStyle, res.styleObj);
              if (res.classString) classList.push(res.classString);
              if (res.hasVars) hasVars = true;
              valid = true;
            }
          }
          return valid
            ? {
                classString: classList.join(' '),
                styleObj: mergedStyle,
                hasVars,
              }
            : null;
        }

        if (expr.type === 'CallExpression') {
          const resolved = resolveDynamicCallInScan(expr);
          if (!resolved) return null;
          const atomMap: Record<string, string> = {};
          getStyleRecords(resolved.style as CSSProperties).forEach(
            (record) => (atomMap[record.key] = record.hash),
          );
          return {
            classString: Object.values(atomMap).join(' '),
            styleObj: resolved.style,
            hasVars: resolved.hasVars,
          };
        }

        if (expr.type === 'ConditionalExpression') {
          if (expr.test.type === 'BooleanLiteral') {
            return resolveCallStylePropInScan(
              expr.test.value ? expr.consequent : expr.alternate,
            );
          }
        }

        if (expr.type === 'BinaryExpression') {
          if (expr.operator === '&&' && expr.left.type === 'BooleanLiteral') {
            if (expr.left.value) {
              return resolveCallStylePropInScan(expr.right);
            }
          }
        }

        if (
          expr.type === 'MemberExpression' &&
          expr.object.type === 'Identifier'
        ) {
          const varName = expr.object.value;
          if (expr.property.type === 'Identifier') {
            const propName = expr.property.value;
            const uniqueKey = `${filePath}-${varName}`;

            let hash = localCreateHashTable[varName];
            if (!hash) hash = localTables.createHashTable[uniqueKey];

            if (hash) {
              const styleObj = localTables.createObjectTable[hash]?.[propName];
              const atomMap =
                localTables.createAtomicMapTable[hash]?.[propName];
              if (styleObj && atomMap) {
                const classString = Object.values(atomMap).join(' ');
                return { classString, styleObj: styleObj as CSSObject };
              }
            }
          }
        }

        return null;
      };

      type PropAlternative = {
        styleObj: CSSObject;
        conditions: Condition[];
        dynamicCalls: Expression[];
      };
      const keyedAlternatives = (
        expr: Expression,
      ): PropAlternative[] | null => {
        if (
          expr.type !== 'MemberExpression' ||
          expr.object.type !== 'Identifier' ||
          expr.property.type !== 'Computed'
        )
          return null;
        const key = unwrapExpression(expr.property.expression);
        if (
          !(
            key.type === 'Identifier' ||
            key.type === 'StringLiteral' ||
            key.type === 'NumericLiteral' ||
            (key.type === 'MemberExpression' &&
              key.property.type === 'Identifier')
          )
        )
          return null;
        const varName = expr.object.value;
        const hash =
          localCreateHashTable[varName] ??
          localTables.createHashTable[`${filePath}-${varName}`];
        if (!hash) return null;
        const styles = localTables.createObjectTable[hash];
        const atoms = localTables.createAtomicMapTable[hash];
        if (!styles || !atoms) return null;
        if (key.type === 'StringLiteral' || key.type === 'NumericLiteral') {
          const option = String(key.value);
          const style = styles[option];
          if (!style || typeof style !== 'object' || !atoms[option])
            return null;
          return [
            { styleObj: style as CSSObject, conditions: [], dynamicCalls: [] },
          ];
        }
        const choices = Object.entries(styles).filter(
          ([option, style]) =>
            style && typeof style === 'object' && atoms[option],
        );
        if (!choices.length) return null;
        const options = choices.map(([option]) => option);
        const test = expr.property.expression;
        const condition = (option: number | null): Condition => ({
          test,
          truthy: true,
          keyed: { options, option },
        });
        return [
          ...choices.map(([, style], index) => ({
            styleObj: style as CSSObject,
            conditions: [condition(index)],
            dynamicCalls: [],
          })),
          { styleObj: {}, conditions: [condition(null)], dynamicCalls: [] },
        ];
      };
      const containsStyleReference = (expr: Expression): boolean => {
        let found = false;
        traverse(expr, {
          Identifier({ node }) {
            if (
              localCreateHashTable[node.value] ||
              localTables.createHashTable[`${filePath}-${node.value}`] ||
              styleAlias(node)
            )
              found = true;
          },
        });
        return found;
      };
      const propAlternatives = (expr: Expression): PropAlternative[] | null => {
        expr = unwrapExpression(expr);
        const empty: PropAlternative = {
          styleObj: {},
          conditions: [],
          dynamicCalls: [],
        };
        if (
          expr.type === 'NullLiteral' ||
          (expr.type === 'BooleanLiteral' && !expr.value) ||
          (expr.type === 'Identifier' && expr.value === 'undefined')
        )
          return [empty];
        if (expr.type === 'ConditionalExpression') {
          if (expr.test.type === 'BooleanLiteral')
            return propAlternatives(
              expr.test.value ? expr.consequent : expr.alternate,
            );
          const truthy = propAlternatives(expr.consequent);
          const falsy = propAlternatives(expr.alternate);
          if (!truthy || !falsy) return null;
          return [
            ...truthy.map((entry) => ({
              ...entry,
              conditions: [
                { test: expr.test, truthy: true },
                ...entry.conditions,
              ],
            })),
            ...falsy.map((entry) => ({
              ...entry,
              conditions: [
                { test: expr.test, truthy: false },
                ...entry.conditions,
              ],
            })),
          ];
        }
        if (expr.type === 'BinaryExpression' && expr.operator === '&&') {
          if (expr.left.type === 'BooleanLiteral')
            return expr.left.value ? propAlternatives(expr.right) : [empty];
          const truthy = propAlternatives(expr.right);
          if (!truthy) return null;
          return [
            ...truthy.map((entry) => ({
              ...entry,
              conditions: [
                { test: expr.left, truthy: true },
                ...entry.conditions,
              ],
            })),
            { ...empty, conditions: [{ test: expr.left, truthy: false }] },
          ];
        }
        if (expr.type === 'ArrayExpression') {
          let result = [empty];
          for (const element of expr.elements) {
            if (!element) continue;
            if (element.spread) return null;
            const choices = propAlternatives(element.expression);
            if (!choices) return null;
            result = result.flatMap((base) =>
              choices.map((choice) => ({
                styleObj: deepMerge(base.styleObj, choice.styleObj),
                conditions: [...base.conditions, ...choice.conditions],
                dynamicCalls: [...base.dynamicCalls, ...choice.dynamicCalls],
              })),
            );
          }
          return result;
        }
        const keyed = keyedAlternatives(expr);
        if (keyed) return keyed;
        const resolved = resolveCallStylePropInScan(expr);
        return resolved
          ? [
              {
                styleObj: resolved.styleObj,
                conditions: [],
                dynamicCalls: resolved.hasVars ? [expr] : [],
              },
            ]
          : null;
      };

      const localComponentPropsTable: Record<
        string,
        Record<string, TableEntry[]>
      > = {};

      const arraySlots = (
        node: ArrayExpression,
      ): (PropAlternative & { slot: number })[] | null => {
        const slots: PropAlternative[][] = [];
        for (const element of node.elements) {
          if (!element) continue;
          if (element.spread) return null;
          const choices = propAlternatives(element.expression);
          if (!choices) return null;
          if (choices.some((choice) => choice.dynamicCalls.length > 0))
            return null;
          slots.push(choices);
        }
        if (slots.length < 2) return null;
        return slots.flatMap((choices, slot) =>
          choices.map((choice) => ({ ...choice, slot })),
        );
      };

      const registerStyles = (
        node: Expression,
        propName: string,
        compKey: string,
        table: Record<string, Record<string, TableEntry[]>>,
      ) => {
        if (node.type === 'ConditionalExpression') {
          registerStyles(node.consequent, propName, compKey, table);
          registerStyles(node.alternate, propName, compKey, table);
          return;
        }
        if (node.type === 'BinaryExpression' && node.operator === '&&') {
          registerStyles(node.right, propName, compKey, table);
          return;
        }
        if (node.type === 'ParenthesisExpression') {
          registerStyles(node.expression, propName, compKey, table);
          return;
        }

        if (node.type === 'ArrayExpression') {
          const alternatives: (PropAlternative & { slot?: number })[] | null =
            arraySlots(node) ?? propAlternatives(node);
          if (!alternatives) {
            if (!containsStyleReference(node)) return;
            if (node.elements.some((element) => element?.spread))
              throw new Error(
                '[plumeria] Spread elements in a style array are not supported. List each style explicitly.',
              );
            if (propName === styleProp) return;
            throw new Error(
              '[plumeria] A style prop array contains an unsupported style expression. Use defined styles, null, false, undefined, or conditional branches of defined styles.',
            );
          }
          if (!containsStyleReference(node)) return;
          const list = ((table[compKey] ??= {})[propName] ??= []);
          for (const alternative of alternatives) {
            const atomMap: Record<string, string> = {};
            getStyleRecords(alternative.styleObj as CSSProperties).forEach(
              (record) => (atomMap[record.key] = record.hash),
            );
            const classString = Object.values(atomMap).join(' ');
            list.push({
              key: genBase36Hash(classString, 1, 8),
              classString,
              styleObj: alternative.styleObj,
              spanStart: node.span.start,
              filePath,
              conditions: alternative.conditions,
              dynamicCalls: alternative.dynamicCalls,
              hasVars: alternative.dynamicCalls.length > 0,
              ...(alternative.slot === undefined
                ? {}
                : { slot: alternative.slot }),
            });
          }
          return;
        }
        if (
          node.type === 'BinaryExpression' &&
          (node.operator === '||' || node.operator === '??')
        ) {
          if (!containsStyleReference(node)) return;
          throw new Error(
            '[plumeria] Style prop fallbacks using || or ?? cannot be resolved. Use a conditional expression with defined styles.',
          );
        }

        const keyed = keyedAlternatives(node);
        if (keyed) {
          const list = ((table[compKey] ??= {})[propName] ??= []);
          for (const alternative of keyed) {
            const atomMap: Record<string, string> = {};
            getStyleRecords(alternative.styleObj as CSSProperties).forEach(
              (record) => (atomMap[record.key] = record.hash),
            );
            const classString = Object.values(atomMap).join(' ');
            list.push({
              key: genBase36Hash(classString, 1, 8),
              classString,
              styleObj: alternative.styleObj,
              spanStart: (node as HasSpan).span.start,
              filePath,
              conditions: alternative.conditions,
              dynamicCalls: [],
            });
          }
          return;
        }

        const resolved = resolveCallStylePropInScan(node);
        if (resolved) {
          if (!table[compKey]) {
            table[compKey] = {};
          }
          if (!table[compKey][propName]) {
            table[compKey][propName] = [];
          }
          const list = table[compKey][propName];

          // Content-derived key: stable across scan order and cache state
          const entry: TableEntry = {
            key: genBase36Hash(resolved.classString, 1, 8),
            styleObj: resolved.styleObj,
            classString: resolved.classString,
            spanStart: (node as HasSpan).span.start,
            filePath,
          };
          if (resolved.hasVars) entry.hasVars = true;

          list.push(entry);
        }
      };

      const receiverTable = localTables.styleReceiverTable!;
      const registerReceiver = (name: string, fn: any) => {
        if (name !== 'default' && name[0] !== name[0].toUpperCase()) return;
        const first = fn?.params?.[0];
        const pattern = first?.pat ?? first;
        const inner =
          pattern?.type === 'AssignmentPattern' ? pattern.left : pattern;
        if (inner?.type !== 'ObjectPattern') return;
        for (const property of inner.properties ?? []) {
          const key =
            property.type === 'AssignmentPatternProperty'
              ? property.key
              : property.type === 'KeyValuePatternProperty'
                ? property.key
                : undefined;
          if (!t.isIdentifier(key)) continue;
          const compKey = `${filePath}-${name}`;
          if (!receiverTable[compKey]) {
            receiverTable[compKey] = [];
            const owned = receiverKeysByFile.get(filePath);
            if (owned) owned.push(compKey);
            else receiverKeysByFile.set(filePath, [compKey]);
          }
          const props = receiverTable[compKey];
          if (!props.includes(key.value)) props.push(key.value);
        }
      };

      for (const { name, fn } of componentFunctions(ast))
        registerReceiver(name, fn);

      traverse(ast, {
        JSXOpeningElement({ node }) {
          const compKey = resolveComponentKey(
            node.name,
            filePath,
            localImports,
          );
          if (!compKey) return;

          node.attributes.forEach((attr: any) => {
            if (
              attr.type === 'JSXAttribute' &&
              attr.name.type === 'Identifier'
            ) {
              const propName = attr.name.value;
              const val = attr.value;
              if (val && val.type === 'JSXExpressionContainer') {
                registerStyles(
                  val.expression,
                  propName,
                  compKey,
                  localComponentPropsTable,
                );
              }
            }
          });
        },
      });

      const globalTable = localTables.componentPropsTable!;
      for (const compKey of Object.keys(localComponentPropsTable)) {
        if (!globalTable[compKey]) {
          globalTable[compKey] = {};
        }
        for (const propName of Object.keys(localComponentPropsTable[compKey])) {
          if (!globalTable[compKey][propName]) {
            globalTable[compKey][propName] = [];
          }
          const entries = localComponentPropsTable[compKey][propName];
          const collected = globalTable[compKey][propName];
          let taken = propEntryKeys.get(collected);
          if (!taken) {
            taken = new Set(collected.map(propEntryKey));
            propEntryKeys.set(collected, taken);
          }
          for (const entry of entries) {
            const key = propEntryKey(entry);
            if (taken.has(key)) continue;
            taken.add(key);
            collected.push(entry);
          }
        }
      }

      // Update incremental edges and cache
      const prevDependencies = fileCache[filePath]?.dependencies;
      fileCache[filePath] = {
        mtimeMs: mtimeMs,
        dependencies: Array.from(localDependencies),
        exports: fileCache[filePath]?.exports,
        exportsMtimeMs: fileCache[filePath]?.exportsMtimeMs,
        unresolvedImports: fileCache[filePath]?.unresolvedImports,
        staticTable: localStaticTable,
        keyframesHashTable: localKeyframesHashTable,
        keyframesObjectTable: localKeyframesObjectTable,
        viewTransitionHashTable: localViewTransitionHashTable,
        varTypeHashTable: localVarTypeHashTable,
        positionTryHashTable: localPositionTryHashTable,
        viewTransitionObjectTable: localViewTransitionObjectTable,
        varTypeObjectTable: localVarTypeObjectTable,
        positionTryObjectTable: localPositionTryObjectTable,
        createThemeHashTable: localCreateThemeHashTable,
        createThemeSelectorTable: localCreateThemeSelectorTable,
        createThemeObjectTable: localCreateThemeObjectTable,
        createHashTable: localCreateHashTable,
        createObjectTable: localCreateObjectTable,
        createAtomicMapTable: localCreateAtomicMapTable,
        createStaticHashTable: localCreateStaticHashTable,
        createStaticObjectTable: localCreateStaticObjectTable,
        componentPropsTable: localComponentPropsTable,
        hasCssUsage: true,
      };

      updateDependencyEdges(
        filePath,
        prevDependencies,
        fileCache[filePath].dependencies,
      );
    } catch (e) {
      recordFileError(entry.filePath, e);
    }
  }

  for (const entry of jsxPhaseQueue) {
    const cached = fileCache[entry.filePath];
    if (!cached?.hasCssUsage || fileErrors[entry.filePath]) continue;
    const contributions = fileObjectContributions.get(entry.filePath);
    for (const [tableName, hashes] of contributions ?? []) {
      for (const hash of [...hashes]) {
        if (!Object.hasOwn((cached as any)[tableName] ?? {}, hash)) {
          releaseObjectOwner(
            tableName,
            hash,
            entry.filePath,
            (localTables as any)[tableName],
          );
          hashes.delete(hash);
        }
      }
    }
  }
  for (const props of Object.values(localTables.componentPropsTable ?? {})) {
    for (const entries of Object.values(props))
      entries.sort(
        (a, b) =>
          (a.filePath < b.filePath ? -1 : a.filePath > b.filePath ? 1 : 0) ||
          a.spanStart - b.spanStart,
      );
  }
  hasComputedOnce = true;
  return snapshotTables();
}

export function getFileDependencies(filePath: string): string[] {
  const visited = new Set<string>();
  const deps: string[] = [];

  const collect = (fp: string) => {
    if (visited.has(fp)) return;
    visited.add(fp);
    const cached = fileCache[fp];
    if (cached && cached.dependencies) {
      for (const dep of cached.dependencies) {
        deps.push(dep);
        collect(dep);
      }
    }
  };

  collect(filePath);
  return Array.from(new Set(deps));
}

function extractAndCacheExports(
  filePath: string,
  ast: Module,
  mtimeMs: number,
) {
  const localExports: string[] = [];
  const reExports: Record<
    string,
    { source: string | null; localName: string }
  > = {};
  const starExports: string[] = [];
  const localDependencies = new Set<string>();
  const unresolvedImports: string[] = [];

  const imports: Record<string, { source: string; importedName: string }> = {};
  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration') {
      const source = node.source.value;
      node.specifiers.forEach((spec) => {
        if (spec.type === 'ImportSpecifier') {
          const orig = spec.imported ? spec.imported.value : spec.local.value;
          imports[spec.local.value] = { source, importedName: orig };
        } else if (spec.type === 'ImportDefaultSpecifier') {
          imports[spec.local.value] = { source, importedName: 'default' };
        } else if (spec.type === 'ImportNamespaceSpecifier') {
          imports[spec.local.value] = { source, importedName: '*' };
        }
      });
    }
  }

  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration') {
      const actualPath = resolveImportPath(node.source.value, filePath);
      if (actualPath) {
        localDependencies.add(actualPath);
      } else if (node.source.value !== '@plumeria/core') {
        unresolvedImports.push(node.source.value);
      }
    } else if (node.type === 'ExportDeclaration') {
      const decl = node.declaration;
      if (decl && decl.type === 'VariableDeclaration') {
        decl.declarations.forEach((d) => {
          if (d.id && d.id.type === 'Identifier') {
            localExports.push(d.id.value);
          }
        });
      } else if (decl && decl.type === 'FunctionDeclaration') {
        if (decl.identifier) {
          localExports.push(decl.identifier.value);
        }
      } else if (decl && decl.type === 'ClassDeclaration') {
        if (decl.identifier) {
          localExports.push(decl.identifier.value);
        }
      }
    } else if (node.type === 'ExportNamedDeclaration') {
      const source = node.source ? node.source.value : null;
      if (source) {
        const actualPath = resolveImportPath(source, filePath);
        if (actualPath) {
          localDependencies.add(actualPath);
        } else if (source !== '@plumeria/core') {
          unresolvedImports.push(source);
        }
      }
      node.specifiers.forEach((spec) => {
        if (spec.type === 'ExportSpecifier') {
          const orig = spec.orig.value;
          const exported = spec.exported ? spec.exported.value : orig;
          if (source) {
            reExports[exported] = { source, localName: orig };
          } else {
            const imp = imports[orig];
            if (imp) {
              reExports[exported] = {
                source: imp.source,
                localName: imp.importedName,
              };
            } else {
              reExports[exported] = { source: null, localName: orig };
            }
          }
        }
      });
    } else if (node.type === 'ExportAllDeclaration') {
      if (node.source) {
        starExports.push(node.source.value);
        const actualPath = resolveImportPath(node.source.value, filePath);
        if (actualPath) {
          localDependencies.add(actualPath);
        } else if (node.source.value !== '@plumeria/core') {
          unresolvedImports.push(node.source.value);
        }
      }
    } else if (node.type === 'ExportDefaultExpression') {
      if (node.expression.type === 'Identifier') {
        const name = node.expression.value;
        const imp = imports[name];
        if (imp) {
          reExports['default'] = {
            source: imp.source,
            localName: imp.importedName,
          };
        } else {
          reExports['default'] = { source: null, localName: name };
        }
      } else {
        localExports.push('default');
      }
    } else if (node.type === 'ExportDefaultDeclaration') {
      const decl = node.decl as any;
      if (decl && decl.identifier) {
        const name = decl.identifier.value;
        reExports['default'] = { source: null, localName: name };
      } else {
        localExports.push('default');
      }
    }
  }

  const aliases: Record<string, { source: string | null; localName: string }> =
    {};
  for (const { name, wrapped } of wrappedBindings(ast)) {
    if (typeof wrapped !== 'object' || !('name' in wrapped)) continue;
    if ('source' in wrapped) {
      const actualPath = resolveImportPath(wrapped.source, filePath);
      if (actualPath) localDependencies.add(actualPath);
      else unresolvedImports.push(wrapped.source);
      aliases[name] = { source: wrapped.source, localName: wrapped.name };
      continue;
    }
    const imported = imports[wrapped.name];
    aliases[name] = imported
      ? { source: imported.source, localName: imported.importedName }
      : { source: null, localName: wrapped.name };
  }

  // Clear and update old dependency edges
  const prevDeps = fileCache[filePath]?.dependencies;
  const newDeps = Array.from(localDependencies);
  updateDependencyEdges(filePath, prevDeps, newDeps);

  if (!fileCache[filePath]) {
    fileCache[filePath] = {
      mtimeMs: mtimeMs,
      exports: { localExports, reExports, starExports, imports, aliases },
      dependencies: newDeps,
      unresolvedImports,
      staticTable: {},
      keyframesHashTable: {},
      keyframesObjectTable: {},
      viewTransitionHashTable: {},
      varTypeHashTable: {},
      positionTryHashTable: {},
      viewTransitionObjectTable: {},
      createThemeHashTable: {},
      createThemeSelectorTable: {},
      createThemeObjectTable: {},
      createHashTable: {},
      createObjectTable: {},
      createAtomicMapTable: {},
      createStaticHashTable: {},
      createStaticObjectTable: {},
      hasCssUsage: false,
    };
  } else {
    fileCache[filePath].exports = {
      localExports,
      reExports,
      starExports,
      imports,
      aliases,
    };
    fileCache[filePath].dependencies = newDeps;
    fileCache[filePath].unresolvedImports = unresolvedImports;
  }
  fileCache[filePath].exportsMtimeMs = mtimeMs;
}

function refreshExports(filePath: string): void {
  try {
    const stats = statFile(filePath);
    if (
      (!fileCache[filePath]?.exports ||
        fileCache[filePath].exportsMtimeMs !== stats.mtimeMs) &&
      stats.isFile()
    ) {
      const source = readSource(filePath);
      const ast = parseSync(source, {
        syntax: 'typescript',
        tsx: true,
        target: 'es2022',
      });
      const known = filePath in fileCache;
      extractAndCacheExports(filePath, ast, stats.mtimeMs);
      if (!known) fileCache[filePath].mtimeMs = undefined;
    }
  } catch (e) {
    // ignore
  }
}

export function exportNames(
  filePath: string,
  withDefault = true,
  visited: Set<string> = new Set(),
): string[] {
  if (visited.has(filePath)) return [];
  visited.add(filePath);
  refreshExports(filePath);
  const exports = fileCache[filePath]?.exports;
  if (!exports) return [];
  const names = [
    ...exports.localExports,
    ...Object.keys(exports.reExports),
  ].filter((name) => withDefault || name !== 'default');
  for (const source of exports.starExports) {
    const actualPath = resolveImportPath(source, filePath);
    if (actualPath) names.push(...exportNames(actualPath, false, visited));
  }
  return names;
}

export function resolveExport(
  filePath: string,
  exportName: string,
  visited: Set<string> = new Set(),
): { filePath: string; localName: string } | null {
  const key = `${filePath}-${exportName}`;
  if (visited.has(key)) return null;
  visited.add(key);

  refreshExports(filePath);

  const cached = fileCache[filePath];
  if (!cached || !cached.exports) return null;

  const { localExports, reExports, starExports } = cached.exports;

  if (reExports[exportName]) {
    const { source, localName } = reExports[exportName];
    if (source) {
      const actualPath = resolveImportPath(source, filePath);
      if (actualPath) {
        return resolveExport(actualPath, localName, visited);
      }
    } else {
      return (
        resolveExport(filePath, localName, visited) ?? { filePath, localName }
      );
    }
  }

  if (localExports.includes(exportName)) {
    return { filePath, localName: exportName };
  }

  for (const source of starExports) {
    const actualPath = resolveImportPath(source, filePath);
    if (actualPath) {
      const resolved = resolveExport(actualPath, exportName, visited);
      if (resolved) return resolved;
    }
  }

  return null;
}

// `kf-`, `vt-`, `cr-` and `pr-` name a rule the sheet has to carry, and a
// shorthand can hold one in the middle of its value.
const REFERENCE_MARKER = /(kf|vt|pt|cr|pr)-([0-9a-z]+)/g;

// The name is what the reference is read for, and it ends where the fallback
// begins. Reading up to the closing parenthesis instead takes the fallback
// with it, and finds the wrong parenthesis whenever a var() holds another.
const CUSTOM_PROPERTY = /var\(\s*(--[^\s,)]+)/g;

export const appendSheet = (sheets: string[]): SheetSink => {
  const existingSheets = new Set(sheets);
  return (sheet: string) => {
    if (existingSheets.has(sheet)) return;
    existingSheets.add(sheet);
    sheets.push(sheet);
  };
};

export function extractOndemandStyles(
  obj: any,
  addSheet: SheetSink,
  t: Tables,
): void {
  if (!obj || typeof obj !== 'object') return;

  const visited = new Set();
  const keyframesHashes = new Set<string>();
  const viewTransitionHashes = new Set<string>();
  const positionTryHashes = new Set<string>();
  const varTypeHashes = new Set<string>();
  const createHashes = new Set<string>();
  const usedVariables = new Set<string>();

  function findVarTypes(text: string) {
    for (const [, kind, hash] of text.matchAll(REFERENCE_MARKER)) {
      if (kind === 'pr' && t.varTypeObjectTable?.[hash])
        varTypeHashes.add(hash);
    }
  }

  function walk(n: any) {
    if (!n || typeof n !== 'object' || visited.has(n)) return;
    visited.add(n);
    for (const key of Object.keys(n)) {
      if (key.includes('pr-')) findVarTypes(key);
    }
    Object.values(n).forEach((val) => {
      if (typeof val === 'string') {
        // A shorthand carries the reference alongside the rest of the value,
        // so the marker is looked for anywhere in the string. A hash no table
        // knows is some other text that happens to read like one.
        if (val.includes('pr-')) findVarTypes(val);
        if (
          val.includes('kf-') ||
          val.includes('vt-') ||
          val.includes('pt-') ||
          val.includes('cr-')
        ) {
          for (const [, kind, hash] of val.matchAll(REFERENCE_MARKER)) {
            if (kind === 'pr') continue;
            if (kind === 'kf') {
              if (!keyframesHashes.has(hash) && t.keyframesObjectTable[hash]) {
                keyframesHashes.add(hash);
                walk(t.keyframesObjectTable[hash]);
              }
            } else if (kind === 'vt') {
              if (
                !viewTransitionHashes.has(hash) &&
                t.viewTransitionObjectTable[hash]
              ) {
                viewTransitionHashes.add(hash);
                walk(t.viewTransitionObjectTable[hash]);
              }
            } else if (kind === 'pt') {
              if (
                !positionTryHashes.has(hash) &&
                t.positionTryObjectTable?.[hash]
              ) {
                positionTryHashes.add(hash);
                walk(t.positionTryObjectTable[hash]);
              }
            } else if (!createHashes.has(hash) && t.createObjectTable[hash]) {
              createHashes.add(hash);
              walk(t.createObjectTable[hash]);
            }
          }
        }

        if (val.includes('var(')) {
          for (const [, varName] of val.matchAll(CUSTOM_PROPERTY)) {
            usedVariables.add(varName);
          }
        }
      } else {
        walk(val);
      }
    });
  }
  walk(obj);

  if (keyframesHashes.size > 0) {
    for (const hash of keyframesHashes) {
      const definition = t.keyframesObjectTable[hash];
      if (definition) {
        const { styleSheet } = transpile(
          { [`@keyframes kf-${hash}`]: definition },
          undefined,
          '--global',
        );
        addSheet(styleSheet);
      }
    }
  }

  for (const hash of varTypeHashes) {
    const { styleSheet } = transpile(
      createVarType(t.varTypeObjectTable![hash], hash),
      undefined,
      '--global',
    );
    addSheet(styleSheet);
  }

  if (viewTransitionHashes.size > 0) {
    for (const hash of viewTransitionHashes) {
      const obj = t.viewTransitionObjectTable[hash];
      if (obj) {
        const { styleSheet } = transpile(
          createViewTransition(obj, hash),
          undefined,
          '--global',
        );
        addSheet(styleSheet);
      }
    }
  }

  for (const hash of positionTryHashes) {
    const { styleSheet } = transpile(
      createPositionTry(t.positionTryObjectTable![hash], hash),
      undefined,
      '--global',
    );
    addSheet(styleSheet);
  }

  if (createHashes.size > 0) {
    for (const hash of createHashes) {
      const obj = t.createObjectTable[hash];
      if (obj) {
        Object.entries(obj).forEach(([_key, style]) => {
          const records = getStyleRecords(style as CSSProperties);
          records.forEach((r: StyleRecord) => addSheet(r.sheet));
        });
      }
    }
  }

  if (usedVariables.size > 0) {
    const themeNames: string[] = [];
    for (const name in t.createThemeHashTable) themeNames.push(name);
    themeNames.sort().forEach((themeVarName) => {
      const hash = t.createThemeHashTable[themeVarName];
      const definition = t.createThemeObjectTable[hash];
      const selector = t.createThemeSelectorTable[hash];
      if (definition && typeof definition === 'object' && selector) {
        Object.keys(definition).forEach((key) => {
          const value = definition[key];
          const atomicHash = genBase36Hash(
            { _theme: hash, [key]: value },
            1,
            8,
          );
          const varName = `--${atomicHash}-${camelToKebabCase(key)}`;
          if (usedVariables.has(varName)) {
            const styles = createTheme(
              selector,
              { [key]: value } as CreateTheme,
              hash,
            );
            const { styleSheet } = transpile(styles, undefined, '--global');
            addSheet(styleSheet);
          }
        });
      }
    });
  }
}

export function deepMerge(
  target: Record<string, any>,
  source: Record<string, any>,
): Record<string, any> {
  const result = Object.assign(Object.create(null), target);

  for (const key of Object.keys(source)) {
    const val = source[key];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      if (result[key] && typeof result[key] === 'object') {
        result[key] = deepMerge(result[key], val);
      } else {
        result[key] = val;
      }
    } else {
      result[key] = val;
    }
  }

  return result;
}
