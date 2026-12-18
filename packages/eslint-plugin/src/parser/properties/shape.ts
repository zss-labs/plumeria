import { color } from '../color';
import {
  alt,
  comma,
  opt,
  rep,
  seq,
  slash,
  spaced,
  then,
  ws,
  type Matcher,
} from '../grammar';
import {
  angleOrVar,
  calc,
  fn,
  fnWithContent,
  gradient,
  keyword,
  keywordOrVar,
  length,
  percentage,
  string,
  url,
  varRef,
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
const POSITION = ['top', 'bottom', 'center', 'left', 'right'];

const basicShape = alt(
  varRef,
  fnWithContent('inset', 'circle', 'ellipse', 'polygon', 'rect', 'xywh'),
  fn(['path'], string),
);

const ray = fnWithContent('ray');

const position = (key: string): Matcher =>
  rep(
    alt(lengthValue(key), percentage, keyword(...POSITION)),
    1,
    4,
    ws('space'),
  );

const offset = (): Validator => {
  const lvp = lengthValue('offset');
  const path = alt(ray, url, basicShape, keyword(...GEOMETRY_BOXES));
  const rotate = seq(
    alt(angleOrVar, keyword('auto', 'reverse')),
    opt(then('space', angleOrVar)),
  );
  const pathPart = seq(
    path,
    opt(then('one', alt(seq(lvp, opt(then('any', rotate))), rotate))),
  );
  const anchor = seq(slash(), position('offset'));
  return grammar(
    alt(
      seq(position('offset'), opt(then('opt', pathPart)), opt(anchor)),
      seq(pathPart, opt(anchor)),
      anchor,
    ),
  );
};

const clipEdge = alt(keyword('auto'), length, calc, varRef);

const paint = alt(
  gradient,
  seq(url, opt(then('any', alt(color, keyword('none'))))),
  color,
);

export const shapeValidators: Record<string, () => Validator> = {
  shapeOutside: () => {
    const box = keywordOrVar(
      'margin-box',
      'border-box',
      'padding-box',
      'content-box',
    );
    return grammar(
      alt(
        seq(basicShape, opt(then('any', box))),
        seq(box, opt(then('any', basicShape))),
        gradient,
        url,
      ),
    );
  },
  clipPath: () => {
    const shape = alt(basicShape, spaced('any', varRef, varRef));
    const box = keywordOrVar(...GEOMETRY_BOXES, 'margin-box');
    return grammar(
      alt(shape, box, spaced('any', box, shape), spaced('any', shape, box)),
    );
  },
  offsetPath: () =>
    grammar(alt(ray, url, basicShape, keyword(...GEOMETRY_BOXES))),
  offset,
  offsetRotate: () =>
    grammar(
      seq(
        alt(angleOrVar, keyword('auto', 'reverse')),
        opt(then('space', angleOrVar)),
      ),
    ),
  ...Object.fromEntries(
    [
      'objectPosition',
      'offsetAnchor',
      'offsetPosition',
      'perspectiveOrigin',
      'scrollSnapDestination',
    ].map((key) => [key, () => grammar(position(key))]),
  ),
  marker: () => grammar(url),
  markerEnd: () => grammar(url),
  markerMid: () => grammar(url),
  markerStart: () => grammar(url),
  d: () => grammar(alt(fn(['path'], string), varRef)),
  clip: () =>
    grammar(
      alt(
        fn(
          ['rect'],
          alt(
            seq(
              clipEdge,
              comma(),
              clipEdge,
              comma(),
              clipEdge,
              comma(),
              clipEdge,
            ),
            spaced('any', clipEdge, clipEdge, clipEdge, clipEdge),
          ),
        ),
        varRef,
      ),
    ),
  objectViewBox: () => grammar(alt(fn(['inset', 'xywh', 'rect']), varRef)),
  dynamicRangeLimit: () =>
    grammar(alt(fn(['dynamic-range-limit-mix']), varRef)),
  fill: () => grammar(paint),
  stroke: () => grammar(paint),
  scrollSnapCoordinate: () => {
    const item = alt(length, percentage, calc, keyword(...POSITION), varRef);
    return grammar(rep(rep(item, 1, 4), 1, Infinity, comma()));
  },
};
