import {
  identValue,
  isDelim,
  isFunction,
  isWhitespace,
  splitByComma,
  TokenType,
  type FunctionNode,
  type ValueNode,
} from '.';
import {
  alt,
  comma,
  empty,
  matchesNodes,
  opt,
  seq,
  term,
  unordered,
  ws,
  type Matcher,
} from './grammar';
import {
  fn,
  hasContent,
  isAngleNode,
  isIntegerNode,
  isLengthNode,
  isNumberNode,
  isResolutionNode,
  isTimeNode,
  isTreeCounting,
  isVar,
  keyword,
  length,
  numericValue,
  percentage,
  unitCategory,
  varRef,
} from './primitives';
import { globalValues } from './properties/groups';

interface CalcType {
  dims: Record<string, number>;
  hint: boolean;
}

const NUMBER_TYPE: CalcType = { dims: {}, hint: false };
const ANGLE_TYPE: CalcType = { dims: { angle: 1 }, hint: false };
const ANY_TYPE: CalcType = { dims: {}, hint: false };
const ZERO_TYPE: CalcType = { dims: {}, hint: false };

interface MathContext {
  source: string;
  lengthFunctions: readonly string[];
  size: boolean;
}

let context: MathContext = { source: '', lengthFunctions: [], size: false };

const withContext = <T>(next: MathContext, run: () => T): T => {
  const previous = context;
  context = next;
  try {
    return run();
  } finally {
    context = previous;
  }
};

const RESERVED_ENV_NAMES = new Set([...globalValues, 'default']);

const dashedIdent = term((node) => {
  const name = identValue(node);
  return name !== null && name.startsWith('--') && name.length > 2;
});

const anchorFallback: Matcher = (input, pos) =>
  alt(length, percentage, lengthPercentageMath, varRef, anchor)(input, pos);

export const anchor: Matcher = fn(
  ['anchor'],
  seq(
    unordered(
      [
        dashedIdent,
        alt(
          keyword(
            'inside',
            'outside',
            'top',
            'left',
            'right',
            'bottom',
            'start',
            'end',
            'self-start',
            'self-end',
            'center',
          ),
          percentage,
          varRef,
        ),
      ],
      1,
      ws(),
      [1],
    ),
    opt(seq(comma(), anchorFallback)),
  ),
);

const anchorSizeName = unordered([
  dashedIdent,
  alt(
    keyword('width', 'height', 'block', 'inline', 'self-block', 'self-inline'),
    varRef,
  ),
]);

export const anchorSize: Matcher = fn(
  ['anchor-size'],
  alt(empty, anchorSizeName, seq(opt(anchorSizeName), comma(), anchorFallback)),
);

const LENGTH_FUNCTIONS: Record<string, Matcher> = {
  anchor,
  'anchor-size': anchorSize,
};

const SYNTAX_TYPES: Record<string, CalcType> = {
  length: { dims: { length: 1 }, hint: false },
  percentage: { dims: { percentage: 1 }, hint: false },
  'length-percentage': { dims: { length: 1 }, hint: true },
  angle: { dims: { angle: 1 }, hint: false },
  time: { dims: { time: 1 }, hint: false },
  resolution: { dims: { resolution: 1 }, hint: false },
  number: NUMBER_TYPE,
  integer: NUMBER_TYPE,
};

function attrType(node: FunctionNode): CalcType | null {
  const [head] = splitByComma(node.children);
  const items = head.filter((child) => !isWhitespace(child));
  if (items.length !== 2 || identValue(items[0]) === null) return null;
  const [, typeNode] = items;
  if (isDelim(typeNode, '%')) return SYNTAX_TYPES.percentage;
  if (isFunction(typeNode, 'type')) {
    const name = typeNode.children
      .map((child) => identValue(child))
      .find((value) => value !== null);
    return name ? (SYNTAX_TYPES[name.toLowerCase()] ?? null) : null;
  }
  const word = identValue(typeNode)?.toLowerCase();
  if (!word) return null;
  if (word === 'number') return NUMBER_TYPE;
  const category = unitCategory(word);
  return category ? unitType(category) : null;
}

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
  progress: signature(3, 3, 'same', 'number'),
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

const isForbiddenFallbackToken = (node: ValueNode): boolean =>
  node.kind === 'token' &&
  (node.token[0] === TokenType.Semicolon || isDelim(node, '!'));

function envParts(node: FunctionNode) {
  const [head, ...fallback] = splitByComma(node.children);
  const [first, ...indices] = head.filter((child) => !isWhitespace(child));
  const name = first ? identValue(first) : null;
  const valid =
    name !== null &&
    !RESERVED_ENV_NAMES.has(name.toLowerCase()) &&
    indices.every((index) => isIntegerNode(index) && index.token[4].value >= 0);
  const known = name !== null ? ENV_TYPES.get(name) : undefined;
  return {
    valid,
    fallback,
    known: known && known[1] === indices.length ? known[0] : null,
  };
}

