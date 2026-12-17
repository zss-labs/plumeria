import { identValue, type ParsedValue, type ValueNode } from '..';
import {
  matchesNodes,
  toInput,
  type Input,
  type Matcher,
  type MatchOptions,
} from '../grammar';
import { isVar } from '../primitives';

export type Validator = (value: ParsedValue) => boolean;

export const grammar =
  (matcher: Matcher, options?: MatchOptions): Validator =>
  (value) =>
    matchesNodes(matcher, value.source, value.nodes, options);

export interface Words {
  input: Input;
  nodes: ValueNode[];
  keys: (string | null)[];
}

export function wordsOf(value: ParsedValue, edges: true): Words;
export function wordsOf(value: ParsedValue, edges?: boolean): Words | null;
export function wordsOf(value: ParsedValue, edges = false): Words | null {
  const input = toInput(value.source, value.nodes);
  if (!edges && (input.leading || input.trailing)) return null;
  const nodes = input.items.map((item) => item.node);
  return {
    input,
    nodes,
    keys: nodes.map((node) => identValue(node)?.toLowerCase() ?? null),
  };
}

export const VAR_KEY = '$var';

export const keyOf = (node: ValueNode): string | null =>
  isVar(node) ? VAR_KEY : (identValue(node)?.toLowerCase() ?? null);
