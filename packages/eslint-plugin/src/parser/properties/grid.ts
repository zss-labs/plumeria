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
  keyword,
  length,
  math,
  nonNegative,
  percentage,
  string,
  varRef,
} from '../primitives';
import { typedPositiveInteger as positiveInteger } from '../math';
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

const minmax = fn(['minmax'], alt(varRef, seq(breadth, comma(), trackBreadth)));

const fixedSize = alt(
  fixedBreadth,
  fn(
    ['minmax'],
    alt(
      seq(fixedBreadth, comma(), trackBreadth),
      seq(breadth, comma(), fixedBreadth),
    ),
  ),
  (input, pos) => {
    const node = input.items[pos]?.node;
    return node && isFunction(node, 'minmax') && containsVar(node.children)
      ? minmax(input, pos)
      : [];
  },
);

const repeatTracks = (size: Matcher): Matcher =>
  seq(
    rep(seq(opt(seq(lineNames, ws('opt'))), size), 1, Infinity, ws('opt')),
    opt(then('opt', lineNames)),
  );

const countRepeat = fn(
  ['repeat'],
  alt(
    varRef,
    seq(
      positiveInteger,
      comma(),
      repeatTracks(alt(trackBreadth, minmax, fitContent)),
    ),
  ),
);

const fixedRepeat = fn(
  ['repeat'],
  seq(positiveInteger, comma(), repeatTracks(fixedSize)),
);

const autoRepeat = fn(
  ['repeat'],
  seq(keyword('auto-fill', 'auto-fit'), comma(), repeatTracks(fixedSize)),
);

const track = (key: string, repeatable = true): Matcher =>
  alt(
    keyword('auto', 'min-content', 'max-content'),
    nonNegative(alt(lengthValue(key), flex, percentage)),
    minmax,
    fitContent,
    ...(repeatable ? [countRepeat] : []),
    varRef,
  );

const namedTrack = (size: Matcher): Matcher =>
  seq(opt(seq(lineNames, ws('opt'))), size);

const fixedTracks = rep(
  namedTrack(alt(fixedSize, fixedRepeat)),
  1,
  Infinity,
  ws('opt'),
);

const autoTrackList = seq(
  opt(seq(fixedTracks, ws('opt'))),
  namedTrack(autoRepeat),
  opt(then('opt', fixedTracks)),
  opt(then('opt', lineNames)),
);

const axisTracks = (key: string): Matcher =>
  alt(repeatTracks(track(key)), autoTrackList);

const nameRepeat = (count: Matcher): Matcher =>
  fn(['repeat'], seq(count, comma(), rep(lineNames, 1, Infinity, ws('opt'))));

const nameList = rep(
  alt(lineNames, nameRepeat(positiveInteger)),
  1,
  Infinity,
  ws('opt'),
);

const subgrid = seq(
  keyword('subgrid'),
  opt(
    then(
      'any',
      alt(
        nameList,
        seq(
          opt(seq(nameList, ws('opt'))),
          nameRepeat(keyword('auto-fill')),
          opt(then('opt', nameList)),
        ),
      ),
    ),
  ),
);

const trackList = (key: string): Validator =>
  grammar(alt(subgrid, keyword('masonry'), axisTracks(key)));

const autoFlow = unordered(
  [keyword('auto-flow'), keyword('dense')],
  1,
  ws('any'),
  [0],
);

const flowSide = (key: string): Matcher =>
  seq(
    autoFlow,
    opt(then('any', rep(track(key, false), 1, Infinity, ws('opt')))),
  );

const isStringNode = (node: ValueNode): boolean =>
  node.kind === 'token' && node.token[0] === TokenType.String;

const template = (key: string, flow: boolean): Validator => {
  const axis = alt(keyword('none'), subgrid, axisTracks(key));
  const size = track(key, false);
  const areaRow = seq(
    namedTrack(string),
    opt(then('opt', size)),
    opt(then('opt', lineNames)),
  );
  const areas = seq(
    rep(areaRow, 1, Infinity, ws('opt')),
    opt(seq(slash(), repeatTracks(size))),
  );
  const base = grammar(
    alt(
      seq(axis, slash(), axis),
      areas,
      ...(flow
        ? [seq(axis, slash(), flowSide(key)), seq(flowSide(key), slash(), axis)]
        : []),
    ),
  );
  return (value) => {
    if (!base(value)) return false;
    const rows = value.nodes.filter(isStringNode);
    return (
      !rows.length ||
      isAreaGrid(rows.map((node) => areaCells(stringValue(node))))
    );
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
