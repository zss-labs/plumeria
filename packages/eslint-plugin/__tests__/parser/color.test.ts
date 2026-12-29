import { isValidValue, matchesValidator } from '../../src/parser/validate';
import { isColorFunctionName } from '../../src/parser/color';

test.each([
  ['color', 'rgb(from red r g b / alpha)'],
  ['color', 'hsl(from red h s l / alpha)'],
  ['color', 'oklch(from red l c h / alpha)'],
  ['color', 'lab(from red l a b / alpha)'],
  ['color', 'hwb(from red h w b / alpha)'],
  ['color', 'color(from red srgb r g b / alpha)'],
  ['color', 'rgb(from red alpha 153 153 / 0.9)'],
  ['backgroundColor', 'oklch(from red l c h / alpha)'],
  ['boxShadow', '0 0 4px rgb(from red r g b / alpha)'],
  ['color', 'rgb(10%, 20%, 30%, 50%)'],
  ['color', 'hsla(120, 50%, 50%, 0.5)'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['color', 'rgb(none,0,0)'],
  ['color', 'rgb(0,0,0,none)'],
  ['color', 'rgb(255, 50%, 0)'],
  ['color', 'hsl(0,0,0)'],
  ['color', 'hwb(0,0,0)'],
  ['color', 'color(srgb 1, 0, 0)'],
  ['color', 'rgb(from red foo bar baz)'],
  ['color', 'rgb(from red 20deg 0 0)'],
  ['color', 'rgb(from red r g b / 10deg)'],
  ['color', 'color(from red srgb x y z)'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test('color function aliases resolve to supported functions', () => {
  expect(isColorFunctionName('rgba')).toBe(true);
  expect(isColorFunctionName('hwb')).toBe(true);
  expect(isColorFunctionName('unknown')).toBe(false);
});

test.each([
  ['color', 'hwb(30 10% 20%)'],
  ['color', 'var( --theme-color , red)'],
])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([['color', '#abz']])('rejects %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(false);
});

test.each([
  ['color', 'oklch(70% 0.1 120deg)'],
  ['color', 'oklab(0.5 0.1 0.1)'],
  ['color', 'rgb(0 0 0/50%)'],
  ['color', 'rgb(var(--r) 0 0)'],
  ['color', 'color-mix(in srgb, 20% red, white)'],
  ['color', 'currentcolor'],
  ['color', 'oklch(from var(--brand) l c calc(h + 180))'],
  ['color', 'rgb(from #f00 r g b / 50%)'],
  ['color', 'color(from red srgb r g b)'],
  ['color', 'color-mix(in srgb, red 50%, color-mix(in srgb, blue, white))'],
  [
    'color',
    'color-mix(in oklab, white clamp(0%, (var(--l) - 1) * 400%, 60%), red)',
  ],
  ['color', 'color(from red --custom r g b)'],
  ['color', 'oklch(70% .1 200 / .5)'],
  ['color', '#f00'],
  ['color', 'inherit'],
  ['color', 'var(--my-color)'],
  ['color', 'INHERIT'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['color', '#12345'],
  ['color', 'hsl(10% 50% 50%)'],
  ['color', 'color-mix(in srgb, red blue, white)'],
  ['color', 'rgb(from)'],
  ['color', 'rgb(from red)'],
  ['color', 'color-mix(in srgb, "red)", blue)'],
  ['color', 'rgb(red)'],
  ['color', 'color-mix(in srgb, var("x)"), red)'],
  ['color', 'color-mix(in srgb, red, blue'],
  ['color', 'color(from red bogus r g b)'],
  ['color', 'rgb(from red r g)'],
  ['color', 'color-mix(in srgb, redd, blue)'],
  ['color', 'color-mix(srgb, red, blue)'],
  ['color', 'light-dark(red)'],
  ['color', 'var(--color, var(progress))'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['color', 'CanvasText'],
  ['backgroundColor', 'canvas'],
  ['border', '1px solid LinkText'],
  ['color', 'light-dark(Canvas, black)'],
  ['color', 'alpha(from red / 0.5)'],
  ['color', 'alpha(from red / none)'],
  ['color', 'alpha(from currentcolor / calc(alpha + 0.1))'],
  ['color', 'alpha(from alpha(from red / 50%) / alpha)'],
  ['color', 'alpha(from green / sibling-index())'],
  ['color', 'rgb(from alpha(from red / 0.5) r g b)'],
  ['color', 'alpha(from red / calc(alpha * sibling-index()))'],
  ['color', 'rgb(from red sibling-index() g b)'],
  ['color', 'lch(from var(--accent) l c calc(h + 180 * sibling-index()))'],
  ['color', 'color(from red --space sibling-count())'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['color', 'CanvasTex'],
  ['color', 'ThreeDFace'],
  ['color', 'alpha(from red)'],
  ['color', 'alpha(red / 0.5)'],
  ['color', 'alpha(from red / r)'],
  ['color', 'rgb(from red calc() g b)'],
  ['color', 'alpha(from red / 1px)'],
  ['color', 'alpha(from redd / 0.5)'],
  ['color', 'alpha(from red / 0.5 0.5)'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
