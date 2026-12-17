import {
  groupText,
  isFunction,
  parseValue,
  someNode,
  splitByWhitespace,
  TokenType,
  type ValueNode,
} from '.';

export const BORDER_BUNDLES = [
  'border-block',
  'border-inline',
  'border-top',
  'border-bottom',
  'border-left',
  'border-right',
  'border-block-start',
  'border-block-end',
  'border-inline-start',
  'border-inline-end',
];

const STYLES = new Set([
  'none',
  'hidden',
  'dotted',
  'dashed',
  'solid',
  'double',
  'groove',
  'ridge',
  'inset',
  'outset',
]);

const WIDTH_KEYWORDS = new Set(['thin', 'medium', 'thick']);
const COLOR_FUNCTIONS = new Set([
  'rgb',
  'rgba',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'color',
  'light-dark',
]);
const GLOBAL_KEYWORDS = new Set([
  'inherit',
  'initial',
  'unset',
  'revert',
  'revert-layer',
]);
const INITIAL = { width: 'medium', style: 'none', color: 'currentColor' };

export const EXPRESSION_MARKER = '\u0000';

interface Part {
  text: string;
  nodes: ValueNode[];
}

const toParts = (value: string): Part[] | null => {
  const parsed = parseValue(value);
  if (!parsed.balanced) return null;
  const parts = splitByWhitespace(parsed.nodes).map((nodes) => ({
    text: groupText(value, nodes),
    nodes,
  }));
  return parts.length > 0 && parts.length <= 3 ? parts : null;
};

const single = (part: Part): ValueNode | null =>
  part.nodes.length === 1 ? part.nodes[0] : null;

const identValue = (node: ValueNode | null): string | null =>
  node?.kind === 'token' && node.token[0] === TokenType.Ident
    ? node.token[4].value.toLowerCase()
    : null;

const isLetterIdent = (text: string): boolean => {
  for (const char of text) {
    if (char !== '-' && (char.toLowerCase() < 'a' || char.toLowerCase() > 'z'))
      return false;
  }
  return text.length > 0;
};

const isWidth = (part: Part): boolean => {
  const node = single(part);
  if (!node) return false;
  if (isFunction(node, 'calc')) return true;
  if (node.kind !== 'token') return false;
  const type = node.token[0];
  if (
    type === TokenType.Number ||
    type === TokenType.Percentage ||
    type === TokenType.Dimension
  )
    return true;
  const ident = identValue(node);
  return ident !== null && WIDTH_KEYWORDS.has(ident);
};

const isColor = (part: Part): boolean => {
  const node = single(part);
  if (!node) return false;
  if (node.kind === 'function') return COLOR_FUNCTIONS.has(node.name);
  if (node.kind !== 'token') return false;
  if (node.token[0] === TokenType.Hash) return true;
  return node.token[0] === TokenType.Ident && isLetterIdent(part.text);
};

const isExpression = (part: Part): boolean =>
  part.text.includes(EXPRESSION_MARKER) ||
  someNode(part.nodes, (node) => isFunction(node, 'var'));

/**
 * A shorthand resets whatever it omits to that component's initial value, so an
 * expansion that only writes what the author wrote would change the element.
 * Every component is returned, or nothing is. A var() or template-literal
 * expression standing as one token is assigned to the single component the
 * recognized tokens leave open; with more than one open it could be any of
 * them, so nothing is returned.
 */
export const splitBorderValue = (
  value: string,
): { width: string; style: string; color: string } | null => {
  const tokens = toParts(value);
  if (!tokens) return null;
  if (
    tokens.some((token) => GLOBAL_KEYWORDS.has(identValue(single(token)) ?? ''))
  )
    return null;

  const parts: Partial<Record<'width' | 'style' | 'color', string>> = {};
  let expression: string | null = null;

  for (const token of tokens) {
    if (isExpression(token)) {
      if (expression !== null) return null;
      expression = token.text;
      continue;
    }
    if (!parts.style && STYLES.has(identValue(single(token)) ?? '')) {
      parts.style = token.text;
      continue;
    }
    if (!parts.width && isWidth(token)) {
      parts.width = token.text;
      continue;
    }
    if (!parts.color && isColor(token)) {
      parts.color = token.text;
      continue;
    }
    return null;
  }

  if (expression !== null) {
    const open = (['width', 'style', 'color'] as const).filter(
      (part) => !parts[part],
    );
    if (open.length !== 1) return null;
    parts[open[0]] = expression;
  }

  return {
    width: parts.width ?? INITIAL.width,
    style: parts.style ?? INITIAL.style,
    color: parts.color ?? INITIAL.color,
  };
};
