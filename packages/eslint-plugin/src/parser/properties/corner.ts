import { validData } from '../../util/validData';
import { alt, opt, rep, seq, slash, then, type Matcher } from '../grammar';
import { numberMath } from '../math';
import { fn, keyword, number, varRef } from '../primitives';
import { cornerProperties, cornerShapeProperties } from './groups';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const SINGLE_CORNERS = new Set([
  'cornerTopLeft',
  'cornerTopRight',
  'cornerBottomLeft',
  'cornerBottomRight',
  'cornerStartStart',
  'cornerStartEnd',
  'cornerEndStart',
  'cornerEndEnd',
]);

const cornerCount = (corner: string): number =>
  corner === 'corner' ? 4 : SINGLE_CORNERS.has(corner) ? 1 : 2;

const superellipse = fn(
  ['superellipse'],
  alt(number, numberMath, keyword('infinity', '-infinity'), varRef),
);

const shapeOf = (key: string): Matcher =>
  alt(keyword(...validData[key]), superellipse, varRef);

const upTo = (matcher: Matcher, max: number): Matcher => rep(matcher, 1, max);

const cornerShape = (key: string): Validator =>
  grammar(upTo(shapeOf(key), cornerCount(key.slice(0, -5))));

const corner = (key: string): Validator => {
  const count = cornerCount(key);
  const length = lengthValue('borderRadius');
  const radii = upTo(length, count === 1 ? 2 : count);
  const radius =
    count === 1
      ? alt(radii, seq(length, slash(), length))
      : seq(radii, opt(seq(slash(), radii)));
  const shapes = upTo(shapeOf(key), count);
  return grammar(
    alt(
      seq(radius, opt(then('any', shapes))),
      seq(shapes, opt(then('any', radius))),
    ),
  );
};

export const cornerValidators: Record<string, () => Validator> = {
  ...Object.fromEntries(
    cornerShapeProperties.map((key) => [key, () => cornerShape(key)]),
  ),
  ...Object.fromEntries(
    cornerProperties.map((key) => [key, () => corner(key)]),
  ),
};
