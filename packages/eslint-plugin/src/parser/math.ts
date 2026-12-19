import {
  identValue,
  isFunction,
  isWhitespace,
  splitByComma,
  TokenType,
  type FunctionNode,
  type ValueNode,
} from '.';
import { alt, term, type Matcher } from './grammar';
import {
  hasContent,
  isAngleNode,
  isIntegerNode,
  isLengthNode,
  isResolutionNode,
  isTimeNode,
  isVar,
  varRef,
} from './primitives';

interface CalcType {
  dims: Record<string, number>;
  hint: boolean;
}

const NUMBER_TYPE: CalcType = { dims: {}, hint: false };
const ANGLE_TYPE: CalcType = { dims: { angle: 1 }, hint: false };
const ANY_TYPE: CalcType = { dims: {}, hint: false };

const unitType = (dim: string): CalcType => ({
  dims: { [dim]: 1 },
  hint: false,
});

const MATH_CONSTANTS = new Set(['pi', 'e', 'infinity', '-infinity', 'nan']);
const ROUNDING_STRATEGIES = new Set(['nearest', 'up', 'down', 'to-zero']);

interface Signature {
  min: number;
  max: number;
  args: 'same' | 'number' | 'numberOrAngle' | 'any';
  result: 'same' | 'number' | 'angle';
}

const signature = (
  min: number,
  max: number,
  args: Signature['args'],
  result: Signature['result'],
): Signature => ({ min, max, args, result });

const SIGNATURES: Record<string, Signature> = {
  calc: signature(1, 1, 'same', 'same'),
  min: signature(1, Infinity, 'same', 'same'),
  max: signature(1, Infinity, 'same', 'same'),
  hypot: signature(1, Infinity, 'same', 'same'),
  clamp: signature(3, 3, 'same', 'same'),
  round: signature(1, 2, 'same', 'same'),
  mod: signature(2, 2, 'same', 'same'),
  rem: signature(2, 2, 'same', 'same'),
  abs: signature(1, 1, 'same', 'same'),
  sign: signature(1, 1, 'any', 'number'),
  sin: signature(1, 1, 'numberOrAngle', 'number'),
  cos: signature(1, 1, 'numberOrAngle', 'number'),
  tan: signature(1, 1, 'numberOrAngle', 'number'),
  asin: signature(1, 1, 'number', 'angle'),
  acos: signature(1, 1, 'number', 'angle'),
  atan: signature(1, 1, 'number', 'angle'),
  atan2: signature(2, 2, 'same', 'angle'),
  pow: signature(2, 2, 'number', 'number'),
  sqrt: signature(1, 1, 'number', 'number'),
  exp: signature(1, 1, 'number', 'number'),
  log: signature(1, 2, 'number', 'number'),
};

function multiply(a: CalcType, b: CalcType, sign: 1 | -1): CalcType {
  if (a === ANY_TYPE || b === ANY_TYPE) return ANY_TYPE;
  if (a.hint || b.hint) {
    a = asLength(a);
    b = asLength(b);
  }
  const dims = { ...a.dims };
  for (const [dim, power] of Object.entries(b.dims)) {
    const next = (dims[dim] ?? 0) + sign * power;
    if (next) dims[dim] = next;
    else delete dims[dim];
  }
  return { dims, hint: a.hint || b.hint };
}

const sameDims = (a: CalcType, b: CalcType): boolean => {
  const keys = Object.keys(a.dims);
  return (
    keys.length === Object.keys(b.dims).length &&
    keys.every((dim) => a.dims[dim] === b.dims[dim])
  );
};

const soleDim = (type: CalcType): string | null => {
  const entries = Object.entries(type.dims);
  return entries.length === 1 && entries[0][1] === 1 ? entries[0][0] : null;
};

const isNumberType = (type: CalcType): boolean =>
  !type.hint && !Object.keys(type.dims).length;

