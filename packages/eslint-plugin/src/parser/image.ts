import { isFunction, splitByComma, TokenType, type ValueNode } from '.';
import { color, isColorNode } from './color';
import {
  alt,
  comma,
  list,
  matchesNodes,
  opt,
  rep,
  seq,
  term,
  then,
  unordered,
  ws,
  type Matcher,
} from './grammar';
import { percentageMath } from './math';
import {
  containsVar,
  fn,
  hasContent,
  hasEmptyItem,
  isIdent,
  isPercentageNode,
  isVar,
  keyword,
  nonNegative,
  numericValue,
  resolution,
  string,
  url,
  varRef,
} from './primitives';

const GRADIENTS = [
  'linear-gradient',
  'radial-gradient',
  'conic-gradient',
  'repeating-linear-gradient',
  'repeating-radial-gradient',
  'repeating-conic-gradient',
];

const hasColorStop = (nodes: ValueNode[], source: string): boolean =>
  nodes.some((node) => !isVar(node) && isColorNode(node, source));

export const gradient: Matcher = term(
  (node, input) =>
    isFunction(node, ...GRADIENTS) &&
    hasContent(node) &&
    !hasEmptyItem(node.children) &&
    (containsVar(node.children) || hasColorStop(node.children, input.source)),
);

const percentage0to100 = alt(
  term((node) => {
    const value = numericValue(node);
    return (
      isPercentageNode(node) && value !== null && value >= 0 && value <= 100
    );
  }),
  percentageMath,
  varRef,
);

const lazy =
  (get: () => Matcher): Matcher =>
  (input, pos) =>
    get()(input, pos);

const imageSetOption = seq(
  alt(
    lazy(() => imageWithoutSet),
    string,
  ),
  opt(
    then(
      'any',
      unordered([alt(nonNegative(resolution), varRef), fn(['type'], string)]),
    ),
  ),
);

export const imageSet: Matcher = alt(
  fn(['image-set'], list(imageSetOption, comma())),
  term(
    (node, input) =>
      isFunction(node, 'image-set') &&
      hasContent(node) &&
      containsVar(node.children) &&
      splitByComma(node.children).every(
        (part) =>
          containsVar(part) ||
          matchesNodes(imageSetOption, input.source, part, { edges: true }),
      ),
  ),
);

const crossFade = fn(
  ['cross-fade'],
  list(
    unordered(
      [
        alt(
          lazy(() => image),
          color,
        ),
        percentage0to100,
      ],
      1,
      ws(),
      [0],
    ),
    comma(),
  ),
);

const imageFunction = fn(
  ['image'],
  alt(
    color,
    seq(
      opt(seq(keyword('ltr', 'rtl'), ws())),
      alt(string, url, varRef),
      opt(seq(comma(), color)),
    ),
  ),
);

const element = fn(
  ['element'],
  term(
    (node) =>
      node.kind === 'token' &&
      node.token[0] === TokenType.Hash &&
      node.token[4].type === 'id',
  ),
);

const paint = fn(
  ['paint'],
  seq(
    term((node) => isIdent(node)),
    opt(
      seq(
        comma(),
        rep(
          term(() => true),
          1,
          Infinity,
          ws('opt'),
        ),
      ),
    ),
  ),
);

const imageOrNone = alt(
  lazy(() => image),
  keyword('none'),
  varRef,
);

const lightDark = fn(['light-dark'], seq(imageOrNone, comma(), imageOrNone));

const imageWithoutSet: Matcher = alt(
  gradient,
  url,
  crossFade,
  imageFunction,
  element,
  paint,
  lightDark,
);

export const image: Matcher = alt(imageWithoutSet, imageSet);
