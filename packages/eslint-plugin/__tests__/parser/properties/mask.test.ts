import { isValidValue } from '../../../src/parser/validate';

test.each([
  ['mask', 'url(mask.png)'],
  ['maskBorder', 'url(border.png)'],
  ['maskSize', 'cover'],
  ['maskSize', '100px 200px'],
  ['maskRepeat', 'repeat'],
  ['maskPosition', 'center'],
  ['maskOrigin', 'border-box'],
  ['maskMode', 'alpha'],
  ['maskComposite', 'add'],
  ['maskClip', 'border-box'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});
