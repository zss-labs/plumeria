import {
  identValue,
  isComma,
  isFunction,
  isWhitespace,
  splitByComma,
  TokenType,
} from '..';
import { color } from '../color';
import { gradient, image } from '../image';
import {
  alt,
  comma,
  empty,
  list,
  opt,
  rep,
  seq,
  slash,
  spaced,
  term,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import {
  angleOrVar,
  calc,
  containsVar,
  hasEmptyItem,
  fn,
  hasContent,
  isIdent,
  isPercentageNode,
  isVar,
  keyword,
  keywordOrVar,
  length,
  nonNegative,
  numericValue,
  percentage,
  url,
  varRef,
} from '../primitives';
import {
  angleMath,
  lengthMath,
  lengthPercentageMath,
  percentageMath,
} from '../math';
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

const containingVar =
  (matcher: Matcher): Matcher =>
  (input, pos) =>
    matcher(input, pos).filter((end) =>
      input.items.slice(pos, end).some((item) => isVar(item.node)),
    );

const positionOf = (lp: Matcher): Matcher => {
  const x = alt(lp, keyword('left', 'center', 'right'));
  const y = alt(lp, keyword('top', 'center', 'bottom'));
  const pair = (...edges: string[]) => seq(keyword(...edges), then('any', lp));
  return alt(
    lp,
    keyword(...POSITION),
    spaced('any', x, y),
    spaced(
      'any',
      keyword('top', 'center', 'bottom'),
      keyword('left', 'center', 'right'),
    ),
    unordered([pair('left', 'right'), pair('top', 'bottom')], 2),
    containingVar(rep(alt(lp, keyword(...POSITION)), 1, 4, ws())),
  );
};

const lp = alt(length, percentage, lengthPercentageMath, varRef);
const nonNegativeLp = alt(
  nonNegative(alt(length, percentage)),
  lengthPercentageMath,
  varRef,
);
const shapePosition = positionOf(lp);

const shapeFn = (name: string, inner: Matcher, leading = Infinity): Matcher =>
  alt(
    fn([name], inner),
    term((node) => {
      if (!isFunction(node, name) || !hasContent(node) || !containsVar([node]))
        return false;
      if (leading === Infinity) return true;
      const items = node.children.filter((child) => !isWhitespace(child));
      if (items.some(isComma)) return false;
      const end = items.findIndex(
        (item) => isVar(item) || isIdent(item, 'at', 'round'),
      );
      return (end === -1 ? items.length : end) <= leading;
    }),
  );

const radius = seq(
  rep(nonNegativeLp, 1, 4, ws()),
  opt(seq(slash(), rep(nonNegativeLp, 1, 4, ws()))),
);
const round = opt(seq(ws(), keyword('round'), then('any', radius)));

const inset = shapeFn('inset', seq(rep(lp, 1, 4, ws()), round), 4);
const rect = shapeFn(
  'rect',
  seq(rep(alt(lp, keyword('auto')), 4, 4, ws()), round),
  4,
);
const xywh = shapeFn(
  'xywh',
  seq(spaced('any', lp, lp, nonNegativeLp, nonNegativeLp), round),
  4,
);
const rectShape = alt(inset, rect, xywh);

const extent = keyword(
  'closest-side',
  'farthest-side',
  'closest-corner',
  'farthest-corner',
);
const atPosition = seq(keyword('at'), then('any', shapePosition));
const radial = (size: Matcher): Matcher =>
  alt(
    empty,
    size,
    atPosition,
    spaced('any', size, keyword('at'), shapePosition),
  );
const circle = shapeFn('circle', radial(alt(nonNegativeLp, extent)), 1);
const ellipseRadius = alt(nonNegativeLp, extent);
const ellipse = shapeFn(
  'ellipse',
  radial(alt(extent, spaced('any', ellipseRadius, ellipseRadius))),
  2,
);

const fillRule = keyword('nonzero', 'evenodd');
const vertex = alt(spaced('any', lp, lp), varRef);
const polygon = shapeFn(
  'polygon',
  seq(
    opt(
      seq(
        alt(
          fillRule,
          seq(keyword('round'), then('any', lp)),
          spaced('any', fillRule, keyword('round'), lp),
        ),
        comma(),
      ),
    ),
    list(vertex),
  ),
);

const pathData = alt(
  term(
    (node) =>
      node.kind === 'token' &&
      node.token[0] === TokenType.String &&
      node.token[4].value.trim().length > 0,
  ),
  varRef,
);
const path = fn(['path'], pathData);
const clipPathShape = fn(['path'], seq(opt(seq(fillRule, comma())), pathData));

const shapeFunction = term((node) => {
  if (!isFunction(node, 'shape') || !hasContent(node)) return false;
  if (containsVar([node])) return !hasEmptyItem(node.children);
  const [head, ...commands] = splitByComma(node.children).map((part) =>
    part.filter((child) => !isWhitespace(child)),
  );
  const start = isIdent(head[0], 'nonzero', 'evenodd') ? 1 : 0;
  return (
    head.length > start + 1 &&
    isIdent(head[start], 'from') &&
    commands.length > 0 &&
    commands.every((command) => identValue(command[0]) !== null)
  );
});

const basicShape = alt(
  varRef,
  rectShape,
  polygon,
  circle,
  ellipse,
  path,
  shapeFunction,
);

const ray = shapeFn(
  'ray',
  unordered(
    [
      alt(angleOrVar, angleMath),
      alt(extent, keyword('sides')),
      keyword('contain'),
      atPosition,
    ],
    1,
    ws(),
    [0],
  ),
);

const rotate = unordered([
  keyword('auto', 'reverse'),
  alt(angleOrVar, angleMath),
]);

const position = (key: string): Matcher =>
  positionOf(alt(lengthValue(key), percentage, lengthPercentageMath));

const offsetPath = unordered([
  alt(ray, url, basicShape),
  keyword(...GEOMETRY_BOXES),
]);

const offset = (): Validator => {
  const lvp = lengthValue('offset');
  const place = alt(keyword('normal', 'auto'), position('offset'));
  const pathPart = seq(
    alt(keyword('none'), offsetPath),
    opt(then('any', unordered([lvp, rotate]))),
  );
  const anchor = seq(slash(), alt(keyword('auto'), position('offset')));
  return grammar(
    seq(alt(seq(place, opt(then('opt', pathPart))), pathPart), opt(anchor)),
  );
};

const mixPercentage = alt(
  term((node) => {
    const value = numericValue(node);
    return (
      isPercentageNode(node) && value !== null && value >= 0 && value <= 100
    );
  }),
  percentageMath,
  varRef,
);

const rangeLimitMix: Matcher = (input, pos) =>
  fn(
    ['dynamic-range-limit-mix'],
    list(
      unordered(
        [
          alt(
            keyword('standard', 'no-limit', 'constrained'),
            rangeLimitMix,
            varRef,
          ),
          mixPercentage,
        ],
        2,
      ),
      comma(),
      2,
    ),
  )(input, pos);

const clipEdge = alt(keyword('auto'), length, lengthMath, varRef);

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
    const shape = alt(basicShape, clipPathShape);
    return grammar(
      alt(
        seq(shape, opt(then('any', box))),
        seq(box, opt(then('any', shape))),
        image,
      ),
    );
  },
  clipPath: () => {
    const shape = alt(basicShape, clipPathShape, spaced('any', varRef, varRef));
    const box = keywordOrVar(...GEOMETRY_BOXES, 'margin-box');
    return grammar(
      alt(
        url,
        shape,
        box,
        spaced('any', box, shape),
        spaced('any', shape, box),
      ),
    );
  },
  offsetPath: () => grammar(offsetPath),
  objectFit: () =>
    grammar(unordered([keyword('contain', 'cover'), keyword('scale-down')])),
  offset,
  offsetRotate: () => grammar(rotate),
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
  d: () => grammar(alt(path, varRef)),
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
  objectViewBox: () => grammar(alt(rectShape, varRef)),
  dynamicRangeLimit: () => grammar(alt(rangeLimitMix, varRef)),
  fill: () => grammar(paint),
  stroke: () => grammar(paint),
  scrollSnapCoordinate: () => {
    const item = alt(length, percentage, calc, keyword(...POSITION), varRef);
    return grammar(rep(rep(item, 1, 4), 1, Infinity, comma()));
  },
};