function envType(
  node: FunctionNode,
  varType: CalcType | null,
  standalone = false,
): CalcType | null {
  if (!varType) return null;
  const { valid, fallback, known } = envParts(node);
  if (!valid || fallback.some((part) => part.some(isForbiddenFallbackToken)))
    return null;
  if (known) return known;
  if (fallback.length !== 1) return null;
  if (standalone) {
    const items = fallback[0].filter((child) => !isWhitespace(child));
    if (items.length !== 1) return null;
    if (isNumberNode(items[0]) && numericValue(items[0]) === 0)
      return ZERO_TYPE;
  }
  return expressionType(fallback[0], varType);
}

function expandEnv(arg: ValueNode[], varType: CalcType | null): ValueNode[][] {
  const items = arg.filter((node) => !isWhitespace(node));
  if (!varType || items.length !== 1 || !isFunction(items[0], 'env'))
    return [arg];
  const { valid, fallback, known } = envParts(items[0]);
  return valid && !known && fallback.length > 1 ? fallback : [arg];
}

function operandType(
  node: ValueNode,
  varType: CalcType | null,
): CalcType | null {
  if (node.kind === 'function') {
    if (isVar(node)) return varType;
    if (isFunction(node, 'env')) return envType(node, varType);
    if (isFunction(node, 'attr')) return attrType(node);
    const lengthFunction = context.lengthFunctions.find((name) =>
      isFunction(node, name),
    );
    if (lengthFunction)
      return matchesNodes(LENGTH_FUNCTIONS[lengthFunction], context.source, [
        node,
      ])
        ? LENGTH_TYPE
        : null;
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
      if (context.size && node.token[4].value.toLowerCase() === 'size')
        return LENGTH_TYPE;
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
  if (varType && items.some((item, i) => i % 2 === 1 && isVar(item)))
    return items.every((item, i) =>
      i % 2 === 1
        ? isVar(item) || operatorOf(item) !== null
        : operandType(item, varType) !== null,
    )
      ? varType
      : null;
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
  varType: CalcType | null,
): CalcType | null {
  if (isTreeCounting(node)) return NUMBER_TYPE;
  if (!Object.hasOwn(SIGNATURES, node.name) || !hasContent(node)) return null;
  const sig = SIGNATURES[node.name];
  let args = splitByComma(node.children);
  if (args.some((arg) => arg.every(isWhitespace))) return null;
  args = args.flatMap((arg) => expandEnv(arg, varType));
  if (
    node.name === 'round' &&
    ROUNDING_STRATEGIES.has(singleIdent(args[0]) ?? '')
  )
    args = args.slice(1);
  const variadic = varType !== null && args.some((arg) => arg.some(isVar));
  if ((args.length < sig.min && !variadic) || args.length > sig.max)
    return null;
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
    ? envType(node, varType, true)
    : functionType(node, varType);
  if (!type) return null;
  if (type === ZERO_TYPE) return 'zero';
  return type === ANY_TYPE ? 'any' : categoryOf(type);
}

const INTRINSIC_SIZES = new Set([
  'auto',
  'min-content',
  'max-content',
  'fit-content',
  'stretch',
  'contain',
  'any',
]);

function calcSizeCategory(
  node: FunctionNode,
  varType: CalcType | null,
): string | null {
  const args = splitByComma(node.children);
  if (args.length !== 2) return null;
  const [basis, sum] = args;
  const basisItems = basis.filter((child) => !isWhitespace(child));
  const basisOk =
    INTRINSIC_SIZES.has(singleIdent(basis) ?? '') ||
    (basisItems.length === 1 &&
      (isVar(basisItems[0]) ||
        (isFunction(basisItems[0], 'calc-size') &&
          calcSizeCategory(basisItems[0], varType) !== null))) ||
    ['length', 'percentage', 'length-percentage'].includes(
      categoryOf(expressionType(basis, varType) ?? { dims: {}, hint: true }) ??
        '',
    );
  if (!basisOk) return null;
  const type = withContext({ ...context, size: true }, () =>
    expressionType(sum, varType),
  );
  if (!type) return null;
  if (type === ANY_TYPE) return 'any';
  const category = categoryOf(type);
  return category === 'length' || category === 'length-percentage'
    ? category
    : null;
}

const mathOf = (
  categories: string[],
  lengthFunctions: readonly string[] = [],
): Matcher =>
  term((node, input) => {
    const found = withContext(
      { source: input.source, lengthFunctions, size: false },
      () => mathCategory(node, true),
    );
    return found === 'any' || (found !== null && categories.includes(found));
  });

export const numberMath = mathOf(['number', 'zero']);
export const percentageMath = mathOf(['percentage']);
export const angleMath = mathOf(['angle']);
export const lengthMath = mathOf(['length', 'zero']);
export const timeMath = mathOf(['time']);
export const calcSize: Matcher = term(
  (node) =>
    isFunction(node, 'calc-size') && calcSizeCategory(node, ANY_TYPE) !== null,
);
export const lengthMathWith = (lengthFunctions: readonly string[]): Matcher =>
  mathOf(
    ['length', 'percentage', 'length-percentage', 'zero'],
    lengthFunctions,
  );
export const typedPositiveInteger = alt(
  term((node) => isIntegerNode(node) && node.token[4].value >= 1),
  numberMath,
  varRef,
);
export const lengthPercentageMath = mathOf([
  'length',
  'percentage',
  'length-percentage',
  'zero',
]);
