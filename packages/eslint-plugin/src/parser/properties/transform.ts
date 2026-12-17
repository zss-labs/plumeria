import { alt, rep, spaced, ws, type Matcher } from '../grammar';
import {
  angleOrVar,
  fn,
  keyword,
  keywordOrVar,
  numberOrVar,
  percentage,
} from '../primitives';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

export const transformFunction: Matcher = fn([
  'matrix',
  'matrix3d',
  'perspective',
  'rotate',
  'rotate3d',
  'rotatex',
  'rotatey',
  'rotatez',
  'scale',
  'scale3d',
  'scalex',
  'scaley',
  'scalez',
  'skew',
  'skewx',
  'skewy',
  'translate',
  'translate3d',
  'translatex',
  'translatey',
  'translatez',
]);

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
