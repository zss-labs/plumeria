import type { NumberType, TokenNumber } from '@csstools/css-tokenizer';
import {
  identValue,
  isDelim,
  isFunction,
  isWhitespace,
  splitByComma,
  TokenType,
  type BlockNode,
  type FunctionNode,
  type TokenNode,
  type ValueNode,
} from '.';
import { unitData } from './data/units';
import { alt, matchesNodes, rep, term, ws, type Matcher } from './grammar';

const LENGTH_UNITS = new Set(unitData.map((unit) => unit.toLowerCase()));
const ANGLE_UNITS = new Set(['deg', 'rad', 'grad', 'turn']);
const TIME_UNITS = new Set(['s', 'ms']);
const RESOLUTION_UNITS = new Set(['dpi', 'dpcm', 'dppx', 'x']);
export const MATH_FUNCTIONS = [
  'calc',
  'clamp',
  'min',
  'max',
  'round',
  'mod',
  'rem',
  'abs',
  'sign',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'atan2',
  'pow',
  'sqrt',
  'hypot',
  'log',
  'exp',
];

export const unitCategory = (unit: string): string | null => {
  const lower = unit.toLowerCase();
  if (LENGTH_UNITS.has(lower)) return 'length';
  if (ANGLE_UNITS.has(lower)) return 'angle';
  if (TIME_UNITS.has(lower)) return 'time';
  if (RESOLUTION_UNITS.has(lower)) return 'resolution';
  return null;
};

const tokenType = (node: ValueNode): TokenType | null =>
  node.kind === 'token' ? node.token[0] : null;

export const numericValue = (node: ValueNode): number | null =>
  node.kind === 'token' &&
  (node.token[0] === TokenType.Number ||
    node.token[0] === TokenType.Percentage ||
    node.token[0] === TokenType.Dimension)
    ? node.token[4].value
    : null;

const unitOf = (node: ValueNode): string | null =>
  node.kind === 'token' && node.token[0] === TokenType.Dimension
    ? node.token[4].unit.toLowerCase()
    : null;

export const isVar = (node: ValueNode): boolean => isFunction(node, 'var');

export const isNumberNode = (node: ValueNode): boolean =>
  tokenType(node) === TokenType.Number;

type IntegerNode = TokenNode & {
  token: TokenNumber & { 4: { type: NumberType.Integer } };
};

export const isIntegerNode = (node: ValueNode): node is IntegerNode =>
  node.kind === 'token' &&
  node.token[0] === TokenType.Number &&
  node.token[4].type === 'integer';

export const isPercentageNode = (node: ValueNode): boolean =>
  tokenType(node) === TokenType.Percentage;

export const isDimension = (node: ValueNode, units: ReadonlySet<string>) => {
  const unit = unitOf(node);
  return unit !== null && units.has(unit);
};

export const isLengthNode = (node: ValueNode): boolean =>
  isDimension(node, LENGTH_UNITS) ||
  (isNumberNode(node) && numericValue(node) === 0);

export const isAngleNode = (node: ValueNode): boolean =>
  isDimension(node, ANGLE_UNITS);

export const isTimeNode = (node: ValueNode): boolean =>
  isDimension(node, TIME_UNITS);

export const isResolutionNode = (node: ValueNode): boolean =>
  isDimension(node, RESOLUTION_UNITS);

export const isFlexNode = (node: ValueNode): boolean =>
  isDimension(node, new Set(['fr']));

export const isStringNode = (node: ValueNode): boolean =>
  tokenType(node) === TokenType.String;

export const isHashNode = (node: ValueNode): boolean =>
  tokenType(node) === TokenType.Hash;

export const isMathNode = (node: ValueNode): boolean =>
  isFunction(node, ...MATH_FUNCTIONS);

export const isIdent = (node: ValueNode, ...words: string[]): boolean => {
  const value = identValue(node)?.toLowerCase();
  return value !== undefined && (words.length === 0 || words.includes(value));
};

