import { identValue, toWords, type ValueNode } from '.';
import { isValidVar } from './variables';

const VAR = '$var';

type Slot = ReadonlySet<string>;
type Sequence = readonly Slot[];

const slot = (...values: string[]): Slot => new Set([...values, VAR]);

const BASELINE_PREFIX = slot('first', 'last');
const BASELINE = slot('baseline');
const OVERFLOW = slot('unsafe', 'safe');
const CONTENT_DISTRIBUTION = slot(
  'space-between',
  'space-around',
  'space-evenly',
  'stretch',
);
const CONTENT_POSITION = slot(
  'center',
  'start',
  'end',
  'flex-start',
  'flex-end',
  'flow-start',
  'flow-end',
);
const CONTENT_POSITION_LR = slot(...CONTENT_POSITION, 'left', 'right');
const SELF_POSITION = slot(
  'center',
  'start',
  'end',
  'self-start',
  'self-end',
  'flex-start',
  'flex-end',
  'flow-start',
  'flow-end',
);
const SELF_POSITION_LR = slot(...SELF_POSITION, 'left', 'right');
const LEGACY = new Set(['legacy']);
const LEGACY_SIDE = new Set(['left', 'right', 'center']);

const keyword = (...values: string[]): Sequence => [slot(...values)];

const baseline: Sequence[] = [[BASELINE], [BASELINE_PREFIX, BASELINE]];

const alignContent: Sequence[] = [
  keyword('normal'),
  ...baseline,
  [CONTENT_DISTRIBUTION],
  [CONTENT_POSITION],
  [OVERFLOW, CONTENT_POSITION],
];

const justifyContent: Sequence[] = [
  keyword('normal'),
  [CONTENT_DISTRIBUTION],
  [CONTENT_POSITION_LR],
  [OVERFLOW, CONTENT_POSITION_LR],
];

const alignItems: Sequence[] = [
  keyword('normal', 'stretch', 'anchor-center'),
  ...baseline,
  [SELF_POSITION],
  [OVERFLOW, SELF_POSITION],
];

const justifyItems: Sequence[] = [
  keyword('normal', 'stretch', 'anchor-center', 'legacy', 'left', 'right'),
  ...baseline,
  [LEGACY, LEGACY_SIDE],
  [LEGACY_SIDE, LEGACY],
  [SELF_POSITION],
  [OVERFLOW, SELF_POSITION_LR],
];

const alignSelf: Sequence[] = [
  keyword('auto', 'normal', 'stretch', 'anchor-center'),
  ...baseline,
  [SELF_POSITION],
  [OVERFLOW, SELF_POSITION],
];

const justifySelf: Sequence[] = [
  keyword('auto', 'normal', 'stretch', 'anchor-center'),
  ...baseline,
  [SELF_POSITION_LR],
  [OVERFLOW, SELF_POSITION_LR],
];

const wordKey = (node: ValueNode): string | null =>
  isValidVar(node) ? VAR : (identValue(node)?.toLowerCase() ?? null);

function matchEnds(
  keys: (string | null)[],
  start: number,
  sequences: Sequence[],
): Set<number> {
  const ends = new Set<number>();
  for (const sequence of sequences) {
    if (start + sequence.length > keys.length) continue;
    if (
      sequence.every((allowed, offset) => {
        const key = keys[start + offset];
        return key !== null && allowed.has(key);
      })
    )
      ends.add(start + sequence.length);
  }
  return ends;
}

function isValidPair(
  value: string,
  first: Sequence[],
  second: Sequence[],
): boolean {
  const words = toWords(value);
  if (!words) return false;
  const keys = words.map(wordKey);
  for (const end of matchEnds(keys, 0, first)) {
    if (end === keys.length) return true;
    if (matchEnds(keys, end, second).has(keys.length)) return true;
  }
  return false;
}

const isValidPlaceContent = (value: string) =>
  isValidPair(value, alignContent, justifyContent);

const isValidPlaceItems = (value: string) =>
  isValidPair(value, alignItems, justifyItems);

const isValidPlaceSelf = (value: string) =>
  isValidPair(value, alignSelf, justifySelf);

const TOUCH_BASIC = new Set(['auto', 'none', 'manipulation']);
const TOUCH_GROUPS: ReadonlySet<string>[] = [
  new Set(['pan-x', 'pan-left', 'pan-right']),
  new Set(['pan-y', 'pan-up', 'pan-down']),
  new Set(['pinch-zoom']),
];

function isValidTouchAction(value: string) {
  const words = toWords(value);
  if (!words) return false;
  const used = new Set<ReadonlySet<string>>();
  return words.every((word) => {
    if (isValidVar(word)) return true;
    const key = identValue(word)?.toLowerCase() ?? null;
    if (key === null) return false;
    if (TOUCH_BASIC.has(key)) return words.length === 1;
    const group = TOUCH_GROUPS.find((candidate) => candidate.has(key));
    if (!group || used.has(group)) return false;
    used.add(group);
    return true;
  });
}

export {
  isValidPlaceContent,
  isValidPlaceItems,
  isValidPlaceSelf,
  isValidTouchAction,
};
