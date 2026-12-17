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
  gradient,
  keyword,
  keywordOrVar,
  numberOrVar,
  percentage,
  url,
} from '../primitives';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const GEOMETRY_BOXES = [
  'content-box',
  'padding-box',
  'border-box',
  'fill-box',
  'stroke-box',
  'view-box',
];
const REPEAT = ['repeat', 'space', 'round', 'no-repeat'];
const POSITION = ['top', 'bottom', 'center', 'left', 'right'];

const upTo = (matcher: Matcher, max: number): Matcher =>
  rep(matcher, 1, max, ws('space'));

const repeatStyle = seq(
  keywordOrVar(...REPEAT),
  opt(then('any', keywordOrVar(...REPEAT))),
);
const origin = keywordOrVar(...GEOMETRY_BOXES, 'content', 'padding', 'border');
const clip = keywordOrVar(
  ...GEOMETRY_BOXES,
  'no-clip',
  'border',
  'padding',
  'content',
  'text',
);
const composite = keywordOrVar('add', 'subtract', 'intersect', 'exclude');
const mode = keywordOrVar('alpha', 'luminance', 'match-source');

const optionally = (matcher: Matcher): Matcher => opt(then('any', matcher));

const mask = (): Validator => {
  const lvp = lengthValue('mask');
  const position = alt(keywordOrVar(...POSITION), lvp);
  const size = alt(lvp, keyword('cover', 'contain', 'auto'));
  const layer = seq(
    alt(gradient, url),
    optionally(upTo(position, 2)),
    opt(seq(slash(), upTo(size, 2))),
    optionally(repeatStyle),
    optionally(origin),
    optionally(clip),
    optionally(composite),
    optionally(mode),
  );
  return grammar(list(layer, comma('none', 'any')));
};

const maskBorder = (): Validator => {
  const lvp = lengthValue('maskBorder');
  const slice = upTo(alt(percentage, numberOrVar, keyword('fill')), 4);
  const width = upTo(alt(lvp, numberOrVar, keyword('auto')), 4);
  const outset = upTo(alt(lvp, numberOrVar), 4);
  return grammar(
    seq(
      alt(gradient, url),
      optionally(slice),
      opt(seq(slash(), width)),
      opt(seq(slash(), outset)),
      optionally(alt(repeatStyle, keyword('no-repeat'))),
      optionally(keywordOrVar('luminance', 'alpha')),
    ),
  );
};

const commaList = (item: Matcher): Validator =>
  grammar(list(item, comma('none', 'opt')));

export const maskValidators: Record<string, () => Validator> = {
  mask,
  maskBorder,
  maskSize: () => {
    const item = alt(
      lengthValue('maskSize'),
      keyword('cover', 'contain', 'auto'),
    );
    return commaList(seq(item, optionally(item)));
  },
  maskRepeat: () => commaList(repeatStyle),
  maskPosition: () =>
    commaList(
      upTo(alt(lengthValue('maskPosition'), keywordOrVar(...POSITION)), 4),
    ),
  maskOrigin: () => commaList(origin),
  maskMode: () => commaList(mode),
  maskComposite: () => commaList(composite),
  maskClip: () => commaList(clip),
};
