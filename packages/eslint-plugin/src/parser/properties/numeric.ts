import {
  alt,
  comma,
  list,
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
import type { ValueNode } from '..';
import {
  calc,
  fn,
  integerOrVar,
  isIntegerNode,
  isNumberNode,
  keyword,
  length,
  nonNegative,
  numberOrVar,
  numericValue,
  percentage,
  varRef,
} from '../primitives';
import {
  lengthMath,
  lengthPercentageMath,
  numberMath,
  percentageMath,
  typedPositiveInteger,
} from '../math';
import { borderImageSliceValue, lineStyle } from './border';
import {
  borderRadiusProperties,
  borderStyleProperties,
  integerGroupProperties,
  lengthValueProperties,
  multipleValueProperties,
  otherGroupProperties,
  positiveIntegerProperties,
  ruleInsetProperties,
  valueCountMap,
} from './groups';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const OPACITY_PROPERTIES = new Set([
  'opacity',
  'stopOpacity',
  'strokeOpacity',
  'floodOpacity',
  'fillOpacity',
]);

const atLeast = (isKind: (node: ValueNode) => boolean, min: number): Matcher =>
  alt(
    term((node) => isKind(node) && (numericValue(node) ?? 0) >= min),
    numberMath,
    varRef,
  );

const upTo = (matcher: Matcher, max: number): Matcher =>
  rep(matcher, 1, max, ws());

const lengthPair = (key: string): Matcher => {
  const lvp = lengthValue(key);
  return seq(lvp, opt(then('any', lvp)));
};

const ruleInsetItem = alt(
  length,
  percentage,
  lengthPercentageMath,
  keyword('overlap-join'),
  varRef,
);
const ruleInsetPair = seq(ruleInsetItem, opt(then('any', ruleInsetItem)));

const viewTimelineItem = alt(
  keyword('auto'),
  length,
  percentage,
  lengthPercentageMath,
  varRef,
);
const viewTimelinePair = seq(
  viewTimelineItem,
  opt(then('any', viewTimelineItem)),
);

const groupValidators = (
  keys: readonly string[],
  build: (key: string) => Validator,
): Record<string, () => Validator> =>
  Object.fromEntries(keys.map((key) => [key, () => build(key)]));

export const numericGroupValidators: Record<string, () => Validator> = {
  ...groupValidators(multipleValueProperties, (key) =>
    grammar(upTo(lengthValue(key), valueCountMap[key])),
  ),
  ...groupValidators(borderStyleProperties, () => grammar(upTo(lineStyle, 4))),
  ...groupValidators(borderRadiusProperties, (key) => {
    const radii = upTo(lengthValue(key), 4);
    return grammar(seq(radii, opt(seq(slash(), radii))));
  }),
  ...groupValidators(lengthValueProperties, (key) => grammar(lengthValue(key))),
  ...groupValidators(otherGroupProperties, (key) =>
    grammar(
      key === 'fontWeight'
        ? alt(
            term(
              (node) =>
                isNumberNode(node) &&
                (numericValue(node) ?? 0) >= 1 &&
                (numericValue(node) ?? 0) <= 1000,
            ),
            numberMath,
            varRef,
          )
        : OPACITY_PROPERTIES.has(key)
          ? alt(numberOrVar, numberMath, percentage, percentageMath)
          : alt(numberOrVar, numberMath),
    ),
  ),
  ...groupValidators(integerGroupProperties, (key) =>
    grammar(
      positiveIntegerProperties.includes(key)
        ? typedPositiveInteger
        : alt(integerOrVar, numberMath),
    ),
  ),
};

export const numericValidators: Record<string, () => Validator> = {
  zoom: () => grammar(alt(numberOrVar, percentage, numberMath, percentageMath)),
  columnWidth: () => grammar(alt(length, lengthMath, varRef)),
  ...groupValidators(ruleInsetProperties, (key) =>
    grammar(
      /(Start|End)$/.test(key)
        ? ruleInsetItem
        : /(Cap|Junction)$/.test(key)
          ? ruleInsetPair
          : seq(ruleInsetPair, opt(seq(slash(), ruleInsetPair))),
    ),
  ),
  ...groupValidators(
    [
      'marginBlock',
      'marginInline',
      'scrollPaddingBlock',
      'scrollPaddingInline',
      'paddingBlock',
      'paddingInline',
      'scrollMarginBlock',
      'scrollMarginInline',
      'insetBlock',
      'insetInline',
    ],
    (key) => grammar(lengthPair(key)),
  ),
  strokeMiterlimit: () => grammar(atLeast(isNumberNode, 1)),
  strokeDasharray: () => {
    const item = nonNegative(
      alt(numberOrVar, numberMath, lengthValue('strokeDasharray')),
    );
    return grammar(list(item, alt(comma(), ws('any'))));
  },
  shapeImageThreshold: () =>
    grammar(alt(numberOrVar, numberMath, percentage, percentageMath)),
  mathDepth: () => {
    const depth = alt(integerOrVar, numberMath);
    return grammar(alt(fn(['add'], depth), depth));
  },
  initialLetter: () => {
    const size = atLeast(isNumberNode, 1);
    const sink = keyword('drop', 'raise');
    return grammar(
      alt(
        seq(size, opt(then('any', alt(atLeast(isIntegerNode, 1), sink)))),
        spaced('any', sink, size),
      ),
    );
  },
  hyphenateLimitChars: () =>
    grammar(upTo(alt(atLeast(isIntegerNode, 0), keyword('auto')), 3)),
  pathLength: () => grammar(numberOrVar),
  scrollPadding: () =>
    grammar(upTo(alt(lengthValue('scrollPadding'), keyword('auto')), 4)),
  scrollMargin: () => grammar(upTo(lengthValue('scrollMargin'), 4)),
  maskBorderWidth: () =>
    grammar(
      upTo(
        alt(
          lengthValue('maskBorderWidth'),
          numberOrVar,
          numberMath,
          keyword('auto'),
        ),
        4,
      ),
    ),
  maskBorderSlice: () => grammar(borderImageSliceValue),
  maskBorderOutset: () =>
    grammar(
      upTo(alt(lengthValue('maskBorderOutset'), numberOrVar, numberMath), 4),
    ),
  borderImageSlice: () => grammar(borderImageSliceValue),
  fitTolerance: () =>
    grammar(
      alt(nonNegative(alt(length, percentage)), lengthPercentageMath, varRef),
    ),
  fontSmooth: () => grammar(alt(length, calc, varRef)),
  textDecorationInset: () => {
    const item = alt(length, percentage, lengthPercentageMath, varRef);
    return grammar(seq(item, opt(then('any', item))));
  },
  fontStretch: () => grammar(alt(nonNegative(percentage), percentageMath)),
  fontWidth: () => grammar(alt(nonNegative(percentage), percentageMath)),
  viewTimelineInset: () => grammar(list(viewTimelinePair)),
};
