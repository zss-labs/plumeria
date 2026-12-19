import { color } from '../color';
import {
  alt,
  comma,
  list,
  opt,
  rep,
  seq,
  slash,
  spaced,
  then,
  unordered,
  type Matcher,
} from '../grammar';
import { image } from '../image';
import {
  keyword,
  keywordOrVar,
  length,
  nonNegative,
  percentage,
  varRef,
} from '../primitives';
import { lengthPercentageMath } from '../math';
import { grammar, type Validator } from './shared';

const POSITION_KEYWORDS = ['top', 'bottom', 'center', 'left', 'right'];
const REPEAT_KEYWORDS = ['repeat', 'space', 'round', 'no-repeat'];
const BOXES = ['border-box', 'padding-box', 'content-box'];
const BLEND_MODES = [
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
];

const lp = alt(length, percentage, lengthPercentageMath, varRef);

const side = (edges: string[]): Matcher =>
  alt(
    keyword('center'),
    seq(keyword(...edges), opt(then('any', lp))),
    seq(varRef, then('any', alt(length, percentage, lengthPercentageMath))),
  );

export const position = alt(
  alt(lp, keyword(...POSITION_KEYWORDS)),
  spaced(
    'any',
    alt(lp, keyword('left', 'center', 'right')),
    alt(lp, keyword('top', 'center', 'bottom')),
  ),
  unordered([side(['left', 'right']), side(['top', 'bottom'])], 2),
);

const axisPosition = (...edges: string[]): Matcher =>
  alt(keyword('center'), seq(keywordOrVar(...edges), opt(then('any', lp))), lp);

const sizeItem = alt(
  nonNegative(alt(length, percentage)),
  lengthPercentageMath,
  varRef,
  keyword('auto'),
);

export const size = alt(keyword('cover', 'contain'), rep(sizeItem, 1, 2));

export const repeatStyle = alt(
  keyword('repeat-x', 'repeat-y'),
  rep(keywordOrVar(...REPEAT_KEYWORDS), 1, 2),
);

const clip = alt(
  keywordOrVar(...BOXES),
  unordered([keyword('border-area'), keyword('text')]),
);

const background = (): Validator => {
  const layer = (final: boolean): Matcher =>
    unordered([
      alt(image, varRef, keyword('none')),
      seq(position, opt(seq(slash(), size))),
      repeatStyle,
      keywordOrVar('scroll', 'fixed', 'local'),
      keyword(...BOXES),
      clip,
      ...(final ? [color] : []),
    ]);
  return grammar(seq(opt(seq(list(layer(false)), comma())), layer(true)));
};

const commaList = (item: Matcher): Validator => grammar(list(item, comma()));

export const backgroundValidators: Record<string, () => Validator> = {
  background,
  backgroundRepeat: () => commaList(repeatStyle),
  backgroundAttachment: () =>
    commaList(keywordOrVar('scroll', 'fixed', 'local')),
  backgroundBlendMode: () => commaList(keywordOrVar(...BLEND_MODES)),
  backgroundImage: () => commaList(alt(image, varRef, keyword('none'))),
  backgroundOrigin: () => commaList(keywordOrVar(...BOXES)),
  backgroundClip: () => commaList(clip),
  backgroundPosition: () => commaList(position),
  backgroundSize: () => commaList(size),
  backgroundPositionX: () =>
    commaList(axisPosition('left', 'right', 'x-start', 'x-end')),
  backgroundPositionY: () =>
    commaList(axisPosition('top', 'bottom', 'y-start', 'y-end')),
};
