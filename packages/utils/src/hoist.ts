import type { Module } from '@swc/core';

export const MODULE_SITE = -1;
export const PREFIX = '__plumeria__$$';

export type DeclSite = {
  at: number;
  bodyEnd?: number;
  directiveStart?: number;
  module?: boolean;
};

export const insertions = (
  site: DeclSite,
  names: string[],
  source: Buffer,
): Array<[number, string]> => {
  const list = names.join(', ');
  if (site.bodyEnd !== undefined)
    return [
      [site.at, `{ let ${list}; return `],
      [site.bodyEnd, '; }'],
    ];
  if (site.module && site.at === 0) return [[site.at, `var ${list};\n`]];
  if (site.module) return [[site.at, `\nvar ${list};`]];
  if (site.directiveStart !== undefined) {
    const lineStart =
      source.subarray(0, site.directiveStart).lastIndexOf(0x0a) + 1;
    let end = lineStart;
    while (source[end] === 0x20 || source[end] === 0x09) end++;
    const indent = source.toString('utf8', lineStart, end);
    const crlf =
      (source[site.at] === 0x0d && source[site.at + 1] === 0x0a) ||
      source[lineStart - 2] === 0x0d;
    return [[site.at, `${crlf ? '\r\n' : '\n'}${indent}let ${list};`]];
  }
  return [[site.at, ` let ${list};`]];
};

const lastDirective = (statements: any[]) => {
  let span: { start: number; end: number } | undefined;
  for (const statement of statements) {
    if (
      statement.type !== 'ExpressionStatement' ||
      statement.expression.type !== 'StringLiteral'
    )
      break;
    span = statement.span;
  }
  return span;
};

const isFunction = (node: any) =>
  node.type === 'Constructor' ||
  node.type === 'GetterProperty' ||
  node.type === 'SetterProperty' ||
  (node.type !== 'ArrowFunctionExpression' &&
    Array.isArray(node.params) &&
    'generator' in node &&
    'async' in node);

const paramsOf = (node: any): any[] =>
  node.type === 'SetterProperty' ? [node.param] : (node.params ?? []);

const walk = (node: any, visit: (node: any) => void) => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  if (node.span) visit(node);
  for (const key in node) if (key !== 'span') walk(node[key], visit);
};

export const collectDeclSites = (
  ast: Module,
  source: string,
  offset: number,
): Map<number, DeclSite> => {
  const sites = new Map<number, DeclSite>();
  const body = (block: any): DeclSite => {
    const directive = lastDirective(block.stmts);
    return directive === undefined
      ? { at: block.span.start + 1 - offset }
      : {
          at: directive.end - offset,
          directiveStart: directive.start - offset,
        };
  };
  const directive = lastDirective(ast.body)?.end;
  const hashbang = source.startsWith('#!')
    ? Buffer.byteLength(source.split(/[\r\n]/, 1)[0])
    : undefined;
  sites.set(MODULE_SITE, {
    at: directive !== undefined ? directive - offset : (hashbang ?? 0),
    module: true,
  });
  walk(ast, (node) => {
    if (node.type === 'StaticBlock') {
      const first = node.body.stmts[0];
      if (first) sites.set(node.span.start, { at: first.span.start - offset });
    } else if (node.type === 'ArrowFunctionExpression') {
      sites.set(
        node.span.start,
        node.body.type === 'BlockStatement'
          ? body(node.body)
          : {
              at: node.body.span.start - offset,
              bodyEnd: node.body.span.end - offset,
            },
      );
    } else if (isFunction(node) && node.body) {
      sites.set(node.span.start, body(node.body));
    }
  });
  return sites;
};

type Scope = { start: number; end: number; site: number | null };

export const collectSiteScopes = (
  ast: Module,
): ((position: number) => number | null) => {
  const scopes: Scope[] = [];
  walk(ast, (node) => {
    const own = (site: number | null) =>
      scopes.push({ start: node.span.start, end: node.span.end, site });
    if (
      node.type === 'ClassProperty' ||
      node.type === 'PrivateProperty' ||
      node.type === 'AutoAccessor'
    )
      return own(null);
    if (node.type === 'StaticBlock') return own(node.span.start);
    if (node.type !== 'ArrowFunctionExpression' && !isFunction(node)) return;
    own(node.span.start);
    const params = paramsOf(node).filter(Boolean);
    if (params.length)
      scopes.push({
        start: params[0].span.start,
        end: params[params.length - 1].span.end,
        site: null,
      });
  });
  return (position) => {
    let inner: Scope | undefined;
    for (const scope of scopes) {
      if (position < scope.start || position >= scope.end) continue;
      if (
        !inner ||
        scope.start > inner.start ||
        (scope.start === inner.start && scope.end < inner.end)
      )
        inner = scope;
    }
    return inner ? inner.site : MODULE_SITE;
  };
};

const NAMES = new Set(['key', 'property', 'label', 'imported', 'exported']);

const reservedIdentifier = (node: any, parent: any, field: string) =>
  node.type === 'Identifier' &&
  !(NAMES.has(field) && parent?.type !== 'AssignmentPatternProperty') &&
  !(field === 'name' && parent?.type === 'JSXAttribute') &&
  String(node.value).startsWith(PREFIX);

export const reservedNames = (ast: Module): Set<string> => {
  const names = new Set<string>();
  const visit = (node: any, parent: any, field: string) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const child of node) visit(child, parent, field);
      return;
    }
    if (reservedIdentifier(node, parent, field)) names.add(String(node.value));
    for (const key in node) if (key !== 'span') visit(node[key], node, key);
  };
  visit(ast, null, '');
  return names;
};

export const usesReservedName = (ast: Module): boolean => {
  let found = false;
  const visit = (node: any, parent: any, field: string) => {
    if (found || !node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const child of node) visit(child, parent, field);
      return;
    }
    if (reservedIdentifier(node, parent, field)) {
      found = true;
      return;
    }
    for (const key in node) if (key !== 'span') visit(node[key], node, key);
  };
  visit(ast, null, '');
  return found;
};
