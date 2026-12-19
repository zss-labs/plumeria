import {
  isComma,
  isFunction,
  isWhitespace,
  TokenType,
  type ValueNode,
} from '.';

const PLACEHOLDER = '\u0001';

const isCustomPropertyName = (node: ValueNode | undefined): boolean =>
  node?.kind === 'token' &&
  node.token[0] === TokenType.Ident &&
  node.token[4].value.startsWith('--') &&
  node.token[4].value.length > 2;

export function isValidVar(node: ValueNode): boolean {
  if (!isFunction(node, 'var') || !node.closed) return false;
  const children = node.children;
  let index = 0;
  while (index < children.length && isWhitespace(children[index])) index++;
  if (!isCustomPropertyName(children[index])) return false;
  index++;
  while (index < children.length && isWhitespace(children[index])) index++;
  if (index === children.length) return true;
  if (!isComma(children[index])) return false;
  const fallback = children.slice(index + 1);
  return !fallback.some(isForbiddenFallbackToken) && areVarsValid(fallback);
}

const isForbiddenFallbackToken = (node: ValueNode): boolean =>
  node.kind === 'token' &&
  (node.token[0] === TokenType.Semicolon ||
    (node.token[0] === TokenType.Delim && node.token[4].value === '!'));

export function areVarsValid(nodes: ValueNode[]): boolean {
  return nodes.every((node) => {
    if (isFunction(node, 'var')) return isValidVar(node);
    return node.kind === 'token' || areVarsValid(node.children);
  });
}

export const containsPlaceholder = (value: string): boolean =>
  value.includes(PLACEHOLDER);

export const isStandaloneVar = (nodes: ValueNode[]): boolean =>
  nodes.length === 1 && isFunction(nodes[0], 'var');
