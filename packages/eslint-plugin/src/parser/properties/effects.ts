import { color } from '../color';
import { alt, comma, list, opt, rep, seq, spaced, then, ws } from '../grammar';
import {
  angleOrVar,
  fn,
  gradient,
  keyword,
  keywordOrVar,
  length,
  math,
  numberOrVar,
  percentage,
  url,
  varRef,
} from '../primitives';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const filter = (key: string): Validator => {
  const lvp = lengthValue(key);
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
  const shadowPart = alt(color, lvp);
  const dropShadow = fn(['drop-shadow'], alt(varRef, rep(shadowPart, 3, 4)));
  const item = alt(amount, blur, hueRotate, dropShadow, url, gradient, varRef);
  return grammar(rep(item, 1, Infinity, ws('opt')));
};

const boxShadow = (): Validator => {
  const lvp = lengthValue('boxShadow');
  const shadow = seq(
    opt(seq(keyword('inset'), ws('any'))),
    spaced('any', lvp, lvp),
    rep(then('any', lvp), 0, 2, (_, pos) => [pos]),
    then('any', color),
  );
  return grammar(list(shadow, comma()));
};

export const effectValidators: Record<string, () => Validator> = {
  filter: () => filter('filter'),
  backdropFilter: () => filter('backdropFilter'),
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
