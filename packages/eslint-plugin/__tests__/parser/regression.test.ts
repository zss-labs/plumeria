import { checkInitialValue } from '../../src/parser/syntax';
import { isValidValue } from '../../src/parser/validate';

const outsideQuotes = (value: string, replace: (space: string) => string) =>
  value.replace(/("[^"]*"|'[^']*')|( )/g, (match, quoted) =>
    quoted ? match : replace(match),
  );

const variants = (value: string): [string, string][] => [
  ['double spaces', outsideQuotes(value, () => '  ')],
  ['tabs', outsideQuotes(value, () => '\t')],
  ['line breaks', outsideQuotes(value, () => '\n  ')],
  ['comments', outsideQuotes(value, () => ' /*c*/ ')],
  ['padding', ` ${value} `],
];

const valid: [string, string][] = [
  ['padding', '1px 2px'],
  ['margin', '1px 2px 3px 4px'],
  ['gap', '1rem 2rem'],
  ['borderRadius', '10px 20px'],
  ['transition', 'opacity 1s, color 2s'],
  ['animation', 'fade 1s, slide 2s'],
  ['fontFamily', 'Arial, sans-serif'],
  ['display', 'inline flex'],
  ['flex', '1 1 0%'],
  ['flex', '10px 2 1'],
  ['flexFlow', 'wrap row'],
  ['aspectRatio', 'auto 16 / 9'],
  ['textShadow', 'red 1px 1px'],
  ['boxShadow', 'inset 0 0 2px red'],
  ['gridAutoFlow', 'dense row'],
  ['gridAutoFlow', 'row dense'],
  ['gridTemplateColumns', '[a] 1fr [b c] 2fr [d]'],
  ['gridTemplateAreas', '"a a ." "b b ."'],
  ['fontVariant', 'small-caps lining-nums'],
  ['fontVariantNumeric', 'lining-nums tabular-nums slashed-zero'],
  ['fontStyle', 'oblique 10deg'],
  ['borderImage', 'url(a) 30 / 10px / 2 round stretch'],
  ['borderBlockStyle', 'solid dashed'],
  ['outline', '2px auto red'],
  ['offsetRotate', '45deg auto'],
  ['scrollSnapAlign', 'none start'],
  ['scrollbarGutter', 'both-edges stable'],
  ['justifyItems', 'center legacy'],
  ['textIndent', '1em each-line hanging'],
  ['whiteSpace', 'preserve nowrap none'],
  ['scrollbarColor', 'red blue'],
  ['quotes', '"a" "b"'],
  ['filter', 'blur(5px) grayscale()'],
  ['backgroundClip', 'text border-area'],
  ['mask', 'url(a) left 10px top 20px / 10px 20px no-repeat'],
  ['mask', 'url(a) center / cover repeat-x var(--mode)'],
  ['maskBorder', 'url(a) 30 / / 2'],
  ['color', 'rgb(0 0 0)'],
  ['color', 'color-mix(in oklch longer hue, red, blue)'],
  ['insetInline', '0 auto'],
  ['insetInline', 'auto 0'],
  ['insetBlock', '1rem auto'],
  ['insetBlock', 'auto auto'],
  ['insetBlock', 'auto 1rem'],
  ['zIndex', 'calc(var(--layer) + 1)'],
  ['zIndex', 'calc(10 + 1)'],
  ['opacity', 'calc(var(--progress) * 0.5)'],
  ['opacity', 'clamp(0, 0.5, 1)'],
  ['opacity', 'calc(50% + 10%)'],
  ['fillOpacity', 'calc(100% - 20%)'],
  ['opacity', 'calc(var(--p) + 10%)'],
  ['fillOpacity', 'calc(100% - var(--p))'],
  ['opacity', 'clamp(0%, var(--p), 100%)'],
  ['opacity', 'calc(var(--p) * 50%)'],
  ['opacity', 'calc(var(--p) + var(--factor) * 10%)'],
  ['zIndex', 'calc(round(var(--n)) + 1)'],
  ['rotate', 'calc(1turn / 4)'],
  ['rotate', 'z calc(45deg + 5deg)'],
  ['rotate', 'atan2(1, 2)'],
  ['scale', 'calc(1 + 0.2)'],
  ['scale', 'calc(50% + 10%)'],
  ['scale', '1 calc(2 / 3)'],
  ['transform', 'rotate(calc(1turn / 4))'],
  ['rotate', '45deg x'],
  ['rotate', '90deg 0 1 0'],
  ['rotate', 'x 45deg'],
  ['rotate', '0 1 0 90deg'],
  ['rotate', '45deg'],
  ['background', 'linear-gradient(red, blue) text'],
  ['background', 'url(a) padding-box text'],
  ['background', 'url(a) padding-box content-box'],
  ['background', 'url(a) text padding-box'],
  ['background', 'padding-box url(a) text'],
  ['transformOrigin', 'top left'],
  ['transformOrigin', '50% 50%'],
  ['transformOrigin', 'center center -10px'],
  ['transformOrigin', 'left top 0'],
  ['strokeMiterlimit', '1'],
  ['strokeMiterlimit', '1.5'],
  ['hyphenateLimitChars', '0'],
  ['hyphenateLimitChars', '6 auto 2'],
  ['initialLetter', '1'],
  ['initialLetter', '2.5 2'],
  ['initialLetter', '3 drop'],
  ['initialLetter', 'drop 3'],
  ['initialLetter', 'raise 2'],
  ['overscrollBehavior', 'none auto'],
  ['overscrollBehavior', 'contain none'],
  ['overscrollBehavior', 'none none'],
  ['overscrollBehavior', 'none'],
  ['overscrollBehavior', 'auto contain'],
  ['placeContent', 'center right'],
  ['placeContent', 'space-between left'],
  ['placeContent', 'center safe right'],
  ['placeContent', 'center'],
  ['placeSelf', 'center left'],
  ['placeSelf', 'auto right'],
  ['placeSelf', 'center safe left'],
  ['placeSelf', 'auto'],
  ['flex', 'calc(1 + 1) 1 0%'],
  ['flex', '1 calc(2 / 2) 10px'],
  ['flex', 'auto calc(1 + 1) 1'],
  ['flex', '1 1 calc(50% - 1rem)'],
  ['textWrap', 'wrap balance'],
  ['textWrap', 'balance wrap'],
  ['textWrap', 'wrap pretty'],
  ['textWrap', 'nowrap'],
  ['textWrap', 'balance'],
  ['textTransform', 'uppercase full-width'],
  ['textTransform', 'full-width lowercase'],
  ['textTransform', 'full-width full-size-kana'],
  ['textTransform', 'capitalize full-width full-size-kana'],
  ['textDecoration', 'underline max(1px, 0.08em)'],
  ['textDecoration', 'underline clamp(1px, 0.1em, 3px) red'],
  ['textDecoration', 'underline max(1px, 10%)'],
  ['textDecorationThickness', 'max(1px, 0.08em)'],
  ['textDecorationThickness', 'max(1px, 10%)'],
  ['textUnderlinePosition', 'from-font left'],
  ['textUnderlinePosition', 'left from-font'],
  ['textUnderlinePosition', 'from-font right'],
  ['textUnderlinePosition', 'right from-font'],
  ['textEmphasis', 'none red'],
  ['textEmphasis', 'red none'],
  ['textEmphasis', 'none'],
  ['textEmphasis', 'open dot red'],
  ['textOverflow', 'clip ellipsis'],
  ['textOverflow', 'ellipsis ellipsis'],
  ['textOverflow', '"…"'],
  ['textOverflow', '"more items" ellipsis'],
  ['columnCount', 'calc(2 + 1)'],
  ['fillOpacity', '50%'],
  ['fillOpacity', '0.5'],
  ['strokeOpacity', '50%'],
  ['minInlineSize', 'fit-content(20rem)'],
  ['maxInlineSize', 'fit-content(50%)'],
  ['minBlockSize', 'fit-content(20rem)'],
  ['maxBlockSize', 'fit-content(50%)'],
  ['minInlineSize', 'auto'],
  ['minBlockSize', 'auto'],
  ['maxInlineSize', 'none'],
  ['maxBlockSize', 'none'],
];

