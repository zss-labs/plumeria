import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([
  ['animationDuration', 'auto, 1s'],
  ['animationDuration', '1s, auto'],
  ['animationIterationCount', '1 , 2'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['animationDuration', '1s,2s'],
  ['transitionDuration', '1s,2s'],
  ['animationDelay', '-1s'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['animationDuration', '-1s'],
  ['transitionDuration', '-1s'],
  ['animationIterationCount', '-1'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([['interestDelayEnd', '1s']])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([
  ['transitionTimingFunction', 'linear(.5, 1)'],
  ['transitionTimingFunction', 'cubic-bezier(.4, 0, .2, 1)'],
  ['animationIterationCount', '1'],
  ['transitionDuration', '0.2s'],
  ['animationDirection', 'normal'],
  ['animationFillMode', 'none'],
  ['animationPlayState', 'paused'],
  ['animationIterationCount', 'inherit'],
  ['animationRangeStart', 'cover 20%'],
  ['animationRangeStart', 'entry-crossing 50%'],
  ['animationRangeStart', 'calc(100% - 20px)'],
  ['animationRangeEnd', 'normal'],
  ['animationRange', 'entry 0% exit 100%'],
  ['animationRange', 'cover 20%, exit 80%'],
  ['animationRangeStart', 'COVER'],
  ['animationTimingFunction', 'inherit'],
  ['animationTimingFunction', 'steps(var(--steps), end)'],
  ['animationTimingFunction', 'steps(2)'],
  [
    'animationTimingFunction',
    'steps(var(--step-args)), linear(var(--stops)), cubic-bezier(var(--points))',
  ],
  ['animationTimingFunction', 'cubic-bezier(var(--x1), 0, 1, 1)'],
  ['animationTimingFunction', 'cubic-bezier(0.4, var(--y1), 0.2, var(--y2))'],
  ['transitionTimingFunction', 'linear(var(--start), var(--end))'],
  ['transitionTimingFunction', 'linear(0, var(--mid) 50%, 1)'],
  ['transitionTimingFunction', 'linear(0, 0.5 var(--position), 1)'],
  ['transitionTimingFunction', 'linear(0, 1.2, 1)'],
  ['transitionTimingFunction', 'linear(0, -0.02, 1)'],
  ['transitionTimingFunction', 'linear(0, 0.5 -10%, 1)'],
  [
    'animationTimingFunction',
    'linear(0, 0.009, 0.035 2.1%, 0.723 12.9%, 1.149 24.3%, 1.017 43.1%, 0.997 69.8%, 1)',
  ],
  ['animationTimingFunction', 'ease-in-out'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['animationTimingFunction', 'steps(-3, end)'],
  ['animationTimingFunction', 'steps(0, end)'],
  ['animationTimingFunction', 'steps(1, jump-none)'],
  ['animationTimingFunction', 'cubic-bezier(1.5, 0, 0.2, 1)'],
  ['animationTimingFunction', 'cubic-bezier(var(--x1), 0, 1)'],
  ['transitionTimingFunction', 'linear(0.5 50%0.5)'],
  ['transitionTimingFunction', 'linear(0, 1 2)'],
  ['transitionTimingFunction', 'linear(0, 1.2.3, 1)'],
  ['transitionTimingFunction', 'linear(0, 50%, 1)'],
  ['animationRangeStart', 'anchor(--a top)'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
