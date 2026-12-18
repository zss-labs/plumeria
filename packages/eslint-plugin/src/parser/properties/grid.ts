import { identValue, isFunction, isWhitespace, type ValueNode } from '..';
import {
  alt,
  comma,
  opt,
  rep,
  seq,
  slash,
  spaced,
  term,
  then,
  ws,
  type Matcher,
} from '../grammar';
import {
  containsVar,
  flex,
  fn,
  isSlash,
  keyword,
  length,
  math,
  nonNegative,
  percentage,
  positiveInteger,
  string,
  varRef,
} from '../primitives';
import { fitContent, lengthValue } from './length';
import { grammar, type Validator } from './shared';

const RESERVED_LINE_NAMES = new Set([
  'span',
  'auto',
  'inherit',
  'initial',
  'unset',
  'revert',
  'revert-layer',
  'default',
]);

const isLineName = (text: string): boolean =>
  text !== '' && !RESERVED_LINE_NAMES.has(text.toLowerCase());

const lineNames: Matcher = alt(
  term(
    (node) =>
      node.kind === 'block' &&
      node.open === '[' &&
      node.children
        .filter((child) => !isWhitespace(child))
        .every((child) => isLineName(identValue(child) ?? '')),
  ),
  varRef,
);

const trackKeyword = alt(
  spaced('any', keyword('row', 'column'), keyword('dense')),
  keyword('auto', 'min-content', 'max-content', 'masonry', 'row', 'column'),
);

const fixedBreadth = alt(nonNegative(alt(length, percentage)), math, varRef);

const breadth = alt(
  fixedBreadth,
  keyword('min-content', 'max-content', 'auto'),
);

const trackBreadth = alt(breadth, nonNegative(flex));

const minmax = fn(['minmax'], seq(breadth, comma(), trackBreadth));

const fixedSize = alt(
  fixedBreadth,
  fn(
    ['minmax'],
    alt(
      seq(fixedBreadth, comma(), trackBreadth),
      seq(breadth, comma(), fixedBreadth),
    ),
  ),
);

const repeatTracks = (size: Matcher): Matcher =>
  seq(
    rep(seq(opt(seq(lineNames, ws('opt'))), size), 1, Infinity, ws('opt')),
    opt(then('opt', lineNames)),
  );

const repeatFn = fn(
  ['repeat'],
  alt(
    seq(
      positiveInteger,
      comma(),
      repeatTracks(alt(trackBreadth, minmax, fitContent)),
    ),
    seq(keyword('auto-fill', 'auto-fit'), comma(), repeatTracks(fixedSize)),
  ),
);

const varFunction = (...names: string[]): Matcher =>
  term((node) => isFunction(node, ...names) && containsVar(node.children));

const track = (key: string, repeatable = true): Matcher =>
  alt(
    trackKeyword,
    nonNegative(alt(lengthValue(key), flex, percentage)),
    minmax,
    fitContent,
    ...(repeatable
      ? [repeatFn, varFunction('minmax', 'repeat')]
      : [varFunction('minmax')]),
    varRef,
  );

const isAutoRepeat = (node: ValueNode): boolean =>
  isFunction(node, 'repeat') &&
  ['auto-fill', 'auto-fit'].includes(
    identValue(
      node.children.find((child) => !isWhitespace(child)),
    )?.toLowerCase() ?? '',
  );

const nameRepeat = fn(
  ['repeat'],
  seq(
    alt(positiveInteger, keyword('auto-fill')),
    comma(),
    rep(lineNames, 1, Infinity, ws('opt')),
  ),
);

const subgrid = seq(
  keyword('subgrid'),
  opt(then('any', rep(alt(lineNames, nameRepeat), 1, Infinity, ws('opt')))),
);

const autoRepeatCount = (nodes: ValueNode[]): number =>
  nodes.filter(isAutoRepeat).length;

const trackList = (key: string): Validator => {
  const base = grammar(
    alt(subgrid, rep(alt(track(key), lineNames), 1, Infinity)),
  );
  return (value) => autoRepeatCount(value.nodes) <= 1 && base(value);
};

const autoFlow = seq(
  keyword('auto-flow'),
  opt(seq(ws('any'), keyword('dense'))),
);

const side = (atoms: Matcher): Matcher => rep(atoms, 1, Infinity, ws('opt'));

const template = (key: string, flow: boolean): Validator => {
  const tracks = alt(track(key), lineNames, ...(flow ? [autoFlow] : []));
  const rows = alt(subgrid, side(alt(tracks, string)));
  const columns = alt(subgrid, side(tracks));
  const base = grammar(
    alt(seq(rows, opt(seq(slash(), columns))), seq(slash(), columns)),
  );
  return (value) => {
    const split = value.nodes.findIndex(isSlash);
    const sides =
      split === -1
        ? [value.nodes]
        : [value.nodes.slice(0, split), value.nodes.slice(split + 1)];
    return sides.every((nodes) => autoRepeatCount(nodes) <= 1) && base(value);
  };
};

export const gridValidators: Record<string, () => Validator> = {
  grid: () => template('grid', true),
  gridTemplate: () => template('gridTemplate', false),
  gridTemplateColumns: () => trackList('gridTemplateColumns'),
  gridTemplateRows: () => trackList('gridTemplateRows'),
  gridTemplateAreas: () => grammar(rep(string, 1, Infinity)),
  gridAutoColumns: () =>
    grammar(rep(track('gridAutoColumns', false), 1, Infinity)),
  gridAutoRows: () => grammar(rep(track('gridAutoRows', false), 1, Infinity)),
};