const invalid: [string, string][] = [
  ['flex', '1 1 -10px'],
  ['flexBasis', '-1px'],
  ['aspectRatio', 'auto auto'],
  ['textShadow', 'red 1px 1px blue'],
  ['gridTemplateColumns', '[foo] [bar]'],
  ['gridTemplateAreas', '"a b" "b a"'],
  ['fontVariant', 'small-caps small-caps'],
  ['fontVariantNumeric', 'lining-nums oldstyle-nums'],
  ['fontStyle', 'oblique 100deg'],
  ['borderImage', 'url(a) 30 / -1'],
  ['border', '-1px solid red'],
  ['offsetRotate', '45deg 30deg'],
  ['scrollbarGutter', 'both-edges'],
  ['justifyContent', 'safe stretch'],
  ['textIndent', '1em hanging hanging'],
  ['whiteSpace', 'wrap nowrap'],
  ['scrollbarColor', 'red'],
  ['quotes', '"a" "b" "c"'],
  ['filter', 'blur(-1px)'],
  ['maskSize', 'cover auto'],
  ['maskPosition', 'left left'],
  ['mask', 'url(a) var(--x) url(b)'],
  ['maskBorder', 'url(a) fill fill'],
  ['color', 'color-mix(in srgb longer hue, red, blue)'],
  ['insetInline', '0 auto 0'],
  ['insetBlock', '1rem bogus'],
  ['zIndex', '1.5'],
  ['zIndex', 'calc(1px + 2px)'],
  ['opacity', 'calc(1s + 2s)'],
  ['opacity', 'calc(50% + 0.5)'],
  ['zIndex', 'calc(50% + 10%)'],
  ['zIndex', 'calc(var(--p) + 10%)'],
  ['opacity', 'calc(var(--p) + )'],
  ['opacity', 'calc(var(p) + 10%)'],
  ['opacity', 'calc(round(var(--n)) + 10%)'],
  ['zIndex', 'calc(round(var(--n)) + 1px)'],
  ['rotate', 'calc(1px + 2px)'],
  ['scale', 'calc(1s + 2s)'],
  ['rotate', 'x y 45deg'],
  ['rotate', '0 90deg 1 0'],
  ['background', 'url(a) text text'],
  ['background', 'url(a) padding-box content-box text'],
  ['backgroundOrigin', 'text'],
  ['transformOrigin', 'left right'],
  ['transformOrigin', 'top bottom'],
  ['transformOrigin', 'center center 50%'],
  ['transformOrigin', 'left top right'],
  ['strokeMiterlimit', '0.5'],
  ['strokeMiterlimit', '0'],
  ['hyphenateLimitChars', '2.5'],
  ['hyphenateLimitChars', '6 2.5 2'],
  ['hyphenateLimitChars', '-1'],
  ['initialLetter', '0.5'],
  ['initialLetter', '3 0'],
  ['initialLetter', '3 -1'],
  ['overscrollBehavior', 'none auto contain'],
  ['overscrollBehavior', 'none hidden'],
  ['placeContent', 'right center'],
  ['placeContent', 'left space-between'],
  ['placeContent', 'left center'],
  ['placeContent', 'right'],
  ['placeSelf', 'left center'],
  ['placeSelf', 'right auto'],
  ['placeSelf', 'right center'],
  ['placeSelf', 'left'],
  ['flex', 'calc(1s + 2s) 1 0%'],
  ['flex', '1 calc(10px + 2px) 10px'],
  ['textWrap', 'wrap nowrap'],
  ['textWrap', 'balance pretty'],
  ['textWrap', 'wrap wrap'],
  ['textTransform', 'uppercase lowercase'],
  ['textTransform', 'none full-width'],
  ['textTransform', 'math-auto uppercase'],
  ['textTransform', 'full-width full-width'],
  ['textDecoration', 'underline max(1s, 2s)'],
  ['textDecoration', 'underline 1px max(1px, 2px)'],
  ['textDecorationThickness', 'max(1s, 2s)'],
  ['textUnderlinePosition', 'auto left'],
  ['textUnderlinePosition', 'under from-font'],
  ['textUnderlinePosition', 'left right'],
  ['textEmphasis', 'none dot'],
  ['textEmphasis', 'none red blue'],
  ['textOverflow', 'clip ellipsis clip'],
  ['textOverflow', 'ellipsis bogus'],
  ['textOverflow', 'more'],
  ['columnCount', '0'],
  ['columnCount', 'calc()'],
  ['fillOpacity', '50px'],
  ['minInlineSize', 'fit-content(-1px)'],
  ['maxInlineSize', 'fit-content()'],
  ['minBlockSize', 'fit-content(-1px)'],
  ['maxBlockSize', 'fit-content()'],
  ['minInlineSize', 'none'],
  ['minBlockSize', 'none'],
  ['maxInlineSize', 'auto'],
  ['maxBlockSize', 'auto'],
];

