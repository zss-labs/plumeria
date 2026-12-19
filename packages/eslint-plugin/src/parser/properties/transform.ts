import { isFunction } from '..';
import {
  alt,
  comma,
  opt,
  rep,
  seq,
  spaced,
  term,
  then,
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
  nonNegative,
  number,
  numberOrVar,
  numericValue,
  percentage,
  varRef,
} from '../primitives';
import {
  angleMath,
  lengthMath,
  lengthPercentageMath,
  numberMath,
  percentageMath,
} from '../math';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const num = alt(number, numberMath, varRef);
const numPct = alt(number, percentage, numberMath, percentageMath, varRef);
const ang = alt(
  angle,
  term((node) => isNumberNode(node) && numericValue(node) === 0),
  angleMath,
  varRef,
);
const len = alt(length, lengthMath, varRef);
const lp = alt(length, percentage, lengthPercentageMath, varRef);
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
      alt(axis, spaced('any', axis, axis), spaced('any', axis, axis, lvp)),
    );
  },
  transform: () => grammar(rep(transformFunction, 0, Infinity)),
  transformOrigin: () => {
    const lp = lengthValue('transformOrigin');
    const horizontal = keyword('left', 'center', 'right');
    const vertical = keyword('top', 'center', 'bottom');
    const pair = alt(
      spaced('any', alt(horizontal, lp), alt(vertical, lp)),
      spaced('any', vertical, horizontal),
    );
    const depth = alt(length, lengthMath, varRef);
    return grammar(
      alt(horizontal, vertical, lp, seq(pair, opt(then('any', depth)))),
    );
  },
  rotate: () => {
    const rotation = alt(angleOrVar, angleMath);
    const vector = alt(numberOrVar, numberMath);
    const axis = alt(
      keywordOrVar('x', 'y', 'z'),
      spaced('any', vector, vector, vector),
    );
    return grammar(
      alt(
        spaced('any', axis, rotation),
        spaced('any', rotation, axis),
        rotation,
      ),
    );
  },
  scale: () =>
    grammar(
      rep(alt(numberOrVar, percentage, numberMath, percentageMath), 1, 3, ws()),
    ),
};
