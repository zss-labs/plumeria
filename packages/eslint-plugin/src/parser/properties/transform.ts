import { isFunction } from '..';
import {
  alt,
  comma,
  rep,
  seq,
  spaced,
  term,
  ws,
  type Matcher,
} from '../grammar';
import {
  angle,
  angleOrVar,
  containsVar,
  fn,
  isNumberNode,
  keyword,
  keywordOrVar,
  length,
  math,
  nonNegative,
  number,
  numberOrVar,
  numericValue,
  percentage,
  varRef,
} from '../primitives';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const num = alt(number, math, varRef);
const numPct = alt(number, percentage, math, varRef);
const ang = alt(
  angle,
  term((node) => isNumberNode(node) && numericValue(node) === 0),
  math,
  varRef,
);
const len = alt(length, math, varRef);
const lp = alt(length, percentage, math, varRef);
const args = (...matchers: Matcher[]): Matcher =>
  seq(
    ...matchers.flatMap((matcher, i) => (i ? [comma(), matcher] : [matcher])),
  );
const upTo = (matcher: Matcher, max: number): Matcher =>
  rep(matcher, 1, max, comma());

const TRANSFORM_ARGS: Record<string, Matcher> = {
  matrix: args(...Array<Matcher>(6).fill(num)),
  matrix3d: args(...Array<Matcher>(16).fill(num)),
  perspective: alt(nonNegative(len), keyword('none')),
  rotate: ang,
  rotate3d: args(num, num, num, ang),
  rotatex: ang,
  rotatey: ang,
  rotatez: ang,
  scale: upTo(numPct, 2),
  scale3d: args(numPct, numPct, numPct),
  scalex: numPct,
  scaley: numPct,
  scalez: numPct,
  skew: upTo(ang, 2),
  skewx: ang,
  skewy: ang,
  translate: upTo(lp, 2),
  translate3d: args(lp, lp, len),
  translatex: lp,
  translatey: lp,
  translatez: len,
};

const TRANSFORM_NAMES = Object.keys(TRANSFORM_ARGS);

export const transformFunction: Matcher = alt(
  ...Object.entries(TRANSFORM_ARGS).map(([name, inner]) => fn([name], inner)),
  term(
    (node) =>
      isFunction(node, ...TRANSFORM_NAMES) && containsVar(node.children),
  ),
);

export const transformList: Matcher = rep(transformFunction, 1, Infinity);

export const transformValidators: Record<string, () => Validator> = {
  translate: () => {
    const lvp = lengthValue('translate');
    const axis = alt(lvp, percentage);
    return grammar(
      alt(axis, spaced('one', axis, axis), spaced('one', axis, axis, lvp)),
    );
  },
  transform: () => grammar(rep(transformFunction, 0, Infinity)),
  transformOrigin: () => {
    const origin = alt(
      lengthValue('transformOrigin'),
      keyword('left', 'center', 'right', 'top', 'bottom'),
    );
    return grammar(rep(origin, 1, 3, ws('one')));
  },
  rotate: () =>
    grammar(
      alt(
        spaced('any', keywordOrVar('x', 'y', 'z'), angleOrVar),
        spaced('any', numberOrVar, numberOrVar, numberOrVar, angleOrVar),
        angleOrVar,
      ),
    ),
  scale: () => grammar(rep(alt(numberOrVar, percentage), 1, 3, ws('space'))),
};