describe.each(valid)('%s: %s stays valid', (key, value) => {
  test('as written', () => {
    expect(isValidValue(key, value)).toBe(true);
  });
  test.each(variants(value))('with %s', (_, variant) => {
    expect(isValidValue(key, variant)).toBe(true);
  });
  test('in upper case', () => {
    expect(isValidValue(key, value.toUpperCase())).toBe(true);
  });
});

describe.each(invalid)('%s: %s stays invalid', (key, value) => {
  test('as written', () => {
    expect(isValidValue(key, value)).toBe(false);
  });
  test.each(variants(value))('with %s', (_, variant) => {
    expect(isValidValue(key, variant)).toBe(false);
  });
});

const varTypeValid: [string, string][] = [
  ['<length>', 'calc(1px + 2px)'],
  ['<number>', 'calc(1s / 500ms)'],
  ['<length>', 'calc(10px * sin(30deg))'],
  ['<length-percentage>', 'calc((10% + 2px) * 20% / 1px)'],
  ['<length>', 'clamp(none, 2px, 3px)'],
];

const varTypeInvalid: [string, string][] = [
  ['<length>', 'calc(1px + 2)'],
  ['<length>', 'calc(1px / 1px)'],
  ['<angle>', 'atan2(10%, 1s)'],
  ['<length>', 'min(1px, 2)'],
];

