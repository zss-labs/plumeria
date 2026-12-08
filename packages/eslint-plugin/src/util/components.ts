import * as fs from 'fs';
import type { Node, Pattern } from 'estree';

export type Component = { name: string; fn: Node & { params: Pattern[] } };
type Wrapped = { fn: Component['fn'] } | { name: string } | 'ambiguous';

export const isFunction = (node: Node | null | undefined) =>
  node?.type === 'FunctionDeclaration' ||
  node?.type === 'FunctionExpression' ||
  node?.type === 'ArrowFunctionExpression';

export const isUse = (node: Node): boolean => {
  if (node.type !== 'CallExpression') return false;
  const callee = node.callee;
  return (
    (callee.type === 'MemberExpression' &&
      !callee.computed &&
      callee.property.type === 'Identifier' &&
      callee.property.name === 'use') ||
    (callee.type === 'Identifier' && callee.name === 'use')
  );
};

const rendersStyle = (node: unknown): boolean => {
  if (!node || typeof node !== 'object') return false;
  if (Array.isArray(node)) return node.some(rendersStyle);
  const current = node as Node & { type: string };
  if (typeof current.type !== 'string') return false;
  if (current.type === 'JSXElement' || current.type === 'JSXFragment')
    return true;
  if (isUse(current)) return true;
  return Object.keys(current).some(
    (key) => key !== 'parent' && rendersStyle((current as any)[key]),
  );
};

const wrappedComponent = (call: Node): Wrapped | undefined => {
  if (call.type !== 'CallExpression') return undefined;
  const functions: Component['fn'][] = [];
  const names: string[] = [];
  for (const argument of call.arguments) {
    if (
      (argument.type === 'ArrowFunctionExpression' ||
        argument.type === 'FunctionExpression') &&
      argument.params.some((param) => param.type !== 'RestElement') &&
      rendersStyle(argument)
    ) {
      functions.push(argument as Component['fn']);
    } else if (argument.type === 'CallExpression') {
      const inner = wrappedComponent(argument);
      if (inner === 'ambiguous') return inner;
      if (inner && 'fn' in inner) functions.push(inner.fn);
      else if (inner) names.push(inner.name);
    } else if (
      argument.type === 'Identifier' &&
      /^\p{Lu}/u.test(argument.name)
    ) {
      names.push(argument.name);
    }
  }
  if (functions.length === 1) return { fn: functions[0] };
  if (functions.length === 0 && names.length === 1) return { name: names[0] };
  if (functions.length === 0 && names.length === 0) return undefined;
  return 'ambiguous';
};

const componentFunctionOf = (
  node: Node | null | undefined,
): Component['fn'] | undefined => {
  if (!node) return undefined;
  if (isFunction(node)) return node as Component['fn'];
  const found = wrappedComponent(node);
  return found && found !== 'ambiguous' && 'fn' in found ? found.fn : undefined;
};

export const realPathOf = (filename: string) => {
  try {
    return fs.realpathSync.native(filename);
  } catch {
    return filename;
  }
};

export const unwrapDefault = (pattern: Pattern | undefined) =>
  pattern?.type === 'AssignmentPattern' ? pattern.left : pattern;

export const keyName = (key: Node) =>
  key.type === 'Identifier'
    ? key.name
    : key.type === 'Literal' && typeof key.value === 'string'
      ? key.value
      : null;

export function components(program: Node): Component[] {
  if (program.type !== 'Program') return [];
  const found: Component[] = [];
  for (const node of program.body) {
    const statement =
      node.type === 'ExportNamedDeclaration' ||
      node.type === 'ExportDefaultDeclaration'
        ? (node.declaration as Node | null)
        : node;
    if (!statement) continue;
    if (isFunction(statement)) {
      const id = (statement as { id?: { name: string } | null }).id;
      found.push({
        name: id?.name ?? 'default',
        fn: statement as Component['fn'],
      });
    } else if (statement.type === 'CallExpression') {
      const fn = componentFunctionOf(statement);
      if (fn) found.push({ name: 'default', fn });
    } else if (statement.type === 'VariableDeclaration') {
      for (const declarator of statement.declarations) {
        if (declarator.id.type !== 'Identifier') continue;
        const fn = componentFunctionOf(declarator.init as Node);
        if (fn) found.push({ name: declarator.id.name, fn });
      }
    }
  }
  return found;
}
