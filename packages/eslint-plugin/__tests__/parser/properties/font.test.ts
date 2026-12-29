import { parseValue } from '../../../src/parser';
import { fontValidators } from '../../../src/parser/properties/font';
import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test('rejects leading whitespace', () => {
  expect(fontValidators.fontVariantNumeric()(parseValue(' ordinal'))).toBe(
    false,
  );
});

test.each([
  ['hyphenateCharacter', '"-"'],
  ['fontFeatureSettings', '"cv01", "ss20", "kern"'],
  ['fontFeatureSettings', '"XABC" 1, "ss21", "cv00"'],
  ['fontVariantEastAsian', 'var(--variant) ruby'],
  ['fontVariantAlternates', 'stylistic(foo) historical-forms styleset(bar)'],
])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([
  ['fontFeatureSettings', '"cv1"'],
  ['fontFeatureSettings', '"abcde"'],
  ['fontFeatureSettings', '"liga" -1'],
  ['fontVariantNumeric', 'ordinal ordinal'],
  ['fontVariantNumeric', 'ordinal, slashed-zero'],
  ['fontVariantEastAsian', 'ruby jis78 full-width proportional-width'],
  ['fontPalette', 'palette-mix(in srgb, 2, normal)'],
  ['fontSynthesis', 'style oblique-only'],
  ['fontSynthesis', 'none oblique-only'],
  ['fontSynthesis', 'weight weight'],
])('rejects %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(false);
});

test.each([
  ['fontVariationSettings', '"wght" 400, "GRAD" 50'],
  ['fontVariantLigatures', 'contextual common-ligatures'],
  ['fontVariantAlternates', 'stylistic(var(--style))'],
  ['fontSynthesis', 'var(--weight) var(--style)'],
  ['fontVariantNumeric', 'var(--figures) var(--spacing)'],
  ['fontFeatureSettings', '"liga" on'],
  ['fontVariant', 'small-caps'],
  ['fontLanguageOverride', 'normal'],
  ['fontVariationSettings', '"wght" 700'],
  ['fontVariantNumeric', 'lining-nums'],
  ['fontVariantLigatures', 'common-ligatures'],
  ['fontVariantEastAsian', 'jis78'],
  ['fontVariantAlternates', 'historical-forms'],
  ['fontSynthesis', 'weight'],
  ['fontSynthesis', 'weight oblique-only'],
  ['fontStyle', 'oblique 10deg'],
  ['fontPalette', 'light'],
  ['fontSizeAdjust', '0.5'],
  ['fontSizeAdjust', 'ex-height 0.5'],
  ['fontVariantEastAsian', 'jis78 full-width ruby'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});