describe.each(varTypeValid)('varType %s %s stays valid', (syntax, value) => {
  test.each([['as written', value], ...variants(value)])('%s', (_, variant) => {
    expect(checkInitialValue(syntax, variant)).toBeNull();
  });
});

describe.each(varTypeInvalid)(
  'varType %s %s stays invalid',
  (syntax, value) => {
    test.each([['as written', value], ...variants(value)])(
      '%s',
      (_, variant) => {
        expect(checkInitialValue(syntax, variant)).toBe('varTypeMismatch');
      },
    );
  },
);

const vars = (count: number) =>
  Array.from({ length: count }, (_, i) => `var(--v${i})`).join(' ');

test.each([
  ['fontVariant', vars(6)],
  ['fontVariantNumeric', vars(5)],
  ['fontVariantAlternates', vars(7)],
  ['fontVariantLigatures', vars(4)],
  ['mask', vars(7)],
  ['maskBorder', vars(5)],
  ['background', vars(6)],
  ['borderImage', vars(4)],
  ['whiteSpace', vars(3)],
  ['textIndent', vars(3)],
  ['justifyItems', vars(2)],
  ['textShadow', vars(4)],
])('%s with many var() stays fast', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
  const start = performance.now();
  for (let i = 0; i < 20; i++) isValidValue(key, value);
  expect((performance.now() - start) / 20).toBeLessThan(20);
});

test.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty'])(
  'inherited name %s is never a known property or function',
  (name) => {
    expect(isValidValue(name, 'auto')).toBe(false);
    expect(checkInitialValue('<number>', `${name}(1)`)).toBe('varTypeMismatch');
  },
);

test.each([
  ['color', 'var(--brand, red !important)', false],
  ['color', 'var(--brand, red;)', false],
  ['color', 'var(--a, var(--b, red !))', false],
  ['fontFamily', 'var(--font, Arial, sans-serif;)', false],
  ['fontFamily', 'var(--font, "A;B!", sans-serif)', true],
  ['color', 'var(--a, var(--b, red))', true],
  ['color', 'var(--brand,)', true],
])('var() fallback %s: %s is %s', (key, value, expected) => {
  expect(isValidValue(key, value)).toBe(expected);
});
