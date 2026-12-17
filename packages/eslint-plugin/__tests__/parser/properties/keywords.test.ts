import { isValidValue } from '../../../src/parser/validate';

test.each([
  ['position', 'absolute'],
  ['colorInterpolation', 'srgb'],
  ['alignmentBaseline', 'var(--baseline, var(--fallback, baseline))'],
  ['fillRule', 'nonzero'],
  ['fillRule', 'evenodd'],
  ['alignmentBaseline', 'auto'],
  ['alignmentBaseline', 'middle'],
  ['alignmentBaseline', 'mathematical'],
  ['dominantBaseline', 'auto'],
  ['dominantBaseline', 'central'],
  ['containerType', 'size'],
  ['containerType', 'inline-size'],
  ['containerType', 'normal'],
  ['contentVisibility', 'visible'],
  ['contentVisibility', 'hidden'],
  ['contentVisibility', 'auto'],
  ['direction', 'ltr'],
  ['direction', 'rtl'],
  ['forcedColorAdjust', 'auto'],
  ['forcedColorAdjust', 'none'],
  ['textSizeAdjust', 'none'],
  ['textSizeAdjust', 'auto'],
  ['colorInterpolation', 'auto'],
  ['colorInterpolation', 'sRGB'],
  ['colorInterpolation', 'linearRGB'],
  ['colorInterpolationFilters', 'auto'],
  ['colorInterpolationFilters', 'sRGB'],
  ['colorInterpolationFilters', 'linearRGB'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});
