import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([
  ['r', '10px'],
  ['r', '50%'],
  ['padding', '-0px 2px'],
  ['lineHeight', '-0.0'],
  ['fill', 'url(#gradient)'],
  ['fill', 'url(#gradient) red'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['markerEnd', 'url(#end)'],
  ['markerMid', 'url(#mid)'],
  ['markerStart', 'url(#start)'],
])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([
  ['clipPath', 'circle(calc(50% - 1px))'],
  ['clipPath', 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)'],
  ['clipPath', 'polygon(var(--vertices))'],
  ['clipPath', 'circle(calc(var(--radius) + 1px))'],
  ['clipPath', 'circle(var(--radius))'],
  ['shapeOutside', 'inset(var(--offset))'],
  ['offsetPath', 'circle(var(--radius))'],
  ['stroke', 'red'],
  ['stroke', 'url(#gradient)'],
  ['stroke', ' red'],
  ['stroke', 'red '],
  ['stroke', 'url(#a) red'],
  ['stroke', 'url(#a) none'],
  ['shapeOutside', 'circle(50%)'],
  ['shapeOutside', 'margin-box'],
  ['offset', 'path("M 0 0 L 100 100")'],
  ['offsetPath', 'path("M 0 0 L 100 100")'],
  ['offsetRotate', 'auto'],
  ['offsetRotate', '45deg'],
  ['objectPosition', 'center'],
  ['objectPosition', '50% 50%'],
  ['marker', 'url(#marker)'],
  ['clipPath', 'circle(50%)'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([['marker', 'url(var(--marker))']])(
  'rejects %s with %s',
  (key, value) => {
    expect(isValidValue(key, value)).toBe(false);
  },
);

test.each([
  ['clipPath', 'circle(calc(var(--radius) + 1px) 10px)'],
  ['stroke', 'foo url(#a)'],
  ['stroke', 'linear-gradient(red, blue) junk'],
  ['stroke', '  '],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['clipPath', 'ellipse(1px closest-side)'],
  ['clipPath', 'ellipse(farthest-side 4% at bottom left)'],
  ['clipPath', 'shape(evenodd from 0px 0px, close)'],
  ['offsetPath', 'shape(nonzero from 0px 0px, line to 10px 10px)'],
  ['shapeOutside', "path(evenodd, 'M0 0h1v1z')"],
  ['shapeOutside', 'circle(at top 0% right calc(10% * sibling-index()))'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['clipPath', 'ellipse(1px closest)'],
  ['clipPath', 'ellipse(1px closest-side 1px)'],
  ['clipPath', 'shape(evenodd)'],
  ['clipPath', 'shape(evenodd, from 0px 0px, close)'],
  ['clipPath', 'shape(evenodd nonzero from 0px 0px, close)'],
  ['offsetPath', "path(evenodd, 'M0 0h1v1z')"],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
