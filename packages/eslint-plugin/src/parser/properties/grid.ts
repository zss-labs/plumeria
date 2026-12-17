import { identValue, isWhitespace } from '..';
import {
  alt,
  opt,
  rep,
  seq,
  slash,
  spaced,
  term,
  ws,
  type Matcher,
} from '../grammar';
import {
  flex,
  fn,
  fnWithContent,
  keyword,
  percentage,
  string,
  varRef,
} from '../primitives';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const isLineName = (text: string): boolean => {
  const first = text[0]?.toLowerCase();
  return (
    first !== undefined &&
    first >= 'a' &&
    first <= 'z' &&
    [...text].every(
      (char) =>
        (char.toLowerCase() >= 'a' && char.toLowerCase() <= 'z') ||
        (char >= '0' && char <= '9') ||
        char === '-' ||
        char === '_',
    )
  );
};

const lineNames: Matcher = alt(
  term((node) => {
    if (node.kind !== 'block' || node.open !== '[') return false;
    const names = node.children.filter((child) => !isWhitespace(child));
    return (
      names.length > 0 &&
      names.every((child) => isLineName(identValue(child) ?? ''))
    );
  }),
  varRef,
);

const trackKeyword = alt(
  spaced('any', keyword('row', 'column'), keyword('dense')),
  keyword(
    'auto',
    'min-content',
    'max-content',
    'subgrid',
    'masonry',
    'row',
    'column',
  ),
);

const track = (key: string): Matcher =>
  alt(
    trackKeyword,
    lengthValue(key),
    flex,
    percentage,
    fn(['minmax']),
    fn(['fit-content']),
    fnWithContent('repeat'),
    varRef,
  );

const autoFlow = seq(
  keyword('auto-flow'),
  opt(seq(ws('any'), keyword('dense'))),
);

const side = (atoms: Matcher): Matcher => rep(atoms, 1, Infinity, ws('opt'));

const template = (key: string, flow: boolean): Validator => {
  const tracks = alt(track(key), lineNames, ...(flow ? [autoFlow] : []));
  const rows = side(alt(tracks, string));
  const columns = side(tracks);
  return grammar(
    alt(seq(rows, opt(seq(slash(), columns))), seq(slash(), columns)),
  );
};

export const gridValidators: Record<string, () => Validator> = {
  grid: () => template('grid', true),
  gridTemplate: () => template('gridTemplate', false),
  gridTemplateColumns: () =>
    grammar(rep(alt(track('gridTemplateColumns'), lineNames), 1, Infinity)),
  gridTemplateRows: () =>
    grammar(rep(alt(track('gridTemplateRows'), lineNames), 1, Infinity)),
  gridTemplateAreas: () => grammar(rep(string, 1, Infinity)),
  gridAutoColumns: () => grammar(rep(track('gridAutoColumns'), 1, Infinity)),
  gridAutoRows: () => grammar(rep(track('gridAutoRows'), 1, Infinity)),
};
