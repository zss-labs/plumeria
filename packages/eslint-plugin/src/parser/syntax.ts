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
import { alt, matchesNodes, type Matcher } from './grammar';
import {
  angle,
  calc,
  image,
  integer,
  isDimension,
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

const isAsciiCustomIdent = (name: string): boolean => {
  const body = name.startsWith('-') ? name.slice(1) : name;
  const first = body[0]?.toLowerCase();
  if (!first || !((first >= 'a' && first <= 'z') || first === '_'))
    return false;
  return [...body].every((char) => {
    const lower = char.toLowerCase();
    return (
      (lower >= 'a' && lower <= 'z') ||
      (char >= '0' && char <= '9') ||
      char === '_' ||
      char === '-'
    );
  });
};

const syntaxChecks: Record<string, NodeCheck> = {
  '<length>': exactly(length, calc),
  '<number>': exactly(number, calc),
  '<integer>': exactly(integer, calc),
  '<percentage>': exactly(percentage, calc),
  '<length-percentage>': exactly(length, percentage, calc),
  '<angle>': exactly(angle, calc),
  '<time>': exactly(time, calc),
  '<resolution>': exactly(resolution, calc),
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
      isAsciiCustomIdent(name) &&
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
