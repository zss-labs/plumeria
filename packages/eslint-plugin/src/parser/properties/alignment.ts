import { validData } from '../../util/validData';
import { alt, list, spaced, type Matcher } from '../grammar';
import {
  isValidPlaceContent,
  isValidPlaceItems,
  isValidPlaceSelf,
  isValidTouchAction,
} from '../place';
import { keyword, keywordOrVar, varRef } from '../primitives';
import { grammar, type Validator } from './shared';

const overflow = keywordOrVar('safe', 'unsafe');
const baseline = spaced(
  'any',
  keywordOrVar('first', 'last'),
  keywordOrVar('baseline'),
);

const twoWord = (positions: string[], extra: Matcher[] = []): Validator =>
  grammar(
    alt(
      spaced('any', overflow, keywordOrVar(...positions)),
      baseline,
      ...extra,
    ),
  );

const SELF = [
  'self-start',
  'self-end',
  'anchor-center',
  'start',
  'end',
  'center',
  'flex-start',
  'flex-end',
];

const fromString =
  (check: (value: string) => boolean): Validator =>
  (value) =>
    check(value.source);

const keywordPhrase = (phrase: string): Matcher =>
  spaced('any', ...phrase.split(' ').map((word) => keyword(word)));

const tracks = (key: string): Validator => {
  const item = alt(
    spaced(
      'any',
      keyword('unsafe', 'safe'),
      keyword(
        'center',
        'start',
        'end',
        'flex-start',
        'flex-end',
        'left',
        'right',
      ),
    ),
    ...validData[key].map(keywordPhrase),
    varRef,
  );
  return grammar(list(item));
};

export const alignmentValidators: Record<string, () => Validator> = {
  justifyItems: () =>
    twoWord(
      ['left', 'right', 'stretch', ...SELF],
      [
        spaced(
          'any',
          keywordOrVar('legacy'),
          keywordOrVar('left', 'right', 'center'),
        ),
      ],
    ),
  justifySelf: () => twoWord(['left', 'right', 'stretch', ...SELF]),
  justifyContent: () =>
    twoWord([
      'left',
      'right',
      'stretch',
      'start',
      'end',
      'center',
      'flex-start',
      'flex-end',
    ]),
  alignItems: () => twoWord(SELF),
  alignSelf: () => twoWord(SELF),
  alignContent: () =>
    twoWord(['start', 'end', 'center', 'flex-start', 'flex-end']),
  placeSelf: () => fromString(isValidPlaceSelf),
  placeItems: () => fromString(isValidPlaceItems),
  placeContent: () => fromString(isValidPlaceContent),
  touchAction: () => fromString(isValidTouchAction),
  alignTracks: () => tracks('alignTracks'),
  justifyTracks: () => tracks('justifyTracks'),
};
