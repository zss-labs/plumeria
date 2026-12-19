import {
  identValue,
  isWhitespace,
  parseValue,
  someNode,
  splitByComma,
  splitByWhitespace,
  TokenType,
  type FunctionNode,
  type ValueNode,
} from '.';
import { isColorNode } from './color';
import { alt, matchesNodes, term, type Matcher } from './grammar';
import {
  angle,
  hasContent,
  image,
  integer,
  isAngleNode,
  isDimension,
  isLengthNode,
  isResolutionNode,
  isTimeNode,
  isVar,
  length,
  number,
  percentage,
  resolution,
  string,
  time,
  url,
} from './primitives';
import { globalValues } from './properties/groups';
import { transformFunction, transformList } from './properties/transform';

const CONTEXT_DEPENDENT_UNITS = new Set([
  'cap',
  'ch',
  'em',
  'ex',
  'ic',
  'lh',
  'rcap',
  'rch',
  'rem',
  'rex',
  'ric',
  'rlh',
  'cqw',
  'cqh',
  'cqi',
  'cqb',
  'cqmin',
  'cqmax',
]);

type NodeCheck = (source: string, nodes: ValueNode[]) => boolean;

const exactly =
  (...matchers: Matcher[]): NodeCheck =>
  (source, nodes) =>
    matchesNodes(alt(...matchers), source, nodes);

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

function operandType(
  node: ValueNode,
  varType: CalcType | null,
): CalcType | null {
  if (node.kind === 'function')
    return isVar(node) ? varType : functionType(node, varType);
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

const typedMath = (...accepted: string[]): Matcher =>
  term((node) => {
    if (node.kind !== 'function') return false;
    const type = functionType(node);
    const category = type && categoryOf(type);
    if (!category) return false;
    return category === 'length-percentage'
      ? accepted.includes('length') && accepted.includes('percentage')
      : accepted.includes(category);
  });

const mathOf = (category: string): Matcher =>
  term((node) => {
    if (node.kind !== 'function' || isVar(node)) return false;
    const type = functionType(node, ANY_TYPE);
    return !!type && (type === ANY_TYPE || categoryOf(type) === category);
  });

export const numberMath = mathOf('number');
export const percentageMath = mathOf('percentage');

const syntaxChecks: Record<string, NodeCheck> = {
  '<length>': exactly(length, typedMath('length')),
  '<number>': exactly(number, typedMath('number')),
  '<integer>': exactly(integer, typedMath('number')),
  '<percentage>': exactly(percentage, typedMath('percentage')),
  '<length-percentage>': exactly(
    length,
    percentage,
    typedMath('length', 'percentage'),
  ),
  '<angle>': exactly(angle, typedMath('angle')),
  '<time>': exactly(time, typedMath('time')),
  '<resolution>': exactly(resolution, typedMath('resolution')),
  '<color>': (source, nodes) => {
    const items = nodes.filter((node) => !isWhitespace(node));
    return (
      items.length === 1 && nodes.length === 1 && isColorNode(items[0], source)
    );
  },
  '<image>': exactly(image),
  '<url>': exactly(url),
  '<string>': exactly(string),
  '<custom-ident>': (source, nodes) => {
    const name = nodes.length === 1 ? identValue(nodes[0]) : null;
    return (
      name !== null &&
      source.slice(nodes[0].start, nodes[0].end) === name &&
      !globalValues.includes(name.toLowerCase()) &&
      name.toLowerCase() !== 'default'
    );
  },
  '<transform-function>': exactly(transformFunction),
  '<transform-list>': exactly(transformList),
};

const trimNodes = (nodes: ValueNode[]): ValueNode[] => {
  let start = 0;
  let end = nodes.length;
  while (start < end && isWhitespace(nodes[start])) start++;
  while (end > start && isWhitespace(nodes[end - 1])) end--;
  return nodes.slice(start, end);
};

function matchesComponent(
  component: string,
  source: string,
  nodes: ValueNode[],
): boolean | null {
  const last = component[component.length - 1];
  const multiplier = last === '+' || last === '#' ? last : '';
  const name = multiplier ? component.slice(0, -1) : component;
  if (!name.startsWith('<')) {
    if (multiplier) return null;
    return source.slice(nodes[0]?.start ?? 0, nodes.at(-1)?.end ?? 0) === name;
  }
  const check = syntaxChecks[name];
  if (!check) return null;
  if (!multiplier) return check(source, nodes);
  const items =
    multiplier === '+'
      ? splitByWhitespace(nodes)
      : splitByComma(nodes).map(trimNodes);
  return (
    items.length > 0 &&
    items.every((item) => item.length > 0 && check(source, item))
  );
}

const isContextDependent = (nodes: ValueNode[]): boolean =>
  someNode(
    nodes,
    (node) => isVar(node) || isDimension(node, CONTEXT_DEPENDENT_UNITS),
  );

export function checkInitialValue(
  syntax: string,
  value: string,
): 'varTypeDependent' | 'varTypeMismatch' | null {
  const trimmedSyntax = syntax.trim();
  if (trimmedSyntax === '*') return null;
  const parsed = parseValue(value);
  if (isContextDependent(parsed.nodes)) return 'varTypeDependent';
  const nodes = trimNodes(parsed.nodes);
  let unknown = false;
  for (const component of trimmedSyntax.split('|')) {
    const result = parsed.balanced
      ? matchesComponent(component.trim(), value, nodes)
      : false;
    if (result) return null;
    if (result === null) unknown = true;
  }
  return unknown ? null : 'varTypeMismatch';
}
