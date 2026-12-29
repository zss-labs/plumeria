import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([
  ['cursor', 'image-set("a.png" 1x, "a@2x.png" 2x), auto'],
  ['cursor', 'url(a.png) 4 12, image-set("b.png" 1x) 2 2, pointer'],
  ['cursor', 'url(a.png) var(--hotspot), auto'],
  [
    'maskImage',
    'linear-gradient(to right, transparent, #000 6%), linear-gradient(to bottom, transparent, #000 10%)',
  ],
  ['maskImage', 'url(a.png), none'],
  ['maskImage', 'var(--mask), none'],
  ['viewTransitionClass', '➡︎ card'],
  ['viewTransitionGroup', 'a→b'],
  ['containerName', '-→1'],
  ['WebkitMaskImage', 'linear-gradient(red, blue), url(a.png)'],
  ['timelineTriggerSource', '--timeline'],
])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([
  [
    'backgroundColor',
    'color-mix(in oklch, light-dark(white, black), transparent 30%)',
  ],
  [
    'fill',
    'color-mix(in oklab, #dff4ff, #232463 calc(50% + var(--light, -0.4) * 45%))',
  ],
  ['maskImage', 'image-set("a.png" 1x)'],
  ['content', '"(" counter(item) ")"'],
  ['content', 'open-quote "x" close-quote'],
  ['content', 'url(a.png) / "alt"'],
  ['transition', 'width 2s ease-in-out'],
  ['animation', 'slidein 3s ease'],
  ['cursor', 'url(hand.cur), auto'],
  ['maskImage', 'none'],
  ['animationTimeline', '--my-timeline'],
  ['animationTimeline', 'scroll(root block)'],
  ['content', 'counter(var(--counter))'],
  ['content', '"var("'],
  ['content', 'var(--content, "var(")'],
  ['cursor', 'pointer'],
  ['content', '"text"'],
  ['content', 'url(image.png)'],
  ['listStyleImage', 'url(bullet.png)'],
  ['accentColor', 'blue'],
  ['fill', 'none'],
  ['fill', 'currentColor'],
  ['fill', 'red'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['animationName', ' '],
  ['cursor', 'url(a.png) 4, auto'],
  ['cursor', 'url(a.png) 4 12 8, auto'],
  ['cursor', 'image-set("a.png" 1x)'],
  ['maskImage', 'image-set( )'],
  ['content', '"a" foo'],
  ['content', '"a" / '],
  ['borderImageSource', 'url(var(--image))'],
  ['listStyleImage', 'url(var(--image))'],
  ['maskBorderSource', 'url(var(--image))'],
  ['maskImage', 'url(var(--image))'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});

test.each([
  ['cursor', 'light-dark(url(a.png), url(b.png)) 5 6, grab'],
  ['cursor', 'light-dark(url(a.png), none), auto'],
  [
    'cursor',
    'url(a.png), light-dark(image-set("a.png" 1x), url(b.png)) 3 4, move',
  ],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['cursor', 'light-dark(url(a.png), url(b.png))'],
  ['cursor', 'light-dark(url(a.png)), auto'],
  ['cursor', 'light-dark(url(a.png), linear-gradient(red, blue)), auto'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
