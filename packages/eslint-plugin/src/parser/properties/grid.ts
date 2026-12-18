import {
  identValue,
  isFunction,
  isWhitespace,
  TokenType,
  type ValueNode,
} from '..';
import {
  alt,
  comma,
  opt,
  rep,
  seq,
  slash,
  term,
  then,
  unordered,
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
    keyword('auto', 'min-content', 'max-content'),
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
    alt(subgrid, keyword('masonry'), repeatTracks(track(key))),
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

const stringValue = (node: ValueNode): string =>
  node.kind === 'token' && node.token[0] === TokenType.String
    ? node.token[4].value
    : '';

const AREA_CELL = /\.+|[\w\-\u0080-\u{10ffff}]+|\S/gu;

const areaCells = (row: string): string[] => row.match(AREA_CELL) ?? [];

const isAreaCell = (cell: string): boolean =>
  cell[0] === '.' || /^[\w\-\u0080-\u{10ffff}]+$/u.test(cell);

function isAreaGrid(rows: string[][]): boolean {
  const width = rows[0]?.length ?? 0;
  if (!width || rows.some((row) => row.length !== width)) return false;
  const areas = new Map<
    string,
    { top: number; bottom: number; left: number; right: number; count: number }
  >();
  for (const [y, row] of rows.entries()) {
    for (const [x, cell] of row.entries()) {
      if (!isAreaCell(cell)) return false;
      if (cell[0] === '.') continue;
      const area = areas.get(cell);
      if (!area) {
        areas.set(cell, { top: y, bottom: y, left: x, right: x, count: 1 });
        continue;
      }
      area.top = Math.min(area.top, y);
      area.bottom = Math.max(area.bottom, y);
      area.left = Math.min(area.left, x);
      area.right = Math.max(area.right, x);
      area.count++;
    }
  }
  return [...areas.values()].every(
    (area) =>
      (area.bottom - area.top + 1) * (area.right - area.left + 1) ===
      area.count,
  );
}

export const gridValidators: Record<string, () => Validator> = {
  grid: () => template('grid', true),
  gridTemplate: () => template('gridTemplate', false),
  gridTemplateColumns: () => trackList('gridTemplateColumns'),
  gridTemplateRows: () => trackList('gridTemplateRows'),
  gridTemplateAreas: () => {
    const base = grammar(rep(string, 1, Infinity));
    return (value) =>
      base(value) &&
      isAreaGrid(
        value.nodes
          .filter((node) => !isWhitespace(node))
          .map((node) => areaCells(stringValue(node))),
      );
  },
  gridAutoFlow: () =>
    grammar(unordered([keyword('row', 'column'), keyword('dense')])),
  gridAutoColumns: () =>
    grammar(rep(track('gridAutoColumns', false), 1, Infinity)),
  gridAutoRows: () => grammar(rep(track('gridAutoRows', false), 1, Infinity)),
};
