import { isValidValue } from '../../../src/parser/validate';

test.each([
  ['strokeDasharray', '1 -2'],
  ['lineHeight', '-1'],
  ['padding', '-1px'],
  ['fontSize', '-2px'],
  ['fontWeight', '1001'],
  ['fontWeight', '0'],
  ['width', 'calc(min())'],
  ['r', '-1px'],
  ['rx', '-10%'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['strokeDasharray', '1 2'],
  ['strokeDasharray', '1,2'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['width', '1e3px'],
  ['width', 'min(100%, calc(50% + 10px))'],
  ['width', 'clamp(1rem, calc(1rem + 2vw), 3rem)'],
  ['width', 'max(min(10px, 5vw), 1rem)'],
  ['width', 'calc(100% - min(10px, (2px + 1px)))'],
  ['width', '100cqi'],
  ['height', '50dvb'],
  ['width', 'round(up, 10.5px, 1px)'],
  ['width', 'mod(18px, 5px)'],
  ['margin', 'abs(-10px)'],
  ['margin', '-.5rem'],
  ['padding', '.5px .25em'],
  ['opacity', '.5'],
  ['borderImageSlice', '.5 fill'],
  ['width', 'calc(.5px + 1px)'],
  ['fontSize', '1.5em'],
  ['margin', '10px 20px'],
  ['borderStyle', 'none'],
  ['borderRadius', '10px'],
  ['opacity', '0.5'],
  ['borderImageSlice', 'inherit'],
  ['top', 'anchor(--a bottom)'],
  ['insetBlockStart', 'anchor(--a bottom)'],
  ['width', 'anchor-size(--a width)'],
  ['marginTop', 'anchor-size(--a width)'],
  ['width', '10PX'],
  ['width', 'fit-content(100px)'],
  ['lineHeight', '1.5'],
  ['borderWidth', 'thin'],
  ['borderWidth', 'medium'],
  ['borderWidth', 'thick'],
  ['width', 'fit-content(var(--size))'],
  ['width', 'min(var(--size), 100px)'],
  ['width', 'var(--size, calc(100% - 1rem))'],
  ['width', 'var(--size,)'],
  ['strokeMiterlimit', '4'],
  ['strokeDasharray', '5, 10'],
  ['shapeImageThreshold', '0.5'],
  ['scrollPadding', '10px'],
  ['scrollPadding', '10px 20px'],
  ['scrollMargin', '10px'],
  ['mathDepth', '2'],
  ['mathDepth', 'add(1)'],
  ['maskBorderWidth', '10px'],
  ['maskBorderSlice', '10'],
  ['maskBorderOutset', '10px'],
  ['marginBlock', '10px'],
  ['marginBlock', '10px 20px'],
  ['insetBlock', 'auto'],
  ['insetBlock', '10px 20px'],
  ['initialLetter', '3'],
  ['initialLetter', '3 drop'],
  ['hyphenateLimitChars', 'auto'],
  ['hyphenateLimitChars', '5 2 3'],
  ['fontStretch', '50%'],
  ['borderImageSlice', '30 fill'],
  ['columnCount', '3'],
  ['flexGrow', '2'],
  ['width', '100px'],
  ['borderRadius', '10px / 20px'],
  ['borderStyle', 'solid dashed'],
  ['padding', '10px 20px 30px 40px'],
  ['fillOpacity', '0.5'],
  ['baselineShift', 'baseline'],
  ['baselineShift', 'sub'],
  ['baselineShift', '10px'],
  ['shapeMargin', '10px'],
  ['shapeMargin', '50%'],
  ['columnRuleWidth', 'thin'],
  ['outlineWidth', 'thin'],
  ['outlineWidth', '2px'],
  ['outlineWidth', 'calc(1px + 2px)'],
  ['borderSpacing', '10px 20px'],
  ['borderTopLeftRadius', '10px 20px'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['width', 'var(--x, ])'],
  ['width', 'color-mix(in srgb, red, blue)'],
  ['width', 'var(--size, "100px)'],
  ['width', 'anchor(--a top)'],
  ['paddingTop', 'anchor-size(--a width)'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['zIndex', 'sibling-index()'],
  ['opacity', 'calc(1 / sibling-count())'],
  ['width', 'calc(1px * sibling-index())'],
  ['transitionDelay', 'calc(sibling-index() * 100ms)'],
  ['gridColumnStart', 'span calc(sibling-index() - 2)'],
  ['transitionTimingFunction', 'steps(sibling-index(), jump-none)'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['zIndex', 'sibling-index(1)'],
  ['width', 'sibling-index()'],
  ['width', 'calc(1px + sibling-index())'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
