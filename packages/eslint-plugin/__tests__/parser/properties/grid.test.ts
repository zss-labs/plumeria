import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([
  ['gridTemplateColumns', 'repeat(auto-fill, minmax(100px, 1fr))'],
  ['gridTemplateColumns', 'repeat(2, [a] 1fr [b])'],
  ['gridTemplateColumns', 'minmax(min-content, 200px) 1fr'],
  ['gridTemplateRows', 'fit-content(100px)'],
  ['gridTemplateRows', 'subgrid repeat(2, [foo])'],
  ['gridTemplateRows', 'subgrid repeat(auto-fill, [row])'],
  ['gridTemplateColumns', 'subgrid [] [a]'],
  ['gridTemplateColumns', '[] 1fr'],
  [
    'gridTemplate',
    'subgrid repeat(auto-fill, [a]) / subgrid repeat(auto-fill, [b])',
  ],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['gridTemplateRows', 'fit-content(-1px)'],
  ['gridTemplateRows', 'fit-content(-10%)'],
  ['gridTemplateColumns', 'minmax()'],
  ['gridTemplateColumns', 'minmax(1fr, 1fr)'],
  ['gridTemplateColumns', 'repeat(foo)'],
  ['gridTemplateColumns', 'repeat(0, 1fr)'],
  ['gridTemplateColumns', 'repeat(auto-fill, 1fr)'],
  ['gridTemplateColumns', 'repeat(auto-fit, auto)'],
  ['gridTemplateRows', 'repeat(2, [foo])'],
  ['gridAutoRows', 'repeat(2, 1fr)'],
  ['gridTemplateColumns', 'repeat(auto-fit, 100px) repeat(auto-fill, 20px)'],
  ['gridTemplateColumns', '-1fr'],
  ['gridTemplateRows', '-10px'],
  ['gridTemplateRows', 'subgrid repeat(2, 1fr)'],
  ['gridTemplateRows', 'subgrid repeat(auto-fit, [a])'],
  [
    'gridTemplate',
    'subgrid repeat(auto-fill, [a]) repeat(auto-fill, [b]) / 1fr',
  ],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['gridTemplateColumns', '[A1_-] 1fr [end]'],
  ['gridTemplateColumns', '[-start] 1fr'],
  ['gridTemplateColumns', '[a\\.b] 1fr'],
  ['gridTemplateColumns', 'repeat(2, [左] 1fr)'],
  ['gridTemplateColumns', 'repeat(2, [_col] 1fr)'],
])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([
  ['gridTemplateColumns', '[2] 1fr'],
  ['gridTemplateColumns', '[span] 1fr'],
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
  ['gridTemplateColumns', '[revert-rule] 1fr'],
  ['gridTemplateColumns', 'repeat(( ))'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