export const keyword = (...words: string[]): Matcher => {
  const set = new Set(words.map((word) => word.toLowerCase()));
  return term((node) => {
    const value = identValue(node)?.toLowerCase();
    return value !== undefined && set.has(value);
  });
};

export const keywordOrVar = (...words: string[]): Matcher =>
  alt(keyword(...words), varRef);

export const varRef: Matcher = term(isVar);
export const number: Matcher = term(isNumberNode);
export const integer: Matcher = term(isIntegerNode);
export const percentage: Matcher = term(isPercentageNode);
export const length: Matcher = term(isLengthNode);
export const angle: Matcher = term(isAngleNode);
export const time: Matcher = term(isTimeNode);
export const resolution: Matcher = term(isResolutionNode);
export const flex: Matcher = term(isFlexNode);
export const string: Matcher = term(isStringNode);
export const isTreeCounting = (node: ValueNode): boolean =>
  isFunction(node, 'sibling-index', 'sibling-count') &&
  node.children.every(isWhitespace);

const isFilledMath = (node: ValueNode): boolean =>
  node.kind !== 'token' &&
  hasContent(node) &&
  node.children.every(
    (child) =>
      child.kind === 'token' ||
      isVar(child) ||
      isTreeCounting(child) ||
      ((!isMathNode(child) || hasContent(child)) && isFilledMath(child)),
  );

export const math: Matcher = term(
  (node) => isMathNode(node) && isFilledMath(node),
);
export const calc: Matcher = term(
  (node) => isFunction(node, 'calc') && isFilledMath(node),
);

export const nonNegative =
  (matcher: Matcher): Matcher =>
  (input, pos) =>
    matcher(input, pos).filter(
      (end) =>
        end !== pos + 1 || (numericValue(input.items[pos].node) ?? 0) >= 0,
    );

export const positiveInteger: Matcher = alt(
  term((node) => isIntegerNode(node) && node.token[4].value >= 1),
  math,
  varRef,
);

export const numberOrVar = alt(number, varRef);
export const integerOrVar = alt(integer, varRef);
export const angleOrVar = alt(angle, varRef);

export const fn = (names: string[], inner?: Matcher): Matcher =>
  term((node, input) => {
    if (!isFunction(node, ...names)) return false;
    return inner
      ? matchesNodes(inner, input.source, node.children, { edges: true })
      : true;
  });

export const hasContent = (node: FunctionNode | BlockNode): boolean =>
  node.children.some((child) => {
    if (child.kind === 'block') return hasContent(child);
    return child.kind === 'function' || child.token[0] !== TokenType.Whitespace;
  });

export const fnWithContent = (...names: string[]): Matcher =>
  term((node) => isFunction(node, ...names) && hasContent(node));

export const containsVar = (nodes: ValueNode[]): boolean =>
  nodes.some(
    (node) =>
      isVar(node) || (node.kind !== 'token' && containsVar(node.children)),
  );

export const hasEmptyItem = (nodes: ValueNode[]): boolean =>
  splitByComma(nodes).some((part) => part.every(isWhitespace));

export const varSpan =
  (item: Matcher, max: number): Matcher =>
  (input, pos) => {
    const ends: number[] = [];
    let fixed = 0;
    let hasVar = false;
    for (let p = pos; p < input.items.length; p++) {
      if (p > pos && !input.items[p].gap) break;
      if (isVar(input.items[p].node)) hasVar = true;
      else if (!item(input, p).includes(p + 1) || ++fixed > max) break;
      if (hasVar) ends.push(p + 1);
    }
    return ends;
  };

export const url: Matcher = term((node) => {
  if (node.kind === 'token') {
    return node.token[0] === TokenType.URL && node.token[4].value.length > 0;
  }
  return (
    isFunction(node, 'url') && hasContent(node) && !containsVar(node.children)
  );
});

export const isSlash = (node: ValueNode): boolean => isDelim(node, '/');

export const separatedBy = (
  matcher: Matcher,
  min: number,
  max: number,
): Matcher => rep(matcher, min, max, ws());
