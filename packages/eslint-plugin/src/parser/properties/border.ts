import { identValue, splitByComma } from '..';
import { color, isColorNode } from '../color';
import {
  alt,
  comma,
  list,
  matchesNodes,
  opt,
  rep,
  seq,
  slash,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import { image } from '../image';
import {
  isVar,
  keyword,
  keywordOrVar,
  length,
  nonNegative,
  number,
  percentage,
  varRef,
} from '../primitives';
import {
  lengthMath,
  lengthPercentageMath,
  numberMath,
  percentageMath,
} from '../math';
import { borderProperties, borderColorProperties } from './groups';
import { lengthValue } from './length';
import { grammar, wordsOf, type Validator } from './shared';

export const borderImageSliceValue: Matcher = unordered(
  [
    rep(
      alt(
        nonNegative(alt(number, percentage)),
        numberMath,
        percentageMath,
        varRef,
      ),
      1,
      4,
    ),
    keyword('fill'),
  ],
  1,
  ws('any'),
  [0],
);

export const LINE_STYLES = [
  'none',
  'hidden',
  'dotted',
  'dashed',
  'solid',
  'double',
  'groove',
  'ridge',
  'inset',
  'outset',
];

export const lineStyle: Matcher = keywordOrVar(...LINE_STYLES);
const lineStyleKeyword = keyword(...LINE_STYLES);
const lineWidthKeyword = keyword('thin', 'medium', 'thick');

const outlineStyleKeyword = keyword(
  'auto',
  ...LINE_STYLES.filter((style) => style !== 'hidden'),
);

const RULE_SHORTHANDS = new Set(['columnRule', 'rowRule', 'rule']);

const borderShorthand = (key: string): Validator => {
  const width = alt(lineWidthKeyword, nonNegative(lengthValue(key)));
  const style = key === 'outline' ? outlineStyleKeyword : lineStyleKeyword;
  const validate: Validator = (value) => {
    const words = wordsOf(value, true);
    if (!words.nodes.length || words.nodes.length > 3) return false;
    const used = new Set<string>();
    const source = value.source;
    let autoCount = 0;
    for (const node of words.nodes) {
      if (isVar(node)) continue;
      if (key === 'outline' && identValue(node)?.toLowerCase() === 'auto') {
        autoCount++;
        continue;
      }
      const single = (matcher: Matcher) =>
        matchesNodes(matcher, source, [node]);
      const group = single(width)
        ? 'width'
        : single(style)
          ? 'style'
          : isColorNode(node, source)
            ? 'color'
            : null;
      if (group === null || used.has(group)) return false;
      used.add(group);
    }
    for (let i = 0; i < autoCount; i++) {
      const group = ['style', 'color'].find((name) => !used.has(name));
      if (!group) return false;
      used.add(group);
    }
    return true;
  };
  if (!RULE_SHORTHANDS.has(key)) return validate;
  return (value) =>
    splitByComma(value.nodes).every((nodes) => validate({ ...value, nodes }));
};

const RULE_STYLE_KEYS = ['columnRuleStyle', 'rowRuleStyle', 'ruleStyle'];
const RULE_WIDTH_KEYS = ['columnRuleWidth', 'rowRuleWidth', 'ruleWidth'];

export const borderImageLayer = (extra: Matcher[] = []): Matcher => {
  const widths = rep(
    alt(
      nonNegative(alt(length, percentage, number)),
      numberMath,
      lengthPercentageMath,
      varRef,
      keyword('auto'),
    ),
    1,
    4,
  );
  const outsets = rep(
    alt(nonNegative(alt(length, number)), numberMath, lengthMath, varRef),
    1,
    4,
  );
  const slice = seq(
    borderImageSliceValue,
    opt(alt(seq(slash(), widths), seq(slash(), opt(widths), slash(), outsets))),
  );
  return unordered([
    alt(image, varRef, keyword('none')),
    slice,
    rep(keywordOrVar('stretch', 'repeat', 'round', 'space'), 1, 2),
    ...extra,
  ]);
};

const repeatPair = (): Validator => {
  const item = keywordOrVar('stretch', 'repeat', 'round', 'space');
  return grammar(seq(item, opt(then('any', item))));
};

export const borderValidators: Record<string, () => Validator> = {
  ...Object.fromEntries(
    borderProperties.map((key) => [key, () => borderShorthand(key)]),
  ),
  ...Object.fromEntries(
    borderColorProperties.map((key) => [key, () => grammar(rep(color, 1, 4))]),
  ),
  ...Object.fromEntries(
    RULE_STYLE_KEYS.map((key) => [
      key,
      () => grammar(list(lineStyle, comma())),
    ]),
  ),
  ...Object.fromEntries(
    RULE_WIDTH_KEYS.map((key) => [
      key,
      () =>
        grammar(
          list(alt(lineWidthKeyword, nonNegative(lengthValue(key))), comma()),
        ),
    ]),
  ),
  borderImage: () => grammar(borderImageLayer()),
  borderBlockStyle: () => grammar(rep(lineStyle, 1, 2)),
  borderInlineStyle: () => grammar(rep(lineStyle, 1, 2)),
  borderImageRepeat: repeatPair,
  maskBorderRepeat: repeatPair,
};
