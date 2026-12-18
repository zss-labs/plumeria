import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([['backdropFilter', 'blur(2px)']])(
  'accepts %s with %s',
  (key, value) => {
    expect(matchesValidator(key, value)).toBe(true);
  },
);

test.each([
  ['boxShadow', '0 0 2px light-dark(rgb(from red r g b / 50%), black)'],
  ['filter', 'blur(5px)'],
  ['filter', 'blur(var(--radius))'],
  ['filter', 'drop-shadow(var(--shadow))'],
  ['scrollbarColor', 'red blue'],
  ['overflowClipMargin', '10px'],
  ['overflowClipMargin', 'border-box'],
  ['imageOrientation', 'from-image'],
  ['imageOrientation', '90deg'],
  ['boxShadow', '2px 2px 4px black'],
  ['filter', 'brightness(1.5)'],
  ['filter', ' blur(5px)'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['overflowClipMargin', '1px solid red'],
  ['filter', '  '],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
