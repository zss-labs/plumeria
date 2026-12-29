import { parseValue } from '../../../src/parser';
import { layoutValidators } from '../../../src/parser/properties/layout';
import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([
  ['columns', '1px -1'],
  ['columns', '1px 0'],
  ['columns', '1px 1.5'],
  ['columns', '-1px 2'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test('rejects empty input', () => {
  expect(layoutValidators.display()(parseValue(''))).toBe(false);
});

test.each([['contain', '2']])('rejects %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(false);
});

test.each([
  ['columns', '10px 3'],
  ['display', 'block list-item'],
  ['display', 'inline flow-root list-item'],
  ['display', 'list-item flow'],
  ['display', 'run-in flow'],
  ['display', 'grid inline'],
  ['display', 'var(--outer) flex'],
  ['display', 'block grid-lanes'],
  ['display', 'inline grid-lanes'],
  ['display', 'inline-grid-lanes'],
  ['overscrollBehavior', 'chain'],
  ['overscrollBehavior', 'chain contain'],
  ['flex', '1 1 calc(50% - (1rem + 2px))'],
  ['display', 'flex'],
  ['overflow', 'scroll auto'],
  ['flex', '1 1 auto'],
  ['flex', '1 2 auto'],
  ['flex', '1 2 10px'],
  ['flex', '2 1'],
  ['flex', '2 1px'],
  ['flexFlow', 'row wrap'],
  ['aspectRatio', 'auto'],
  ['display', 'BLOCK'],
  ['scrollSnapType', 'x'],
  ['scrollSnapType', 'y mandatory'],
  ['scrollSnapType', 'both proximity'],
  ['scrollSnapAlign', 'start'],
  ['scrollSnapAlign', 'center end'],
  ['flexFlow', 'column wrap'],
  ['display', 'inline flex'],
  ['display', 'list-item block'],
  ['paintOrder', 'fill'],
  ['paintOrder', 'stroke fill'],
  ['overscrollBehavior', 'contain'],
  ['overscrollBehavior', 'auto contain'],
  ['overflow', 'hidden'],
  ['flex', '1'],
  ['flex', '1 1'],
  ['columns', '100px'],
  ['columns', '3'],
  ['aspectRatio', '16 / 9'],
  ['contain', 'none'],
  ['contain', 'strict'],
  ['contain', 'content'],
  ['contain', 'size'],
  ['contain', 'inline-size'],
  ['contain', 'layout'],
  ['contain', 'style'],
  ['contain', 'paint'],
  ['contain', 'size layout'],
  ['contain', 'inline-size layout style paint'],
  ['contain', 'paint style layout size'],
  ['contain', 'layout paint'],
  ['contain', 'var(--contain) paint'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['columns', '3 4'],
  ['display', 'BLOCKS'],
  ['display', 'grid grid-lanes'],
  ['display', 'block inline-grid-lanes'],
  ['overscrollBehavior', 'chain auto none'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['columns', '10px / 100px'],
  ['columns', '2 10px / auto'],
  ['columns', 'auto/calc(1px + 1px)'],
  ['scrollSnapType', 'pair'],
  ['scrollSnapType', 'pair mandatory'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['columns', '/ 10px'],
  ['columns', '10px / 10%'],
  ['columns', '10px / -1px'],
  ['columns', '10px / 1px 1px'],
  ['scrollSnapType', 'pair x'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['flex', '0 0 0'],
  ['flex', '1 1 0'],
  ['flex', '0px 0 1'],
  ['flex', 'auto 0 1'],
  ['flex', 'var(--a) 0 1'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['flex', '0 0 1'],
  ['flex', '0 2 3'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
