import { isWhitespace, parseValue, type ParsedValue } from '.';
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
  const folded = new Set(validData[key].map((value) => value.toLowerCase()));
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

export function isValidValue(key: string, value: string): boolean {
  const folded = value.toLowerCase();
  if (getFoldedValues(key).has(folded) || globalValues.includes(folded))
    return true;
  if (containsPlaceholder(value)) return false;
  const parsed = parseValue(value);
  if (!isWellFormed(parsed)) return false;
  if (isStandaloneVar(parsed.nodes)) return true;
  const validator = getValidator(key);
  return validator !== null && validator(parsed);
}
