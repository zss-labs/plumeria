import { checkInitialValue } from '../../src/parser/syntax';
import { matchesValue } from '../../src/parser/grammar';
import { positiveInteger } from '../../src/parser/primitives';
import { signedNumberProperties } from '../../src/parser/properties/groups';
import { isValidValue, matchesValidator } from '../../src/parser/validate';

test.each([
  ['width', 'calc(attr(data-w) + 1px)', false],
  ['width', 'calc(attr("x" px) + 1px)', false],
  ['width', 'calc(attr(data-w %) + 1px)', true],
  ['width', 'calc(attr(data-w type(<length>)) + 1px)', true],
  ['width', 'calc(attr(data-w type(<Length>)) + 1px)', true],
  ['width', 'calc(attr(data-w type(<foo>)) + 1px)', false],
  ['width', 'calc(attr(data-w type()) + 1px)', false],
  ['width', 'calc(attr(data-w 10) + 1px)', false],
  ['width', 'calc(attr(data-w number) * 1px)', true],
  ['width', 'calc(attr(data-w foo) + 1px)', false],
  ['width', 'calc(attr(data-w deg) * 1px)', false],
  ['width', 'calc(attr(data-w s) * 1px)', false],
  ['width', 'calc(attr(data-w dppx) * 1px)', false],
  ['width', 'calc(1% / 1px + 1)', false],
  ['width', 'calc(1% * 1s / 1px + 1s)', false],
  ['width', 'calc(1foo + 1px)', false],
  ['width', 'calc(1dppx + 1px)', false],
  ['width', 'calc((1px + 2px) + 1px)', true],
  ['width', 'calc([1px] + 1px)', false],
  ['width', 'calc(pi * 1px)', true],
  ['width', 'calc(foo * 1px)', false],
  ['width', 'calc(1px + "a")', false],
  ['width', 'calc(1px + 1s + 1px)', false],
  ['width', 'calc(1px * 2 + 1s)', false],
  ['width', 'calc(1px 2px 3px)', false],
  ['width', 'calc(var(--a) var(--b) 1px)', true],
  ['width', 'calc(1px var(--a) foo)', false],
  ['width', 'calc(1px var(--a) 1px 2px 1px)', false],
  ['width', 'calc(1px + var(--a) + foo)', false],
  ['marginLeft', 'calc(anchor-size(foo) / 4)', false],
  ['width', 'calc-size(auto)', false],
  ['width', 'calc-size(1px 2px, size)', false],
  ['width', 'calc-size(1s 2s, size)', false],
  ['width', 'calc-size(var(--x), size)', true],
  ['width', 'calc-size(calc-size(auto, size), size)', true],
  ['width', 'calc-size(calc-size(auto, 1s), size)', false],
  ['width', 'calc-size(10px, size)', true],
  ['width', 'calc-size(1s, size)', false],
  ['width', 'calc-size(foo, size)', false],
  ['width', 'calc-size(auto, var(--x))', true],
  ['width', 'calc-size(auto, size + 1%)', true],
  ['width', 'calc-size(auto, size * 1%)', false],
  ['color', 'rgb(from red calc((r + 1)) g b)', true],
  ['color', 'rgb(from red calc(var(--a)) g b)', true],
  ['color', 'rgb(from red calc(min(r, 1)) g b)', true],
  ['color', 'rgb(from red calc(min()) g b)', false],
  ['color', 'rgb(from red calc(foo(1)) g b)', true],
  ['color', 'rgb(from red calc(()) g b)', false],
  ['color', 'var(--a x)', false],
  ['fontSmooth', 'calc(1px)', true],
  ['fontSmooth', 'calc()', false],
  ['timelineTriggerSource', 'scroll()', true],
  ['listStyleType', 'symbols(cyclic "*")', true],
  ['listStyleType', 'symbols()', false],
  ['imageResolution', 'calc(1dppx * 2)', true],
  ['imageResolution', '2dppx snap', true],
  ['imageResolution', '-1dppx snap', false],
  ['backgroundImage', 'element(#a)', true],
  ['backgroundImage', 'element(a)', false],
  ['transition', 'var(--a) 1s, opacity 1s', true],
  ['transition', 'opacity -1s', false],
  ['transition', 'opacity calc(-1s)', true],
  ['animation', 'var(--a) 1s, fade 1s', true],
  ['animation', 'fade -1s', false],
  ['animation', 'fade auto auto', false],
  ['outline', 'auto auto auto', false],
  ['font', '500 16px serif', true],
  ['font', '0 16px serif', false],
  ['font', '1001 16px serif', false],
  ['fontStyle', 'oblique 10foo', false],
  ['fontSynthesis', 'weight weight', false],
  ['fontSynthesis', 'var(--a) weight', true],
  ['fontSynthesis', '1px', false],
  ['gridTemplateAreas', '"a !"', false],
  ['gridTemplateAreas', '""', false],
  ['shapeOutside', 'shape(from 0 0, var(--c))', true],
  ['transform', 'foo(var(--a))', false],
  ['counterIncrement', 'a 1', true],
])('%s: %s is %s', (key, value, expected) => {
  expect(isValidValue(key, value)).toBe(expected);
});

test.each(['contain', 'textDecorationLine', 'fontSynthesis'])(
  '%s rejects untrimmed values',
  (key) => {
    expect(matchesValidator(key, ' none')).toBe(false);
  },
);

test('typed initial values reject env() without var context', () => {
  expect(checkInitialValue('<length>', 'env(safe-area-inset-top)')).toBe(
    'varTypeMismatch',
  );
});

test('positive integers and signed number properties', () => {
  expect(matchesValue(positiveInteger, '1')).toBe(true);
  expect(matchesValue(positiveInteger, '0')).toBe(false);
  expect(signedNumberProperties).toContain('objectPosition');
});
