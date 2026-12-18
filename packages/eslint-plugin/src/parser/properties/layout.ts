import { alt, opt, seq, slash, spaced, then, unordered, ws } from '../grammar';
import {
  calc,
  isVar,
  keyword,
  keywordOrVar,
  length,
  math,
  nonNegative,
  numberOrVar,
  positiveInteger,
  varRef,
} from '../primitives';
import { containIntrinsicProperties } from './groups';
import { lengthValue } from './length';
import { grammar, wordsOf, type Validator } from './shared';

const DISPLAY_OUTSIDE = new Set(['block', 'inline', 'run-in']);
const DISPLAY_INSIDE = new Set([
  'flow',
  'flow-root',
  'table',
  'flex',
  'grid',
  'ruby',
  'math',
]);

const display: Validator = (value) => {
  const words = wordsOf(value, true);
  if (!words.nodes.length) return false;
  const isListItem = words.keys.includes('list-item');
  if (words.nodes.length > (isListItem ? 3 : 2)) return false;
  const counts = { outside: 0, inside: 0, listItem: 0 };
  for (const [index, node] of words.nodes.entries()) {
    if (isVar(node)) continue;
    const key = words.keys[index];
    if (key === 'list-item') counts.listItem++;
    else if (key !== null && DISPLAY_OUTSIDE.has(key)) counts.outside++;
    else if (
      key !== null &&
      DISPLAY_INSIDE.has(key) &&
      (!isListItem || key === 'flow' || key === 'flow-root')
    )
      counts.inside++;
    else return false;
  }
  return counts.outside <= 1 && counts.inside <= 1 && counts.listItem <= 1;
};

const CONTAIN_SINGLE = new Set(['none', 'strict', 'content']);
const CONTAIN_SIZE = new Set(['size', 'inline-size']);
const CONTAIN_FEATURES = new Set(['layout', 'style', 'paint']);

const contain: Validator = (value) => {
  const words = wordsOf(value);
  if (!words || !words.nodes.length) return false;
  const used = new Set<string>();
  return words.nodes.every((node, index) => {
    if (isVar(node)) return true;
    const key = words.keys[index];
    if (key === null) return false;
    if (CONTAIN_SINGLE.has(key)) return words.nodes.length === 1;
    const group = CONTAIN_SIZE.has(key)
      ? 'size'
      : CONTAIN_FEATURES.has(key)
        ? key
        : null;
    if (group === null || used.has(group)) return false;
    used.add(group);
    return true;
  });
};

const flex = (): Validator => {
  const lvp = lengthValue('flex');
  const basis = alt(numberOrVar, lvp);
  return grammar(
    alt(
      basis,
      spaced('any', numberOrVar, basis),
      spaced('any', numberOrVar, numberOrVar, alt(lvp, keyword('auto'))),
    ),
    { edges: true },
  );
};

const columns = (): Validator => {
  const auto = keyword('auto');
  return grammar(
    unordered(
      [
        alt(nonNegative(alt(length, math, varRef)), auto),
        alt(positiveInteger, auto),
      ],
      1,
      ws('opt'),
    ),
  );
};

const intrinsicItem = seq(
  opt(seq(keyword('auto'), ws('any'))),
  alt(keyword('none'), length, calc, varRef),
);

export const layoutValidators: Record<string, () => Validator> = {
  display: () => display,
  contain: () => contain,
  flex,
  columns,
  flexFlow: () =>
    grammar(
      spaced(
        'any',
        keywordOrVar('row', 'row-reverse', 'column', 'column-reverse'),
        keywordOrVar('nowrap', 'wrap', 'wrap-reverse'),
      ),
    ),
  overflow: () => {
    const item = keywordOrVar('visible', 'hidden', 'clip', 'scroll', 'auto');
    return grammar(alt(item, spaced('any', item, item)));
  },
  overscrollBehavior: () => {
    const item = keywordOrVar('auto', 'contain');
    return grammar(alt(item, spaced('space', item, item)));
  },
  aspectRatio: () =>
    grammar(
      seq(
        opt(seq(keyword('auto'), ws('any'))),
        alt(
          varRef,
          seq(numberOrVar, opt(seq(slash(), numberOrVar))),
          keyword('auto'),
        ),
        opt(then('any', keyword('auto'))),
      ),
    ),
  ...Object.fromEntries(
    containIntrinsicProperties.map((key) => [
      key,
      () =>
        grammar(
          key === 'containIntrinsicSize'
            ? alt(intrinsicItem, spaced('any', intrinsicItem, intrinsicItem))
            : intrinsicItem,
        ),
    ]),
  ),
  scrollSnapType: () =>
    grammar(
      seq(
        keywordOrVar('x', 'y', 'block', 'inline', 'both'),
        opt(then('any', keywordOrVar('mandatory', 'proximity'))),
      ),
    ),
  scrollSnapAlign: () => {
    const item = keywordOrVar('start', 'end', 'center');
    return grammar(alt(item, spaced('any', item, item)));
  },
  paintOrder: () =>
    grammar(
      alt(
        unordered([
          keywordOrVar('fill'),
          keywordOrVar('stroke'),
          keywordOrVar('markers'),
        ]),
      ),
    ),
};
