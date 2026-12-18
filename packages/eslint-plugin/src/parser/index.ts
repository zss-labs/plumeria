import { TokenType, type CSSToken } from '@csstools/css-tokenizer';
import { tokenizeValue } from './tokenize';

export interface TokenNode {
  kind: 'token';
  token: CSSToken;
  start: number;
  end: number;
}

export interface FunctionNode {
  kind: 'function';
  name: string;
  token: CSSToken;
  children: ValueNode[];
  start: number;
  end: number;
  closed: boolean;
}

export interface BlockNode {
  kind: 'block';
  open: '(' | '[' | '{';
  children: ValueNode[];
  start: number;
  end: number;
  closed: boolean;
}

export type ValueNode = TokenNode | FunctionNode | BlockNode;

export interface ParsedValue {
  source: string;
  nodes: ValueNode[];
  balanced: boolean;
}

const CLOSERS: Partial<Record<TokenType, '(' | '[' | '{'>> = {
  [TokenType.CloseParen]: '(',
  [TokenType.CloseSquare]: '[',
  [TokenType.CloseCurly]: '{',
};

const OPENERS: Partial<Record<TokenType, '(' | '[' | '{'>> = {
  [TokenType.OpenParen]: '(',
  [TokenType.OpenSquare]: '[',
  [TokenType.OpenCurly]: '{',
};

export function parseValue(source: string): ParsedValue {
  const root: ValueNode[] = [];
  const stack: { node: FunctionNode | BlockNode; opener: '(' | '[' | '{' }[] =
    [];
  let balanced = true;
  const current = () =>
    stack.length ? stack[stack.length - 1].node.children : root;

  for (const token of tokenizeValue(source)) {
    const type = token[0];
    if (type === TokenType.EOF) break;
    const start = token[2];
    const end = token[3] + 1;

    if (type === TokenType.Whitespace || type === TokenType.Comment) {
      const nodes = current();
      const last = nodes[nodes.length - 1];
      if (last && isWhitespace(last)) {
        last.end = end;
        continue;
      }
      nodes.push({
        kind: 'token',
        token: [
          TokenType.Whitespace,
          source.slice(start, end),
          start,
          end - 1,
          undefined,
        ],
        start,
        end,
      });
      continue;
    }

    if (type === TokenType.Function) {
      const node: FunctionNode = {
        kind: 'function',
        name: token[4].value.toLowerCase(),
        token,
        children: [],
        start,
        end,
        closed: false,
      };
      current().push(node);
      stack.push({ node, opener: '(' });
      continue;
    }

    const opener = OPENERS[type];
    if (opener) {
      const node: BlockNode = {
        kind: 'block',
        open: opener,
        children: [],
        start,
        end,
        closed: false,
      };
      current().push(node);
      stack.push({ node, opener });
      continue;
    }

    const closer = CLOSERS[type];
    if (closer) {
      const top = stack[stack.length - 1];
      if (!top || top.opener !== closer) {
        balanced = false;
        current().push({ kind: 'token', token, start, end });
        continue;
      }
      stack.pop();
      top.node.end = end;
      top.node.closed = true;
      continue;
    }

    if (type === TokenType.BadString || type === TokenType.BadURL) {
      balanced = false;
    }
    current().push({ kind: 'token', token, start, end });
  }

  if (stack.length) {
    balanced = false;
    for (const { node } of stack) node.end = source.length;
  }

  return { source, nodes: root, balanced };
}

export const nodeText = (source: string, node: ValueNode): string =>
  source.slice(node.start, node.end);

export const isWhitespace = (node: ValueNode): boolean =>
  node.kind === 'token' && node.token[0] === TokenType.Whitespace;

export const isComma = (node: ValueNode): boolean =>
  node.kind === 'token' && node.token[0] === TokenType.Comma;

export const isDelim = (node: ValueNode, value: string): boolean =>
  node.kind === 'token' &&
  node.token[0] === TokenType.Delim &&
  node.token[4].value === value;

export const isFunction = (
  node: ValueNode,
  ...names: string[]
): node is FunctionNode =>
  node.kind === 'function' && (names.length === 0 || names.includes(node.name));

export function splitByWhitespace(nodes: ValueNode[]): ValueNode[][] {
  const groups: ValueNode[][] = [];
  let group: ValueNode[] = [];
  for (const node of nodes) {
    if (isWhitespace(node)) {
      if (group.length) groups.push(group);
      group = [];
      continue;
    }
    group.push(node);
  }
  if (group.length) groups.push(group);
  return groups;
}

export function splitByComma(nodes: ValueNode[]): ValueNode[][] {
  const groups: ValueNode[][] = [[]];
  for (const node of nodes) {
    if (isComma(node)) groups.push([]);
    else groups[groups.length - 1].push(node);
  }
  return groups;
}

export function someNode(
  nodes: ValueNode[],
  predicate: (node: ValueNode) => boolean,
): boolean {
  for (const node of nodes) {
    if (predicate(node)) return true;
    if (node.kind !== 'token' && someNode(node.children, predicate))
      return true;
  }
  return false;
}

export const identValue = (node: ValueNode | undefined): string | null =>
  node?.kind === 'token' && node.token[0] === TokenType.Ident
    ? node.token[4].value
    : null;

export function toWords(source: string): ValueNode[] | null {
  const parsed = parseValue(source);
  if (!parsed.balanced || parsed.nodes.length === 0) return null;
  const words: ValueNode[] = [];
  let expectWord = true;
  for (const node of parsed.nodes) {
    const whitespace = isWhitespace(node);
    if (expectWord === whitespace) return null;
    if (!whitespace) words.push(node);
    expectWord = whitespace;
  }
  return expectWord ? null : words;
}

export function atRuleName(
  source: string,
  nodes: ValueNode[] = parseValue(source).nodes,
): string | null {
  const head = nodes[0];
  return head?.kind === 'token' && head.token[0] === TokenType.AtKeyword
    ? nodeText(source, head)
    : null;
}

export const groupText = (source: string, group: ValueNode[]): string =>
  source.slice(group[0].start, group[group.length - 1].end);

export { TokenType };
export type { CSSToken };
