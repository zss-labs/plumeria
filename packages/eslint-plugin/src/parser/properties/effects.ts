import { color } from '../color';
import {
  alt,
  comma,
  list,
  opt,
  rep,
  seq,
  spaced,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import {
  angleOrVar,
  fn,
  gradient,
  keyword,
  keywordOrVar,
  length,
  math,
  nonNegative,
  numberOrVar,
  percentage,
  url,
  varRef,
} from '../primitives';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const filter = (): Validator => {
  const amount = fn(
    [
      'brightness',
      'contrast',
      'grayscale',
      'invert',
      'opacity',
      'sepia',
      'saturate',
    ],
    alt(numberOrVar, percentage),
  );
  const blur = fn(['blur'], alt(length, math, varRef));
  const hueRotate = fn(['hue-rotate'], angleOrVar);
  const dropShadow = fn(
    ['drop-shadow'],
    alt(varRef, shadow(lengthValue('boxShadow'), false)),
  );
  const item = alt(amount, blur, hueRotate, dropShadow, url, gradient, varRef);
  return grammar(rep(item, 1, Infinity, ws('opt')));
};

const shadow = (lvp: Matcher, box: boolean): Matcher => {
  const blur = then('any', nonNegative(lvp));
  const spread = box ? [opt(then('any', lvp))] : [];
  return unordered(
    [
      seq(spaced('any', lvp, lvp), opt(seq(blur, ...spread))),
      color,
      ...(box ? [keyword('inset')] : []),
    ],
    1,
    ws('any'),
    [0],
  );
};

const boxShadow = (): Validator =>
  grammar(list(shadow(lengthValue('boxShadow'), true), comma()));

export const effectValidators: Record<string, () => Validator> = {
  filter,
  backdropFilter: filter,
  boxShadow,
  scrollbarColor: () => grammar(seq(color, opt(then('one', color)))),
  overflowClipMargin: () => {
    const lvp = lengthValue('overflowClipMargin');
    const box = keywordOrVar('border-box', 'padding-box', 'content-box');
    return grammar(
      alt(lvp, box, spaced('any', lvp, box), spaced('any', box, lvp)),
    );
  },
  imageOrientation: () =>
    grammar(seq(angleOrVar, opt(then('space', keywordOrVar('flip'))))),
};
