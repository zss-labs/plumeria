import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([['gridTemplateColumns', '[A1_-] 1fr [end]']])(
  'accepts %s with %s',
  (key, value) => {
    expect(matchesValidator(key, value)).toBe(true);
  },
);

test.each([
  ['gridTemplateColumns', '[] 1fr'],
  ['gridTemplateColumns', '[2] 1fr'],
  ['gridTemplateColumns', '[-start] 1fr'],
  ['gridTemplateColumns', '[a\\.b] 1fr'],
  ['gridTemplateColumns', '(foo) 1fr'],
])('rejects %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(false);
});

test.each([
  ['gridTemplateRows', 'fit-content(100px)'],
  ['gridTemplateColumns', 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))'],
  ['grid', '1fr / 1fr'],
  [
    'gridTemplateColumns',
    'repeat(var(--columns), minmax(var(--minimum), 1fr))',
  ],
  ['grid', 'auto-flow / 1fr'],
  ['gridTemplate', '1fr / 1fr'],
  ['gridTemplateColumns', '1fr 2fr'],
  ['gridTemplateAreas', '"header header"'],
  ['gridAutoColumns', 'auto'],
  ['gridTemplateColumns', 'fit-content(100px)'],
  ['gridTemplateRows', '1fr'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['gridTemplateAreas', 'url(a.png) / "alt"'],
  ['grid', '"a" / '],
  ['gridTemplateColumns', 'repeat()'],
  ['gridTemplateColumns', 'repeat( )'],
  ['gridTemplateColumns', 'repeat(())'],
  ['gridTemplateColumns', 'repeat(( ))'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
