import { color } from '../color';
import {
  alt,
  comma,
  list,
  opt,
  rep,
  seq,
  spaced,
  term,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import {
  angleOrVar,
  fn,
  isNumberNode,
  keyword,
  keywordOrVar,
  length,
  nonNegative,
  number,
  numericValue,
  percentage,
  url,
  varRef,
  varSpan,
} from '../primitives';
import { angleMath, lengthMath, numberMath, percentageMath } from '../math';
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
    opt(
      alt(
        nonNegative(alt(number, percentage)),
        numberMath,
        percentageMath,
        varRef,
      ),
    ),
  );
  const blur = fn(['blur'], opt(alt(nonNegative(length), lengthMath, varRef)));
  const hueRotate = fn(
    ['hue-rotate'],
    opt(
      alt(
        angleOrVar,
        angleMath,
        term((node) => isNumberNode(node) && numericValue(node) === 0),
      ),
    ),
  );
  const dropShadow = fn(
    ['drop-shadow'],
    alt(varRef, shadow(lengthValue('boxShadow'), false)),
  );
  const item = alt(amount, blur, hueRotate, dropShadow, url, varRef);
  return grammar(rep(item, 1, Infinity, ws('opt')));
};

const shadow = (lvp: Matcher, box: boolean): Matcher => {
  const blur = then('any', nonNegative(lvp));
  const spread = box ? [opt(then('any', lvp))] : [];
  return unordered(
    [
      alt(
        seq(spaced('any', lvp, lvp), opt(seq(blur, ...spread))),
        varSpan(lvp, box ? 4 : 3),
      ),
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
  scrollbarColor: () => grammar(spaced('any', color, color)),
  overflowClipMargin: () => {
    const lvp = lengthValue('overflowClipMargin');
    const box = keywordOrVar('border-box', 'padding-box', 'content-box');
    return grammar(
      alt(lvp, box, spaced('any', lvp, box), spaced('any', box, lvp)),
    );
  },
  imageOrientation: () =>
    grammar(unordered([alt(angleOrVar, angleMath), keywordOrVar('flip')])),
};
