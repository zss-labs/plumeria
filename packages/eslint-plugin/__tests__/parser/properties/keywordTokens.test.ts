import { parseValue } from '../../../src/parser';
import { keywordTokenValidators } from '../../../src/parser/properties/keywordTokens';
import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([
  ['whiteSpaceTrim', 'var(--a) var(--A)'],
  ['imageResolution', 'var(--a) var(--A)'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test('rejects empty input', () => {
  expect(keywordTokenValidators.positionArea()(parseValue(''))).toBe(false);
});

test.each([['positionArea', 'x-self-start y-end']])(
  'accepts %s with %s',
  (key, value) => {
    expect(matchesValidator(key, value)).toBe(true);
  },
);

test.each([
  ['positionArea', 'start end'],
  ['textBox', 'cap alphabetic'],
  ['positionArea', 'block-start span-inline-end'],
  ['textDecorationSkip', 'auto'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test('rejects auto beside another keyword of textDecorationSkip', () => {
  expect(isValidValue('textDecorationSkip', 'auto objects')).toBe(false);
});

test.each([
  ['positionVisibility', 'anchor-valid'],
  ['positionVisibility', 'no-overflow anchor-visible anchor-valid'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['positionVisibility', 'always anchor-visible'],
  ['positionVisibility', 'anchor-visible anchor-visible'],
  ['positionVisibility', 'anchor-visible anchors-visible'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['textFit', 'grow consistent 150%'],
  ['textFit', 'shrink 50%'],
  ['imageResolution', 'snap from-image 3dpi'],
  ['imageResolution', 'from-image 3dpi snap'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['textFit', 'consistent 100%'],
  ['textFit', 'grow 150% consistent'],
  ['imageResolution', 'from-image snap 4dppx'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
