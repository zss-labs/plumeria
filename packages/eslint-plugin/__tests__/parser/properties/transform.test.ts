import { isValidValue } from '../../../src/parser/validate';

test.each([
  ['transform', 'TRANSLATEX(10PX)'],
  ['transform', 'translate(calc(100% - 1px), 0) rotate(45deg)'],
  ['transform', 'translateX(10px)'],
  ['translate', '10px'],
  ['translate', '10px 20px'],
  ['translate', '10px 20px 30px'],
  ['translate', '50%'],
  ['translate', 'none'],
  ['transform', 'rotate(45deg)'],
  ['transform', 'scale(1.5)'],
  ['transform', 'scaleX(var(--progress, 0))'],
  ['transform', 'translateX(var(--offset)) rotate(var(--angle, 0deg))'],
  ['transform', 'none'],
  ['transformOrigin', 'center'],
  ['transformOrigin', 'top left'],
  ['transformOrigin', '50% 50%'],
  ['scale', '1.5'],
  ['scale', '1.5 2'],
  ['rotate', '45deg'],
  ['rotate', 'x 45deg'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([['transform', '']])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
