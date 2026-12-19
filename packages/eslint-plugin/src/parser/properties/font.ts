import {
  alt,
  comma,
  list,
  matchesNodes,
  opt,
  rep,
  seq,
  slash,
  spaced,
  term,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import { identValue, isFunction, TokenType, type ValueNode } from '..';
import { validData } from '../../util/validData';
import { interpolation } from '../color';
import { globalValues } from './groups';
import { lengthValue } from './length';
import {
  containsVar,
  fn,
  hasEmptyItem,
  integer,
  isNumberNode,
  isPercentageNode,
  isVar,
  keyword,
  keywordOrVar,
  nonNegative,
  numberOrVar,
  numericValue,
  string,
  varRef,
} from '../primitives';
import { angleMath, numberMath, percentageMath } from '../math';
import { grammar, keyOf, wordsOf, type Validator } from './shared';

const stringValue = (node: ValueNode): string | null =>
  node.kind === 'token' && node.token[0] === TokenType.String
    ? node.token[4].value
    : null;

const openTypeTag = alt(
  term((node) => {
    const tag = stringValue(node);
    return (
      tag !== null &&
      tag.length === 4 &&
      [...tag].every((char) => char >= ' ' && char <= '~')
    );
  }),
  varRef,
);
const featureTag = openTypeTag;
const axisTag = openTypeTag;

const LIGATURE_GROUPS = [
  ['common-ligatures', 'no-common-ligatures'],
  ['discretionary-ligatures', 'no-discretionary-ligatures'],
  ['historical-ligatures', 'no-historical-ligatures'],
  ['contextual', 'no-contextual'],
];
const NUMERIC_GROUPS = [
  ['lining-nums', 'oldstyle-nums'],
  ['proportional-nums', 'tabular-nums'],
  ['diagonal-fractions', 'stacked-fractions'],
  ['ordinal'],
  ['slashed-zero'],
];
const EAST_ASIAN_VARIANTS = [
  'jis78',
  'jis83',
  'jis90',
  'jis04',
  'simplified',
  'traditional',
];
const EAST_ASIAN_WIDTHS = ['full-width', 'proportional-width'];
const ALTERNATE_FUNCTIONS = [
  'stylistic',
  'styleset',
  'character-variant',
  'swash',
  'ornaments',
  'annotation',
];

const ALTERNATE_GROUPS = [
  ['historical-forms'],
  ...ALTERNATE_FUNCTIONS.map((name) => [`${name}()`]),
];

const VARIANT_GROUPS = [
  ...LIGATURE_GROUPS,
  [
    'small-caps',
    'all-small-caps',
    'petite-caps',
    'all-petite-caps',
    'unicase',
    'titling-caps',
  ],
  ...NUMERIC_GROUPS,
  EAST_ASIAN_VARIANTS,
  EAST_ASIAN_WIDTHS,
  ['ruby'],
  ['sub', 'super'],
  ['text', 'emoji', 'unicode'],
  ...ALTERNATE_GROUPS,
];

const featureValueName = alt(
  term((node) => identValue(node) !== null),
  varRef,
);
const alternateFunction = alt(
  fn(['stylistic', 'swash', 'ornaments', 'annotation'], featureValueName),
  fn(['styleset', 'character-variant'], list(featureValueName, comma())),
);

const exclusiveGroups = (groups: string[][]): Validator => {
  const groupOf = new Map(
    groups.flatMap((group, index) => group.map((key) => [key, index])),
  );
  return (value) => {
    const words = wordsOf(value);
    if (!words || !words.nodes.length) return false;
    const used = new Set<number>();
    return words.nodes.every((node, index) => {
      if (index > 0 && !words.input.items[index].gap) return false;
      if (isVar(node)) return true;
      const key =
        isFunction(node, ...ALTERNATE_FUNCTIONS) &&
        matchesNodes(alternateFunction, value.source, [node])
          ? `${node.name}()`
          : words.keys[index];
      const group = key === null ? undefined : groupOf.get(key);
      if (group === undefined || used.has(group)) return false;
      used.add(group);
      return true;
    });
  };
};

const ANGLE_DEGREES: Record<string, number> = {
  deg: 1,
  grad: 0.9,
  rad: 180 / Math.PI,
  turn: 360,
};

const obliqueAngle = alt(
  term(
    (node) =>
      node.kind === 'token' &&
      node.token[0] === TokenType.Dimension &&
      Math.abs(
        node.token[4].value *
          (ANGLE_DEGREES[node.token[4].unit.toLowerCase()] ?? NaN),
      ) <= 90,
  ),
  angleMath,
  varRef,
);

const SYSTEM_FONTS = [
  'caption',
  'icon',
  'menu',
  'message-box',
  'small-caption',
  'status-bar',
];

const font = (): Validator => {
  const style = alt(
    keyword('normal', 'italic'),
    seq(keyword('oblique'), opt(then('any', obliqueAngle))),
  );
  const variant = keyword('normal', 'small-caps');
  const weight = alt(
    keyword(...validData.fontWeight),
    term((node) => {
      const value = numericValue(node);
      return (
        isNumberNode(node) && value !== null && value >= 1 && value <= 1000
      );
    }),
    numberMath,
  );
  const width = keyword(...validData.fontStretch);
  const size = alt(
    keyword(...validData.fontSize),
    nonNegative(lengthValue('fontSize')),
  );
  const lineHeight = alt(
    keyword('normal'),
    nonNegative(lengthValue('lineHeight')),
  );
  const familyName = term((node) => {
    const name = identValue(node)?.toLowerCase();
    return (
      name !== undefined && name !== 'default' && !globalValues.includes(name)
    );
  });
  const family = alt(string, rep(familyName, 1, Infinity, ws()));
  const base = seq(
    opt(seq(unordered([style, variant, weight, width]), ws())),
    size,
    opt(seq(slash(), lineHeight)),
    then('any', list(family, comma())),
  );
  const matches = grammar(alt(keyword(...SYSTEM_FONTS), base));
  return (value) =>
    containsVar(value.nodes) ? !hasEmptyItem(value.nodes) : matches(value);
};

const uniqueKeywords =
  (allowed: string[]): Validator =>
  (value) => {
    const words = wordsOf(value);
    if (!words) return false;
    const set = new Set(allowed);
    const seen = new Set<string>();
    return words.nodes.every((node) => {
      const key = keyOf(node);
      if (key === null || (!isVar(node) && !set.has(key))) return false;
      if (isVar(node)) return true;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

const eastAsian: Validator = (value) => {
  const words = wordsOf(value);
  if (!words || words.nodes.length < 1 || words.nodes.length > 3) return false;
  const groups = [EAST_ASIAN_VARIANTS, EAST_ASIAN_WIDTHS, ['ruby']];
  const counts = [0, 0, 0];
  for (const node of words.nodes) {
    if (isVar(node)) continue;
    const key = identValue(node)?.toLowerCase();
    const group = groups.findIndex((values) => key && values.includes(key));
    if (group === -1 || ++counts[group] > 1) return false;
  }
  return true;
};

const fontSizeAdjust = (): Validator => {
  const amount = alt(
    nonNegative(numberOrVar),
    numberMath,
    keyword('from-font'),
  );
  return grammar(
    alt(
      amount,
      spaced(
        'any',
        keywordOrVar(
          'ex-height',
          'cap-height',
          'ch-width',
          'ic-width',
          'ic-height',
        ),
        amount,
      ),
    ),
    { edges: true },
  );
};

const paletteColor = alt(
  term((node) => (identValue(node) ?? '').startsWith('--')),
  varRef,
);
const palettePercentage = alt(
  term((node) => {
    const value = numericValue(node);
    return (
      isPercentageNode(node) && value !== null && value >= 0 && value <= 100
    );
  }),
  percentageMath,
  varRef,
);
const mixColor: Matcher = (input, pos) =>
  alt(paletteColor, keyword('normal', 'light', 'dark'), paletteMix)(input, pos);
const paletteComponent = alt(
  mixColor,
  spaced('any', mixColor, palettePercentage),
  spaced('any', palettePercentage, mixColor),
);
const paletteMix: Matcher = fn(
  ['palette-mix'],
  seq(opt(seq(interpolation, comma())), list(paletteComponent, comma(), 2)),
);

export const fontValidators: Record<string, () => Validator> = {
  font,
  fontFeatureSettings: () =>
    grammar(
      list(
        seq(
          featureTag,
          opt(
            then(
              'any',
              alt(nonNegative(integer), numberMath, keywordOrVar('on', 'off')),
            ),
          ),
        ),
        comma(),
      ),
    ),
  fontVariant: () => exclusiveGroups(VARIANT_GROUPS),
  fontVariationSettings: () =>
    grammar(
      list(spaced('any', axisTag, alt(numberOrVar, numberMath)), comma()),
    ),
  fontVariantNumeric: () => exclusiveGroups(NUMERIC_GROUPS),
  fontVariantLigatures: () => exclusiveGroups(LIGATURE_GROUPS),
  fontVariantEastAsian: () => eastAsian,
  fontVariantAlternates: () => exclusiveGroups(ALTERNATE_GROUPS),
  fontSynthesis: () =>
    uniqueKeywords(['weight', 'style', 'small-caps', 'position']),
  fontStyle: () =>
    grammar(seq(keywordOrVar('oblique'), opt(then('any', obliqueAngle)))),
  fontPalette: () => grammar(alt(paletteColor, paletteMix)),
  fontSizeAdjust,
  fontLanguageOverride: () => grammar(string),
  hyphenateCharacter: () => grammar(string),
};