function asLength(type: CalcType): CalcType {
  const { percentage, ...dims } = type.dims;
  if (!percentage) return type;
  const power = (dims.length ?? 0) + percentage;
  if (power) dims.length = power;
  else delete dims.length;
  return { dims, hint: true };
}

function add(a: CalcType, b: CalcType): CalcType | null {
  if (a === ANY_TYPE) return b;
  if (b === ANY_TYPE) return a;
  if (sameDims(a, b)) return { dims: a.dims, hint: a.hint || b.hint };
  const left = asLength(a);
  const right = asLength(b);
  return sameDims(left, right) ? { dims: left.dims, hint: true } : null;
}

function categoryOf(type: CalcType): string | null {
  const entries = Object.entries(type.dims);
  if (!entries.length) return type.hint ? null : 'number';
  const dim = soleDim(type);
  if (dim === null) return null;
  if (!type.hint) return dim;
  return dim === 'length' ? 'length-percentage' : null;
}

const singleIdent = (nodes: ValueNode[]): string | null => {
  const items = nodes.filter((node) => !isWhitespace(node));
  return items.length === 1
    ? (identValue(items[0])?.toLowerCase() ?? null)
    : null;
};

function dimensionType(node: ValueNode): CalcType | null {
  if (isLengthNode(node)) return unitType('length');
  if (isAngleNode(node)) return unitType('angle');
  if (isTimeNode(node)) return unitType('time');
  if (isResolutionNode(node)) return unitType('resolution');
  return null;
}

const SIDES = ['top', 'right', 'bottom', 'left'];
const LENGTH_TYPE = unitType('length');

const ENV_TYPES = new Map<string, [CalcType, number]>([
  ...SIDES.flatMap((side): [string, [CalcType, number]][] => [
    [`safe-area-inset-${side}`, [LENGTH_TYPE, 0]],
    [`safe-area-max-inset-${side}`, [LENGTH_TYPE, 0]],
  ]),
  ...[...SIDES, 'width', 'height'].flatMap(
    (side): [string, [CalcType, number]][] => [
      [`keyboard-inset-${side}`, [LENGTH_TYPE, 0]],
      [`viewport-segment-${side}`, [LENGTH_TYPE, 2]],
    ],
  ),
  ...['x', 'y', 'width', 'height'].map((side): [string, [CalcType, number]] => [
    `titlebar-area-${side}`,
    [LENGTH_TYPE, 0],
  ]),
  ['preferred-text-scale', [NUMBER_TYPE, 0]],
]);

function envType(
  node: FunctionNode,
  varType: CalcType | null,
): CalcType | null {
  if (!varType) return null;
  const [head, ...fallback] = splitByComma(node.children);
  const [first, ...indices] = head.filter((child) => !isWhitespace(child));
  const name = first && identValue(first);
  if (
    !name ||
    !indices.every((index) => isIntegerNode(index) && index.token[4].value >= 0)
  )
    return null;
  const known = ENV_TYPES.get(name);
  if (known && known[1] === indices.length) return known[0];
  return fallback.length === 1 ? expressionType(fallback[0], varType) : null;
}

function operandType(
  node: ValueNode,
  varType: CalcType | null,
): CalcType | null {
  if (node.kind === 'function') {
    if (isVar(node)) return varType;
    if (isFunction(node, 'env')) return envType(node, varType);
    return functionType(node, varType);
  }
  if (node.kind === 'block')
    return node.open === '(' ? expressionType(node.children, varType) : null;
  switch (node.token[0]) {
    case TokenType.Number:
      return NUMBER_TYPE;
    case TokenType.Percentage:
      return unitType('percentage');
    case TokenType.Dimension:
      return dimensionType(node);
    case TokenType.Ident:
      return MATH_CONSTANTS.has(node.token[4].value.toLowerCase())
        ? NUMBER_TYPE
        : null;
    default:
      return null;
  }
}

const operatorOf = (node: ValueNode): string | null =>
  node.kind === 'token' &&
  node.token[0] === TokenType.Delim &&
  '+-*/'.includes(node.token[4].value)
    ? node.token[4].value
    : null;

