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

type MathType = 'length' | 'percentage' | 'angle' | 'time' | 'resolution';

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

const categoryOf = (types: Set<MathType>): string => {
  const units = [...types].filter((type) => type !== 'percentage').sort();
  if (units.length) return units.join();
  return types.size ? 'percentage' : 'number';
};

const compatible = (a: string, b: string): boolean =>
  a === b ||
  (a === 'percentage' && b !== 'number') ||
  (b === 'percentage' && a !== 'number');

const singleIdent = (nodes: ValueNode[]): string | null => {
  const items = nodes.filter((node) => !isWhitespace(node));
  return items.length === 1
    ? (identValue(items[0])?.toLowerCase() ?? null)
    : null;
};

const argumentFits = (args: Signature['args'], category: string): boolean => {
  switch (args) {
    case 'number':
      return category === 'number';
    case 'numberOrAngle':
      return category === 'number' || category === 'angle';
    default:
      return true;
  }
};

function functionTypes(node: FunctionNode, types: Set<MathType>): boolean {
  if (!Object.hasOwn(SIGNATURES, node.name) || !hasContent(node)) return false;
  const sig = SIGNATURES[node.name];
  let args = splitByComma(node.children);
  if (args.some((arg) => arg.every(isWhitespace))) return false;
  if (
    node.name === 'round' &&
    ROUNDING_STRATEGIES.has(singleIdent(args[0]) ?? '')
  )
    args = args.slice(1);
  if (args.length < sig.min || args.length > sig.max) return false;
  const result = new Set<MathType>();
  let category: string | null = null;
  for (const [index, arg] of args.entries()) {
    if (node.name === 'clamp' && index !== 1 && singleIdent(arg) === 'none')
      continue;
    const argTypes = new Set<MathType>();
    if (!collectMathTypes(arg, argTypes)) return false;
    const current = categoryOf(argTypes);
    if (!argumentFits(sig.args, current)) return false;
    if (sig.args === 'same') {
      if (category !== null && !compatible(category, current)) return false;
      if (category === null || category === 'percentage') category = current;
    }
    argTypes.forEach((type) => result.add(type));
  }
  if (
    node.name === 'round' &&
    args.length === 1 &&
    categoryOf(result) !== 'number'
  )
    return false;
  if (sig.result === 'angle') types.add('angle');
  if (sig.result === 'same') result.forEach((type) => types.add(type));
  return true;
}

function collectMathTypes(nodes: ValueNode[], types: Set<MathType>): boolean {
  for (const node of nodes) {
    if (node.kind === 'function') {
      if (!functionTypes(node, types)) return false;
      continue;
    }
    if (node.kind === 'block') {
      if (!collectMathTypes(node.children, types)) return false;
      continue;
    }
    switch (node.token[0]) {
      case TokenType.Whitespace:
      case TokenType.Comma:
      case TokenType.Delim:
      case TokenType.Number:
        continue;
      case TokenType.Percentage:
        types.add('percentage');
        continue;
      case TokenType.Ident: {
        const name = node.token[4].value.toLowerCase();
        if (MATH_CONSTANTS.has(name)) continue;
        return false;
      }
      case TokenType.Dimension: {
        const type = isLengthNode(node)
          ? 'length'
          : isAngleNode(node)
            ? 'angle'
            : isTimeNode(node)
              ? 'time'
              : isResolutionNode(node)
                ? 'resolution'
                : null;
        if (type === null) return false;
        types.add(type);
        continue;
      }
      default:
        return false;
    }
  }
  return true;
}

const typedMath = (...accepted: (MathType | 'number')[]): Matcher =>
  term((node) => {
    if (node.kind !== 'function') return false;
    const types = new Set<MathType>();
    if (!functionTypes(node, types)) return false;
    return types.size === 0
      ? accepted.includes('number')
      : [...types].every((type) => accepted.includes(type));
  });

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
