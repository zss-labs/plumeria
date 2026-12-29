import {
  alt,
  opt,
  seq,
  slash,
  spaced,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import {
  isNumberNode,
  isVar,
  keyword,
  keywordOrVar,
  length,
  nonNegative,
  numberOrVar,
  string,
  varRef,
} from '../primitives';
import { lengthMath, numberMath, typedPositiveInteger } from '../math';
import { containIntrinsicProperties } from './groups';
import { validData } from '../../util/validData';
import { lengthValue } from './length';
import { grammar, wordsOf, type Validator } from './shared';

const DISPLAY_OUTSIDE = new Set(['block', 'inline', 'run-in']);
const DISPLAY_INSIDE = new Set([
  'flow',
  'flow-root',
  'table',
  'flex',
  'grid',
  'grid-lanes',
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
  const factor = alt(numberOrVar, numberMath);
  const factors = seq(factor, opt(then('any', factor)));
  const basis = alt(lengthValue('flexBasis'), keyword(...validData.flexBasis));
  const leadingBasis: Matcher = (input, pos) => {
    const node = input.items[pos]?.node;
    return node && isNumberNode(node) ? [] : basis(input, pos);
  };
  return grammar(
    alt(
      factors,
      basis,
      spaced('any', factors, basis),
      spaced('any', leadingBasis, factors),
    ),
    { edges: true },
  );
};

const columns = (): Validator => {
  const auto = keyword('auto');
  const size = alt(nonNegative(length), lengthMath, varRef, auto);
  return grammar(
    seq(
      unordered([size, alt(typedPositiveInteger, auto)], 1, ws('opt')),
      opt(seq(slash(), size)),
    ),
  );
};

const flexWrap = unordered([
  keywordOrVar('wrap', 'wrap-reverse'),
  keyword('balance'),
]);

const intrinsicItem = seq(
  opt(seq(keyword('auto'), ws('any'))),
  alt(keyword('none'), nonNegative(length), lengthMath, varRef),
);

export const layoutValidators: Record<string, () => Validator> = {
  display: () => display,
  contain: () => contain,
  flex,
  columns,
  flexWrap: () => grammar(flexWrap),
  flexFlow: () =>
    grammar(
      unordered([
        keywordOrVar('row', 'row-reverse', 'column', 'column-reverse'),
        alt(keywordOrVar('nowrap'), flexWrap),
      ]),
    ),
  containerType: () =>
    grammar(
      unordered([keyword('size', 'inline-size'), keyword('scroll-state')]),
    ),
  marginTrim: () =>
    grammar(
      alt(
        unordered([keyword('block'), keyword('inline')]),
        unordered([
          keyword('block-start'),
          keyword('block-end'),
          keyword('inline-start'),
          keyword('inline-end'),
        ]),
      ),
    ),
  lineClamp: () =>
    grammar(
      unordered([
        typedPositiveInteger,
        alt(keyword('auto', 'no-ellipsis'), string),
      ]),
    ),
  scrollMarkerGroup: () =>
    grammar(
      unordered([
        keywordOrVar('before', 'after'),
        keywordOrVar('links', 'tabs'),
      ]),
    ),
  overflow: () => {
    const item = keywordOrVar('visible', 'hidden', 'clip', 'scroll', 'auto');
    return grammar(alt(item, spaced('any', item, item)));
  },
  overscrollBehavior: () => {
    const item = keywordOrVar('auto', 'contain', 'none', 'chain');
    return grammar(alt(item, spaced('any', item, item)));
  },
  aspectRatio: () =>
    grammar(
      unordered([
        keyword('auto'),
        seq(
          alt(numberOrVar, numberMath),
          opt(seq(slash(), alt(numberOrVar, numberMath))),
        ),
      ]),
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
        keywordOrVar('x', 'y', 'block', 'inline', 'both', 'pair'),
        opt(then('any', keywordOrVar('mandatory', 'proximity'))),
      ),
    ),
  scrollSnapAlign: () => {
    const item = keywordOrVar('none', 'start', 'end', 'center');
    return grammar(alt(item, spaced('any', item, item)));
  },
  scrollbarGutter: () =>
    grammar(
      unordered(
        [keywordOrVar('stable'), keywordOrVar('both-edges')],
        1,
        ws(),
        [0],
      ),
    ),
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
