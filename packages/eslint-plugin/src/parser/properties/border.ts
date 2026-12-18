import { color, isColorNode } from '../color';
import {
  alt,
  matchesNodes,
  opt,
  rep,
  seq,
  slash,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import {
  image,
  isVar,
  keyword,
  keywordOrVar,
  length,
  math,
  nonNegative,
  number,
  numberOrVar,
  percentage,
  varRef,
} from '../primitives';
import { borderProperties, borderColorProperties } from './groups';
import { lengthValue } from './length';
import { grammar, wordsOf, type Validator } from './shared';

export const borderImageSliceValue: Matcher = unordered(
  [
    rep(alt(nonNegative(alt(number, percentage)), math, varRef), 1, 4),
    keyword('fill'),
  ],
  1,
  ws('any'),
  [0],
);

export const LINE_STYLES = [
  'none',
  'hidden',
  'dotted',
  'dashed',
  'solid',
  'double',
  'groove',
  'ridge',
  'inset',
  'outset',
];

export const lineStyle: Matcher = keywordOrVar(...LINE_STYLES);
const lineStyleKeyword = keyword(...LINE_STYLES);
const lineWidthKeyword = keyword('thin', 'medium', 'thick');

const borderShorthand = (key: string): Validator => {
  const width = alt(lineWidthKeyword, lengthValue(key));
  return (value) => {
    const words = wordsOf(value, true);
    if (!words.nodes.length || words.nodes.length > 3) return false;
    const used = new Set<string>();
    const source = value.source;
    for (const node of words.nodes) {
      if (isVar(node)) continue;
      const single = (matcher: Matcher) =>
        matchesNodes(matcher, source, [node]);
      const group = single(width)
        ? 'width'
        : single(lineStyleKeyword)
          ? 'style'
          : isColorNode(node, source)
            ? 'color'
            : null;
      if (group === null || used.has(group)) return false;
      used.add(group);
    }
    return true;
  };
};

const borderImage = (): Validator => {
  const width = alt(varRef, length, percentage, numberOrVar, keyword('auto'));
  const outset = alt(varRef, length, numberOrVar);
  return grammar(
    seq(
      alt(image, varRef, keyword('none')),
      opt(then('any', alt(varRef, borderImageSliceValue))),
      opt(seq(slash(), rep(width, 1, 4))),
      opt(seq(slash(), rep(outset, 1, 4))),
      rep(
        then('any', keywordOrVar('stretch', 'repeat', 'round', 'space')),
        0,
        2,
        (_, pos) => [pos],
      ),
    ),
  );
};

const repeatPair = (): Validator => {
  const item = keywordOrVar('stretch', 'repeat', 'round', 'space');
  return grammar(seq(item, opt(then('any', item))));
};

export const borderValidators: Record<string, () => Validator> = {
  ...Object.fromEntries(
    borderProperties.map((key) => [key, () => borderShorthand(key)]),
  ),
  ...Object.fromEntries(
    borderColorProperties.map((key) => [key, () => grammar(rep(color, 1, 4))]),
  ),
  borderImage,
  borderImageRepeat: repeatPair,
  maskBorderRepeat: repeatPair,
};
