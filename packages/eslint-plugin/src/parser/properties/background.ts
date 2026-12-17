import { color } from '../color';
import {
  alt,
  comma,
  list,
  opt,
  rep,
  seq,
  slash,
  then,
  ws,
  type Matcher,
} from '../grammar';
import {
  image,
  keyword,
  keywordOrVar,
  length,
  math,
  percentage,
  varRef,
} from '../primitives';
import { lengthValue } from './length';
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

const background = (): Validator => {
  const lvp = lengthValue('background');
  const size = seq(
    slash(),
    alt(keyword('cover', 'contain'), rep(lvp, 1, 3, ws('space'))),
  );
  const atom = alt(
    keyword(
      ...POSITION_KEYWORDS,
      ...REPEAT_KEYWORDS,
      'repeatx',
      'repeaty',
      'scroll',
      'fixed',
      'local',
      ...BOXES,
    ),
    length,
    percentage,
    math,
    image,
    varRef,
    size,
  );
  const layer = alt(
    seq(rep(atom, 1, Infinity, ws('opt')), opt(then('opt', color))),
    color,
  );
  return grammar(list(layer, comma()));
};

const commaList = (item: Matcher): Validator => grammar(list(item, comma()));

export const backgroundValidators: Record<string, () => Validator> = {
  background,
  backgroundRepeat: () => {
    const item = keywordOrVar(...REPEAT_KEYWORDS);
    return grammar(
      alt(seq(item, then('any', item)), keyword('repeatx', 'repeaty')),
    );
  },
  backgroundAttachment: () =>
    commaList(keywordOrVar('scroll', 'fixed', 'local')),
  backgroundBlendMode: () => commaList(keywordOrVar(...BLEND_MODES)),
  backgroundImage: () => commaList(alt(image, varRef, keyword('none'))),
  backgroundOrigin: () => commaList(keywordOrVar(...BOXES)),
  backgroundClip: () => commaList(keywordOrVar(...BOXES)),
  backgroundPosition: () =>
    commaList(rep(lengthValue('backgroundPosition'), 1, 4)),
  backgroundSize: () => commaList(rep(lengthValue('backgroundSize'), 1, 2)),
  backgroundPositionX: () =>
    commaList(rep(lengthValue('backgroundPositionX'), 1, 2)),
  backgroundPositionY: () =>
    commaList(rep(lengthValue('backgroundPositionY'), 1, 2)),
};
