import { validData } from '../../util/validData';
import { alt, list, spaced, unordered, ws, type Matcher } from '../grammar';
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

const twoWord = (
  positions: string[],
  { baseline: withBaseline = true, extra = [] as Matcher[] } = {},
): Validator =>
  grammar(
    alt(
      spaced('any', overflow, keywordOrVar(...positions)),
      ...(withBaseline ? [baseline] : []),
      ...extra,
    ),
  );

const stretch = keywordOrVar('stretch');

const SELF = [
  'self-start',
  'self-end',
  'start',
  'end',
  'center',
  'flex-start',
  'flex-end',
  'flow-start',
  'flow-end',
];

const CONTENT = [
  'start',
  'end',
  'center',
  'flex-start',
  'flex-end',
  'flow-start',
  'flow-end',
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
    twoWord(['left', 'right', ...SELF], {
      extra: [
        stretch,
        unordered(
          [keywordOrVar('legacy'), keywordOrVar('left', 'right', 'center')],
          1,
          ws(),
          [0],
        ),
      ],
    }),
  justifySelf: () => twoWord(['left', 'right', ...SELF], { extra: [stretch] }),
  justifyContent: () =>
    twoWord(['left', 'right', ...CONTENT], {
      baseline: false,
      extra: [stretch],
    }),
  alignItems: () => twoWord(SELF),
  alignSelf: () => twoWord(SELF),
  alignContent: () => twoWord(CONTENT),
  placeSelf: () => fromString(isValidPlaceSelf),
  placeItems: () => fromString(isValidPlaceItems),
  placeContent: () => fromString(isValidPlaceContent),
  touchAction: () => fromString(isValidTouchAction),
  alignTracks: () => tracks('alignTracks'),
  justifyTracks: () => tracks('justifyTracks'),
};
