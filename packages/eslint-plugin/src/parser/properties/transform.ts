import { isWhitespace, splitByComma, type ValueNode } from '..';
import {
  alt,
  comma,
  matchesNodes,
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
  isVar,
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

const TRANSFORM_PARAMS: Record<string, Matcher[]> = {
  matrix: Array<Matcher>(6).fill(num),
  matrix3d: Array<Matcher>(16).fill(num),
  perspective: [alt(nonNegative(len), keyword('none'))],
  rotate: [ang],
  rotate3d: [num, num, num, ang],
  rotatex: [ang],
  rotatey: [ang],
  rotatez: [ang],
  scale: [numPct, numPct],
  scale3d: [numPct, numPct, numPct],
  scalex: [numPct],
  scaley: [numPct],
  scalez: [numPct],
  skew: [ang, ang],
  skewx: [ang],
  skewy: [ang],
  translate: [lp, lp],
  translate3d: [lp, lp, len],
  translatex: [lp],
  translatey: [lp],
  translatez: [len],
};

const OPTIONAL_SECOND = new Set(['scale', 'skew', 'translate']);

const variableArgs = term((node, input) => {
  if (node.kind !== 'function' || !containsVar(node.children)) return false;
  const params = Object.hasOwn(TRANSFORM_PARAMS, node.name.toLowerCase())
    ? TRANSFORM_PARAMS[node.name.toLowerCase()]
    : null;
  if (!params) return false;
  const parts = splitByComma(node.children);
  if (parts.length > params.length) return false;
  let shifted = false;
  return parts.every((part, index) => {
    const matchesAny = (nodes: ValueNode[], candidates: Matcher[]) =>
      candidates.some((matcher) =>
        matchesNodes(matcher, input.source, nodes, { edges: true }),
      );
    if (containsVar(part)) {
      shifted = true;
      const candidates = params.slice(index);
      return part.every(
        (child) =>
          isWhitespace(child) ||
          isVar(child) ||
          matchesAny([child], candidates),
      );
    }
    return matchesAny(part, shifted ? params.slice(index) : [params[index]]);
  });
});

export const transformFunction: Matcher = alt(
  ...Object.entries(TRANSFORM_PARAMS).map(([name, params]) =>
    fn(
      [name],
      OPTIONAL_SECOND.has(name) ? upTo(params[0], 2) : args(...params),
    ),
  ),
  variableArgs,
);

export const transformList: Matcher = rep(
  transformFunction,
  1,
  Infinity,
  ws('opt'),
);

export const transformValidators: Record<string, () => Validator> = {
  translate: () =>
    grammar(alt(lp, spaced('any', lp, lp), spaced('any', lp, lp, len))),
  transform: () =>
    grammar(rep(alt(transformFunction, varRef), 1, Infinity, ws('opt'))),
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
