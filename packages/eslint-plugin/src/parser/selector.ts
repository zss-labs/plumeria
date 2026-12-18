import { getPseudoElement } from 'zss-engine';
import {
  identValue,
  isDelim,
  isWhitespace,
  nodeText,
  parseValue,
  TokenType,
  type TokenNode,
  type ValueNode,
} from '.';

const LEGACY_PSEUDO_ELEMENTS = new Set([
  'before',
  'after',
  'first-line',
  'first-letter',
]);

const EXCLUSIVE_PAIRS = [
  [':link', ':visited'],
  [':enabled', ':disabled'],
  [':read-only', ':read-write'],
  [':valid', ':invalid'],
  [':in-range', ':out-of-range'],
  [':required', ':optional'],
  [':user-valid', ':user-invalid'],
  [':playing', ':paused'],
  [':dir(ltr)', ':dir(rtl)'],
  [':nth-child(odd)', ':nth-child(even)'],
  [':nth-last-child(odd)', ':nth-last-child(even)'],
  [':nth-of-type(odd)', ':nth-of-type(even)'],
  [':nth-last-of-type(odd)', ':nth-last-of-type(even)'],
].map((pair) => pair.slice().sort().join('\0'));

interface Token {
  text: string;
  isPseudoElement: boolean;
}

const pseudoOf = (
  selector: string,
  nodes: ValueNode[],
  index: number,
): { token: Token; next: number } => {
  const start = nodes[index].start;
  let cursor = index + 1;
  const doubleColon =
    nodes[cursor]?.kind === 'token' &&
    (nodes[cursor] as TokenNode).token[0] === TokenType.Colon;
  if (doubleColon) cursor += 1;

  const target = nodes[cursor];
  let name = '';
  let inner = '';
  let end = nodes[cursor - 1].end;
  if (target?.kind === 'function') {
    const nameEnd = target.token[3];
    name = selector.slice(target.start, nameEnd).toLowerCase();
    inner = selector.slice(
      nameEnd + 1,
      target.closed ? target.end - 1 : target.end,
    );
    end = target.end;
    cursor += 1;
  } else if (identValue(target) !== null) {
    name = nodeText(selector, target).toLowerCase();
    end = target.end;
    cursor += 1;
  }

  const argument = inner ? `(${inner})` : '';
  const token =
    doubleColon || LEGACY_PSEUDO_ELEMENTS.has(name)
      ? { text: `::${name}${argument}`, isPseudoElement: true }
      : { text: selector.slice(start, end), isPseudoElement: false };
  return { token, next: cursor };
};

export function tokenize(selector: string): Token[] {
  const { nodes } = parseValue(selector);
  const tokens: Token[] = [];
  const push = (start: number, end: number) =>
    tokens.push({ text: selector.slice(start, end), isPseudoElement: false });

  let index = 0;
  while (index < nodes.length) {
    const node = nodes[index];

    if (node.kind === 'block') {
      if (node.open === '[') push(node.start, node.end);
      index += 1;
      continue;
    }
    if (node.kind === 'function') {
      index += 1;
      continue;
    }

    const type = node.token[0];
    if (type === TokenType.Colon) {
      const { token, next } = pseudoOf(selector, nodes, index);
      tokens.push(token);
      index = next;
      continue;
    }
    if (isDelim(node, '.')) {
      const name = nodes[index + 1];
      const end = identValue(name) !== null ? name.end : node.end;
      push(node.start, end);
      index += end === node.end ? 1 : 2;
      continue;
    }
    if (
      type === TokenType.Hash ||
      type === TokenType.Ident ||
      type === TokenType.Number ||
      type === TokenType.Dimension
    )
      push(node.start, node.end);
    index += 1;
  }

  return tokens;
}

export function isStateSelector(selector: string): boolean {
  const tokens = tokenize(selector);
  return (
    tokens.length > 0 &&
    tokens.every(
      (token) =>
        token.isPseudoElement ||
        token.text.startsWith(':') ||
        token.text.startsWith('['),
    )
  );
}

const negationOf = (state: string): string | null => {
  if (!state.startsWith(':not(') || !state.endsWith(')')) return null;
  return state.slice(5, -1).trim();
};

const attributeParts = (state: string): ValueNode[] | null => {
  const { nodes } = parseValue(state);
  const block = nodes[0];
  if (nodes.length !== 1 || block.kind !== 'block' || block.open !== '[')
    return null;
  return block.closed
    ? block.children.filter((child) => !isWhitespace(child))
    : null;
};

const exactAttributeOf = (state: string) => {
  const parts = attributeParts(state);
  if (!parts || parts.length < 3 || parts.length > 4) return null;
  const name = identValue(parts[0]);
  if (name === null || !isDelim(parts[1], '=')) return null;
  const valueNode = parts[2];
  const value =
    valueNode.kind === 'token' && valueNode.token[0] === TokenType.String
      ? valueNode.token[4].value
      : identValue(valueNode);
  if (value === null) return null;
  const flag = parts[3] && identValue(parts[3])?.toLowerCase();
  if (parts[3] && flag !== 'i' && flag !== 's') return null;
  return { name, value, sensitive: flag === 's' };
};

const attributeNameOf = (state: string) => {
  const { nodes } = parseValue(state);
  const block = nodes[0];
  if (block?.kind !== 'block' || block.open !== '[') return null;
  return identValue(block.children.find((child) => !isWhitespace(child)));
};

const absentAttribute = (negated: string | null, other: string) => {
  if (negated === null) return false;
  const parts = attributeParts(negated);
  return (
    parts !== null &&
    parts.length === 1 &&
    identValue(parts[0]) !== null &&
    attributeNameOf(negated) === attributeNameOf(other)
  );
};

const differentAttributeValues = (first: string, second: string) => {
  const a = exactAttributeOf(first);
  const b = exactAttributeOf(second);
  if (a === null || b === null || a.name !== b.name) return false;
  return a.sensitive && b.sensitive
    ? a.value !== b.value
    : a.value.toLowerCase() !== b.value.toLowerCase();
};

export function areExclusive(first: string, second: string): boolean {
  const left = new Set(statesOf(first));
  const right = new Set(statesOf(second));

  for (const a of left) {
    for (const b of right) {
      if (a === b) continue;
      if (negationOf(a) === b || negationOf(b) === a) return true;
      if (EXCLUSIVE_PAIRS.includes([a, b].sort().join('\0'))) return true;
      if (differentAttributeValues(a, b)) return true;
      if (
        absentAttribute(negationOf(a), b) ||
        absentAttribute(negationOf(b), a)
      )
        return true;
    }
  }
  return false;
}

export function statesOf(selector: string): string[] {
  return tokenize(selector)
    .filter((token) => !token.isPseudoElement)
    .map((token) => token.text);
}

export function compoundOf(first: string, second: string): string {
  const states = [...new Set([...statesOf(first), ...statesOf(second)])];
  states.sort((a, b) => Number(b.startsWith('[')) - Number(a.startsWith('[')));
  return states.join('') + getPseudoElement(first);
}

export function covers(
  compound: string,
  first: string,
  second: string,
): boolean {
  const declared = new Set(statesOf(compound));
  if (getPseudoElement(compound) !== getPseudoElement(first)) return false;
  return [...statesOf(first), ...statesOf(second)].every((state) =>
    declared.has(state),
  );
}
