import { isValidValue } from '../../../src/parser/validate';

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
