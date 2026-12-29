import { isValidValue } from '../../../src/parser/validate';

test.each([
  ['hangingPunctuation', 'last first'],
  ['textEmphasis', 'red'],
  ['textDecoration', 'spelling-error var(--c)'],
  ['textEmphasis', 'filled'],
  ['textEmphasis', 'filled red'],
  ['textEmphasis', 'dot'],
  ['textEmphasisStyle', 'dot'],
  ['textEmphasisStyle', 'filled circle'],
  ['textEmphasisStyle', '"x"'],
  ['textEmphasisPosition', 'over'],
  ['textEmphasisPosition', 'over right'],
  ['textEmphasisPosition', 'under left'],
  ['hangingPunctuation', 'first'],
  ['hangingPunctuation', 'first force-end'],
  ['textShadow', '2px 2px 4px black'],
  ['textShadow', 'red 2px 2px 4px'],
  ['textIndent', '2em'],
  ['textIndent', '2em hanging'],
  ['textIndent', '2em '],
  ['textDecorationLine', 'underline'],
  ['textDecorationLine', 'underline overline'],
  ['textDecorationLine', 'var(--decoration)'],
  ['textDecorationLine', 'underline var(--decoration)'],
  ['quotes', '"«" "»"'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([['textIndent', '  ']])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['textDecoration', 'underline overline blue'],
  ['textDecoration', 'blue underline overline'],
  ['textDecoration', 'underline var(--a) overline'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([['textDecoration', 'overline blue underline']])(
  'rejects %s with %s',
  (key, value) => {
    expect(isValidValue(key, value)).toBe(false);
  },
);
