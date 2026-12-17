import { parseValue } from '../../src/parser';
import { matchesInput, matchesValue, toInput } from '../../src/parser/grammar';
import {
  hasContent,
  isHashNode,
  isIdent,
  isSlash,
  separatedBy,
  url,
  isAngleNode,
  isFlexNode,
  isLengthNode,
  isMathNode,
  isStringNode,
  isTimeNode,
  keyword,
  MATH_FUNCTIONS,
} from '../../src/parser/primitives';
import { LINE_STYLES } from '../../src/parser/properties/border';
import { keyOf, VAR_KEY } from '../../src/parser/properties/shared';

test.each([
  ['length', isLengthNode, '0', '1'],
  ['angle', isAngleNode, '90deg', '90px'],
  ['time', isTimeNode, '2ms', '2fr'],
  ['flex', isFlexNode, '1fr', '1s'],
  ['string', isStringNode, '"red"', 'red'],
] as const)('%s distinguishes token types', (_, matches, valid, invalid) => {
  expect(matches(parseValue(valid).nodes[0])).toBe(true);
  expect(matches(parseValue(invalid).nodes[0])).toBe(false);
});

test.each(MATH_FUNCTIONS)('%s is a math function only when called', (name) => {
  expect(isMathNode(parseValue(name).nodes[0])).toBe(false);
  expect(isMathNode(parseValue(name + '(1)').nodes[0])).toBe(true);
});

test.each([
  ['fn([ ])', false],
  ['fn([1])', true],
] as const)('checks nested content in %s', (value, expected) => {
  const node = parseValue(value).nodes[0];
  if (node.kind !== 'function') throw new Error('Expected a function');
  expect(hasContent(node)).toBe(expected);
});

test('line styles allow optional outer whitespace only when requested', () => {
  const source = ' solid ';
  const input = toInput(source, parseValue(source).nodes);
  const style = keyword(...LINE_STYLES);
  expect(matchesInput(style, input)).toBe(false);
  expect(matchesInput(style, input, { edges: true })).toBe(true);
});

test('variable references share a key distinct from literal identifiers', () => {
  expect(keyOf(parseValue('var(--accent)').nodes[0])).toBe(VAR_KEY);
  expect(keyOf(parseValue('accent').nodes[0])).not.toBe(VAR_KEY);
});

test('primitive matchers handle token type, spacing and nested variables', () => {
  const [hash, , ident, , number] = parseValue('#abc red 1').nodes;
  expect(isHashNode(hash)).toBe(true);
  expect(isHashNode(ident)).toBe(false);
  expect(isIdent(ident)).toBe(true);
  expect(isIdent(ident, 'blue')).toBe(false);
  expect(isIdent(number)).toBe(false);
  expect(isSlash(parseValue('/').nodes[0])).toBe(true);
  expect(isSlash(ident)).toBe(false);
  expect(matchesValue(separatedBy(keyword('a', 'b'), 2, 2), 'a b')).toBe(true);
  expect(matchesValue(url, 'url("file.svg")')).toBe(true);
  expect(matchesValue(url, 'url("file.svg" f(var(--path)))')).toBe(false);
});
