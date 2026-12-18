import { isValidValue } from '../../../src/parser/validate';

test.each([
  ['backgroundPositionX', 'left right'],
  ['backgroundPositionY', 'top bottom'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['backgroundPositionX', 'var(--edge) 10px'],
  ['backgroundPositionY', 'var(--edge, top) 10px'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['background', 'url(a) center / cover var(--repeat) red'],
  ['background', 'none no-repeat'],
  ['background', 'none, url(a)'],
  ['background', 'repeat-x'],
  ['backgroundRepeat', 'repeat, no-repeat'],
  ['backgroundPosition', 'left 10px top'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['background', '/ cover'],
  ['background', 'repeat repeat repeat'],
  ['background', '0 0 / -1px'],
  ['background', '0 0 0 0 0'],
  ['background', 'calc()'],
  ['background', 'red, blue'],
  ['background', 'left left'],
  ['backgroundPosition', 'left left'],
  ['backgroundSize', 'cover auto'],
  ['backgroundSize', '-1px'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['background', 'url(a.png) 50% 50% / cover no-repeat'],
  [
    'backgroundImage',
    'image-set(url(a.avif) type("image/avif"), url(a.png) 1x)',
  ],
  ['background', 'red'],
  ['backgroundSize', 'cover'],
  ['backgroundClip', 'initial'],
  ['backgroundPosition', 'top'],
  ['backgroundImage', 'none'],
  ['backgroundRepeat', 'repeat-x'],
  ['backgroundRepeat', 'no-repeat'],
  ['backgroundAttachment', 'fixed'],
  ['backgroundBlendMode', 'multiply'],
  ['backgroundOrigin', 'border-box'],
  ['backgroundPosition', 'left 10px top 20px'],
  ['backgroundPositionY', 'top, bottom'],
  ['backgroundPositionX', 'left'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([['backgroundImage', 'image-set()']])(
  'rejects %s with %s',
  (key, value) => {
    expect(isValidValue(key, value)).toBe(false);
  },
);
