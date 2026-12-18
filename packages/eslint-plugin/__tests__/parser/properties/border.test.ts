import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([
  ['borderImageSlice', '10 10 10 10 fill'],
  ['borderImageSlice', 'fill 30%'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['borderImageSlice', 'fill fill'],
  ['borderImageSlice', 'fill'],
  ['maskBorderSlice', 'fill'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['border', '1px\tsolid\tred'],
  ['borderColor', 'red\tblue'],
  ['borderImage', 'none 30 round'],
])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([
  ['borderColor', 'red blue'],
  ['border', '1px solid red'],
  ['borderImage', 'none'],
  ['borderColor', 'CURRENTCOLOR'],
  ['maskBorderRepeat', 'stretch'],
  ['maskBorderRepeat', 'repeat round'],
  ['border', 'var(--border-width)'],
  ['borderImage', 'url(border.png) 30'],
  ['borderTop', 'thin solid red'],
  ['borderColor', 'red blue green yellow'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['border', '1px dot red'],
  ['border', 'x'],
  ['borderColor', ' '],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