const spacedAround = (nodes: ValueNode[], node: ValueNode): boolean => {
  const index = nodes.indexOf(node);
  return (
    index > 0 &&
    isWhitespace(nodes[index - 1]) &&
    index + 1 < nodes.length &&
    isWhitespace(nodes[index + 1])
  );
};

function expressionType(
  nodes: ValueNode[],
  varType: CalcType | null,
): CalcType | null {
  const items = nodes.filter((node) => !isWhitespace(node));
  if (items.length % 2 === 0) return null;
  let sum: CalcType | null = null;
  let product = operandType(items[0], varType);
  for (let i = 1; product && i < items.length; i += 2) {
    const operator = operatorOf(items[i]);
    const right = operandType(items[i + 1], varType);
    if (!operator || !right) return null;
    if (
      (operator === '+' || operator === '-') &&
      !spacedAround(nodes, items[i])
    )
      return null;
    if (operator === '*' || operator === '/') {
      product = multiply(product, right, operator === '*' ? 1 : -1);
      continue;
    }
    sum = sum ? add(sum, product) : product;
    if (!sum) return null;
    product = right;
  }
  if (!product) return null;
  return sum ? add(sum, product) : product;
}

const argumentFits = (args: Signature['args'], type: CalcType): boolean => {
  if (type === ANY_TYPE) return true;
  switch (args) {
    case 'number':
      return isNumberType(type);
    case 'numberOrAngle':
      return isNumberType(type) || sameDims(type, ANGLE_TYPE);
    default:
      return true;
  }
};

function functionType(
  node: FunctionNode,
  varType: CalcType | null = null,
): CalcType | null {
  if (!Object.hasOwn(SIGNATURES, node.name) || !hasContent(node)) return null;
  const sig = SIGNATURES[node.name];
  let args = splitByComma(node.children);
  if (args.some((arg) => arg.every(isWhitespace))) return null;
  if (
    node.name === 'round' &&
    ROUNDING_STRATEGIES.has(singleIdent(args[0]) ?? '')
  )
    args = args.slice(1);
  if (args.length < sig.min || args.length > sig.max) return null;
  let folded: CalcType | null = null;
  for (const [index, arg] of args.entries()) {
    if (node.name === 'clamp' && index !== 1 && singleIdent(arg) === 'none')
      continue;
    const type = expressionType(arg, varType);
    if (!type || !argumentFits(sig.args, type)) return null;
    if (sig.args !== 'same') continue;
    folded = folded ? add(folded, type) : type;
    if (!folded) return null;
  }
  if (node.name === 'round' && args.length === 1)
    return isNumberType(folded!) ? NUMBER_TYPE : null;
  if (sig.result === 'angle') return ANGLE_TYPE;
  if (sig.result === 'number') return NUMBER_TYPE;
  return folded;
}

export function mathCategory(
  node: ValueNode,
  allowVar: boolean,
): string | null {
  if (node.kind !== 'function' || isVar(node)) return null;
  const varType = allowVar ? ANY_TYPE : null;
  const type = isFunction(node, 'env')
    ? envType(node, varType)
    : functionType(node, varType);
  if (!type) return null;
  return type === ANY_TYPE ? 'any' : categoryOf(type);
}

const mathOf = (...categories: string[]): Matcher =>
  term((node) => {
    const found = mathCategory(node, true);
    return found === 'any' || (found !== null && categories.includes(found));
  });

export const numberMath = mathOf('number');
export const percentageMath = mathOf('percentage');
export const angleMath = mathOf('angle');
export const lengthMath = mathOf('length');
export const timeMath = mathOf('time');
export const typedPositiveInteger = alt(
  term((node) => isIntegerNode(node) && node.token[4].value >= 1),
  numberMath,
  varRef,
);
export const lengthPercentageMath = mathOf(
  'length',
  'percentage',
  'length-percentage',
);
