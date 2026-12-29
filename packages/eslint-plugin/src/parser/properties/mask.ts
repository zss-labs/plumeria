import {
  alt,
  comma,
  list,
  matchesNodes,
  opt,
  seq,
  slash,
  unordered,
  type Matcher,
} from '../grammar';
import { isWhitespace, splitByComma, type ValueNode } from '..';
import { image } from '../image';
import {
  containsVar,
  isSlash,
  isVar,
  keyword,
  keywordOrVar,
} from '../primitives';
import { position, repeatStyle, size } from './background';
import { borderImageLayer } from './border';
import { grammar, type Validator } from './shared';

const GEOMETRY_BOXES = [
  'content-box',
  'padding-box',
  'border-box',
  'fill-box',
  'stroke-box',
  'view-box',
];
const ORIGINS = [...GEOMETRY_BOXES, 'content', 'padding', 'border'];
const CLIPS = [
  ...GEOMETRY_BOXES,
  'no-clip',
  'border',
  'padding',
  'content',
  'text',
];
const COMPOSITES = ['add', 'subtract', 'intersect', 'exclude'];
const MODES = ['alpha', 'luminance', 'match-source'];

const mask = (): Validator => {
  const layer = unordered([
    alt(image, keyword('none')),
    seq(position, opt(seq(slash(), size))),
    repeatStyle,
    keyword(...ORIGINS),
    keyword(...CLIPS),
    keyword(...COMPOSITES),
    keyword(...MODES),
  ]);
  return (value) =>
    splitByComma(value.nodes).every((group) => {
      if (group.every(isWhitespace)) return false;
      const rest = withoutLooseVars(group);
      return (
        rest.every(isWhitespace) ||
        matchesNodes(layer, value.source, rest, { edges: true }) ||
        matchesNodes(layer, value.source, group, { edges: true })
      );
    });
};

function withoutLooseVars(nodes: ValueNode[]): ValueNode[] {
  const items = nodes.filter((node) => !isWhitespace(node));
  const loose = new Set(
    items.filter(
      (node, index) =>
        isVar(node) &&
        !(items[index - 1] && isSlash(items[index - 1])) &&
        !(items[index + 1] && isSlash(items[index + 1])),
    ),
  );
  return nodes.filter((node) => !loose.has(node));
}

const commaList = (item: Matcher): Validator => grammar(list(item, comma()));

const maskPosition = (): Validator => {
  const matches = commaList(position);
  return (value) =>
    matches(value) &&
    splitByComma(value.nodes).every(
      (part) =>
        containsVar(part) ||
        part.filter((node) => !isWhitespace(node)).length !== 3,
    );
};

export const maskValidators: Record<string, () => Validator> = {
  mask,
  maskBorder: () =>
    grammar(borderImageLayer([keywordOrVar('luminance', 'alpha')])),
  maskSize: () => commaList(size),
  maskRepeat: () => commaList(repeatStyle),
  maskPosition,
  maskOrigin: () => commaList(keywordOrVar(...ORIGINS)),
  maskMode: () => commaList(keywordOrVar(...MODES)),
  maskComposite: () => commaList(keywordOrVar(...COMPOSITES)),
  maskClip: () => commaList(keywordOrVar(...CLIPS)),
};
