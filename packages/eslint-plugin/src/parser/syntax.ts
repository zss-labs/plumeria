import {
  identValue,
  isWhitespace,
  parseValue,
  someNode,
  splitByComma,
  splitByWhitespace,
  type ValueNode,
} from '.';
import { isColorNode } from './color';
import { alt, matchesNodes, term, type Matcher } from './grammar';
import { image } from './image';
import { mathCategory } from './math';
import {
  angle,
  integer,
  isDimension,
  isTreeCounting,
  isVar,
  length,
  nonNegative,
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

const typedMath = (...accepted: string[]): Matcher =>
  term((node) => {
    const category = mathCategory(node, false);
    if (!category) return false;
    return category === 'length-percentage'
      ? accepted.includes('length') && accepted.includes('percentage')
      : accepted.includes(category);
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
  '<resolution>': exactly(nonNegative(resolution), typedMath('resolution')),
  '<color>': (source, nodes) => {
    const items = nodes.filter((node) => !isWhitespace(node));
    return (
      items.length === 1 && nodes.length === 1 && isColorNode(items[0], source)
    );
  },
  '<image>': exactly(image),
  '<url>': exactly(url),
  '<string>': exactly(string),
  '<custom-ident>': (_, nodes) => {
    const name = nodes.length === 1 ? identValue(nodes[0]) : null;
    return (
      name !== null &&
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
  const check: NodeCheck | undefined = name.startsWith('<')
    ? syntaxChecks[name]
    : (text, items) =>
        text.slice(items[0]?.start ?? 0, items.at(-1)?.end ?? 0) === name;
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
    (node) =>
      isVar(node) ||
      isTreeCounting(node) ||
      isDimension(node, CONTEXT_DEPENDENT_UNITS),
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
