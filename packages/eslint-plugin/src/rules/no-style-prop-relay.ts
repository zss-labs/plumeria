/**
 * @fileoverview Disallow passing a received style prop on without applying it
 */

import type { Rule } from 'eslint';
import type { Node, Pattern } from 'estree';
import { resolveExport, resolveImportPath } from '@plumeria/compiler';
import { resolveStyleProp, stylePropSchema } from '../util/style-prop';
import { scanTables } from '../util/scan';
import {
  type Component,
  components,
  isUse,
  keyName,
  realPathOf,
  unwrapDefault,
} from '../util/components';

type Passed = { attribute: Node; roots: Node[] };

export const noStylePropRelay: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow passing a received style prop on without applying it',
    },
    schema: stylePropSchema,
    messages: {
      relay:
        "'{{prop}}' is never applied here. Apply it to {{styleProp}} or css.use() on an element this component renders.",
      receiver:
        "'{{prop}}' is a style received through a prop and cannot be passed on to a component that declares {{styleProp}}. Apply it on an element this component renders.",
    },
  },
  create(context) {
    const styleProp = resolveStyleProp(context);

    function roots(node: Node | null | undefined, into: Node[]): Node[] {
      if (!node) return into;
      switch (node.type) {
        case 'Identifier':
        case 'MemberExpression':
          into.push(node);
          break;
        case 'ArrayExpression':
          node.elements.forEach((element) => roots(element as Node, into));
          break;
        case 'SpreadElement':
          roots(node.argument, into);
          break;
        case 'ConditionalExpression':
          roots(node.consequent, into);
          roots(node.alternate, into);
          break;
        case 'LogicalExpression':
          roots(node.left, into);
          roots(node.right, into);
          break;
        default: {
          const inner = (node as { expression?: Node }).expression;
          if (
            inner &&
            [
              'ChainExpression',
              'TSAsExpression',
              'TSNonNullExpression',
              'TSSatisfiesExpression',
            ].includes(node.type)
          )
            roots(inner, into);
        }
      }
      return into;
    }

    function applied(
      fn: Component['fn'],
      receives: (name: string) => boolean,
    ): { found: Node[]; passed: Passed[] } {
      const found: Node[] = [];
      const passed: Passed[] = [];
      const visit = (node: unknown, owner?: string) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach((item) => visit(item, owner));
          return;
        }
        const current = node as Node & { type: string };
        if (typeof current.type !== 'string') return;
        if (
          current.type === 'JSXAttribute' &&
          (current as any).name?.name === styleProp &&
          (current as any).value?.type === 'JSXExpressionContainer'
        ) {
          const expression = (current as any).value.expression;
          if (owner !== undefined && receives(owner)) {
            passed.push({ attribute: current, roots: roots(expression, []) });
          } else {
            roots(expression, found);
          }
        }
        if (isUse(current) && current.type === 'CallExpression') {
          current.arguments.forEach((argument) =>
            roots(argument as Node, found),
          );
        }
        const next =
          current.type === 'JSXOpeningElement'
            ? (current as any).name?.type === 'JSXIdentifier'
              ? ((current as any).name.name as string)
              : undefined
            : owner;
        for (const key of Object.keys(current)) {
          if (key === 'parent') continue;
          visit((current as any)[key], next);
        }
      };
      visit((fn as { body?: Node }).body);
      return { found, passed };
    }

    return {
      Program(program) {
        const tables = scanTables(context.cwd, styleProp);
        const table = tables.componentPropsTable ?? {};
        const filename = realPathOf(context.filename);
        const imports = new Map<string, { source: string; name: string }>();
        for (const node of (program as Node & { body?: Node[] }).body ?? []) {
          if (node.type !== 'ImportDeclaration') continue;
          for (const specifier of node.specifiers) {
            const name =
              specifier.type === 'ImportDefaultSpecifier'
                ? 'default'
                : specifier.type === 'ImportSpecifier'
                  ? keyName(specifier.imported as Node)
                  : null;
            if (name === null) continue;
            imports.set(specifier.local.name, {
              source: node.source.value as string,
              name,
            });
          }
        }
        const receivers = tables.styleReceiverTable ?? {};
        const known = new Map<string, boolean>();
        const receives = (name: string) => {
          if (known.has(name)) return known.get(name)!;
          const binding = imports.get(name);
          let key: string | null = `${filename}-${name}`;
          if (binding) {
            const actualPath = resolveImportPath(binding.source, filename);
            const site = actualPath
              ? resolveExport(actualPath, binding.name)
              : null;
            key = site ? `${site.filePath}-${site.localName}` : null;
          }
          const result =
            key !== null && (receivers[key]?.includes(styleProp) ?? false);
          known.set(name, result);
          return result;
        };
        for (const { name, fn } of components(program as Node)) {
          const props = table[`${filename}-${name}`];
          if (!props) continue;

          const param = unwrapDefault(fn.params[0]);
          const locals = new Map<string, string>();
          const patterns = new Map<string, Node>();
          const paramName = param?.type === 'Identifier' ? param.name : null;
          if (param?.type === 'ObjectPattern') {
            for (const property of param.properties) {
              if (property.type !== 'Property') continue;
              const prop = keyName(property.key as Node);
              const local = unwrapDefault(property.value as Pattern);
              if (prop === null) continue;
              patterns.set(prop, property);
              if (local?.type === 'Identifier') locals.set(local.name, prop);
            }
          }

          const propOf = (root: Node) =>
            root.type === 'Identifier'
              ? (locals.get(root.name) ?? root.name)
              : root.type === 'MemberExpression' &&
                  root.object.type === 'Identifier' &&
                  root.object.name === paramName &&
                  !root.computed &&
                  root.property.type === 'Identifier'
                ? root.property.name
                : null;

          const done = new Set<string>();
          const { found, passed } = applied(fn, receives);
          for (const root of found) {
            const prop = propOf(root);
            if (prop !== null) done.add(prop);
          }
          for (const { attribute, roots: passedRoots } of passed) {
            const prop = passedRoots
              .map(propOf)
              .find((name) => name !== null && name in props);
            if (!prop) continue;
            done.add(prop);
            context.report({
              node: attribute,
              messageId: 'receiver',
              data: { prop, styleProp },
            });
          }

          for (const prop of Object.keys(props)) {
            if (done.has(prop)) continue;
            context.report({
              node: patterns.get(prop) ?? fn,
              messageId: 'relay',
              data: { prop, styleProp },
            });
          }
        }
      },
    };
  },
};
