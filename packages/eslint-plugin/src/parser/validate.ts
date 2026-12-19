import {
  identValue,
  isWhitespace,
  parseValue,
  type ParsedValue,
  type ValueNode,
} from '.';
import { validData } from '../util/validData';
import { getValidator } from './properties';
import { globalValues } from './properties/groups';
import {
  areVarsValid,
  containsPlaceholder,
  isStandaloneVar,
} from './variables';

const foldedValueCache = new Map<string, Set<string>>();

export function getFoldedValues(key: string): Set<string> {
  const cached = foldedValueCache.get(key);
  if (cached) return cached;
  const values = Object.hasOwn(validData, key) ? validData[key] : [];
  const folded = new Set(values.map((value) => value.toLowerCase()));
  foldedValueCache.set(key, folded);
  return folded;
}

export const hasValidator = (key: string): boolean =>
  getValidator(key) !== null;

const isWellFormed = (parsed: ParsedValue): boolean =>
  parsed.balanced &&
  parsed.nodes.some((node) => !isWhitespace(node)) &&
  areVarsValid(parsed.nodes);

export function matchesValidator(key: string, value: string): boolean {
  const validator = getValidator(key);
  if (validator === null) return false;
  const parsed = parseValue(value);
  return isWellFormed(parsed) && validator(parsed);
}

const isKnownValue = (key: string, value: string): boolean => {
  const folded = value.toLowerCase();
  return getFoldedValues(key).has(folded) || globalValues.includes(folded);
};

const isKnownWords = (key: string, nodes: ValueNode[]): boolean => {
  const words: string[] = [];
  for (const node of nodes) {
    if (isWhitespace(node)) continue;
    const word = identValue(node);
    if (word === null) return false;
    words.push(word.toLowerCase());
  }
  return (
    words.length > 0 &&
    (getFoldedValues(key).has(words.join(' ')) ||
      (words.length === 1 && globalValues.includes(words[0])))
  );
};

export function isValidValue(key: string, value: string): boolean {
  if (isKnownValue(key, value)) return true;
  if (containsPlaceholder(value)) return false;
  let parsed = parseValue(value);
  const { nodes } = parsed;
  if (
    nodes.length &&
    (isWhitespace(nodes[0]) || isWhitespace(nodes[nodes.length - 1]))
  ) {
    const first = nodes.findIndex((node) => !isWhitespace(node));
    if (first === -1) return false;
    const last = nodes.findLastIndex((node) => !isWhitespace(node));
    const trimmed = value.slice(nodes[first].start, nodes[last].end);
    if (isKnownValue(key, trimmed)) return true;
    parsed = parseValue(trimmed);
  }
  if (!isWellFormed(parsed)) return false;
  if (isKnownWords(key, parsed.nodes)) return true;
  if (isStandaloneVar(parsed.nodes)) return true;
  const validator = getValidator(key);
  return validator !== null && validator(parsed);
}
