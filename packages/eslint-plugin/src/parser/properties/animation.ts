import { identValue, isWhitespace, splitByComma, type ValueNode } from '..';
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
  type Matcher,
} from '../grammar';
import { globalValues } from './groups';
import {
  fn,
  isIdent,
  isIntegerNode,
  isNumberNode,
  isStringNode,
  isVar,
  keyword,
  keywordOrVar,
  nonNegative,
  number,
  numberOrVar,
  numericValue,
  percentage,
  time,
  varRef,
} from '../primitives';
import { numberMath, percentageMath, timeMath } from '../math';
import { lengthValue } from './length';
import { grammar, type Validator } from './shared';

const EASINGS = [
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'linear',
  'step-start',
  'step-end',
];
const RANGE_NAMES = [
  'entry-crossing',
  'exit-crossing',
  'cover',
  'contain',
  'entry',
  'exit',
  'scroll',
];
const RANGE_PROPERTIES = [
  'animationRange',
  'animationRangeStart',
  'animationRangeEnd',
  'timelineTriggerActivationRange',
  'timelineTriggerActivationRangeEnd',
  'timelineTriggerActivationRangeStart',
  'timelineTriggerActiveRange',
  'timelineTriggerActiveRangeEnd',
  'timelineTriggerActiveRangeStart',
];

const integerAtLeast = (min: number): Matcher =>
  alt(
    term((node) => isIntegerNode(node) && node.token[4].value >= min),
    numberMath,
    varRef,
  );

const progress = alt(
  term((node) => {
    const value = numericValue(node);
    return isNumberNode(node) && value !== null && value >= 0 && value <= 1;
  }),
  numberMath,
  varRef,
);

const num = alt(numberOrVar, numberMath);
const pct = alt(percentage, percentageMath, varRef);

const cubicBezier = fn(
  ['cubic-bezier'],
  alt(varRef, seq(progress, comma(), num, comma(), progress, comma(), num)),
);

const linearStop = alt(
  seq(
    num,
    rep(then('any', pct), 0, 2, (_, pos) => [pos]),
  ),
  seq(pct, opt(then('any', pct)), then('any', num)),
);
const linearEasing = fn(['linear'], alt(varRef, list(linearStop, comma())));

const steps = fn(
  ['steps'],
  alt(
    varRef,
    seq(
      integerAtLeast(1),
      opt(
        seq(
          comma(),
          keywordOrVar('jump-start', 'jump-end', 'jump-both', 'start', 'end'),
        ),
      ),
    ),
    seq(integerAtLeast(2), comma(), keyword('jump-none')),
  ),
);

const easing = alt(
  keyword(...EASINGS),
  cubicBezier,
  linearEasing,
  steps,
  varRef,
);

const commaList = (item: Matcher): Validator => grammar(list(item, comma()));

type LayerCheck = (
  items: ValueNode[],
  source: string,
  layerCount: number,
  hasVar: boolean,
) => boolean;

const shorthandLayers =
  (check: LayerCheck): Validator =>
  (value) => {
    const layers = splitByComma(value.nodes);
    return layers.every((layer) => {
      const filled = layer.filter((node) => !isWhitespace(node));
      if (!filled.some(isVar))
        return (
          filled.length > 0 && check(filled, value.source, layers.length, false)
        );
      const runs: ValueNode[][] = [[]];
      for (const node of filled) {
        if (isVar(node)) runs.push([]);
        else runs[runs.length - 1].push(node);
      }
      return runs.every((run) => check(run, value.source, layers.length, true));
    });
  };

const matches =
  (matcher: Matcher) =>
  (node: ValueNode, source: string): boolean =>
    matchesNodes(matcher, source, [node]);

const isTime = matches(alt(time, timeMath));
const isEasing = matches(easing);
const isIterationCount = matches(
  alt(nonNegative(number), numberMath, keyword('infinite')),
);

const isName = (node: ValueNode): boolean => {
  const name = identValue(node)?.toLowerCase();
  return (
    name !== undefined && name !== 'default' && !globalValues.includes(name)
  );
};

const transition = shorthandLayers((items, source, layerCount, hasVar) => {
  const used = new Set<string>();
  let times = 0;
  const claim = (slot: string) => !used.has(slot) && !!used.add(slot);
  return items.every((node) => {
    if (isTime(node, source)) {
      if (times === 0 && !hasVar && (numericValue(node) ?? 0) < 0) return false;
      return ++times <= 2;
    }
    if (isEasing(node, source) && claim('easing')) return true;
    if (isIdent(node, 'normal', 'allow-discrete') && claim('behavior'))
      return true;
    if (!isName(node) || (isIdent(node, 'none') && layerCount > 1))
      return false;
    return claim('property');
  });
});

const KEYWORD_SLOTS: [string, string[]][] = [
  ['direction', ['normal', 'reverse', 'alternate', 'alternate-reverse']],
  ['fill', ['none', 'forwards', 'backwards', 'both']],
  ['play', ['running', 'paused']],
];

const animation = shorthandLayers((items, source, _, hasVar) => {
  const used = new Set<string>();
  let times = 0;
  const claim = (slot: string) => !used.has(slot) && !!used.add(slot);
  return items.every((node) => {
    if (isTime(node, source) || (times === 0 && isIdent(node, 'auto'))) {
      if (times === 0 && !hasVar && (numericValue(node) ?? 0) < 0) return false;
      return ++times <= 2;
    }
    if (isEasing(node, source) && claim('easing')) return true;
    if (isIterationCount(node, source) && claim('iteration')) return true;
    for (const [slot, words] of KEYWORD_SLOTS) {
      if (isIdent(node, ...words) && claim(slot)) return true;
    }
    return (isName(node) || isStringNode(node)) && claim('name');
  });
});

const range = (key: string): Validator => {
  const lvp = lengthValue(key);
  const bound = alt(
    keyword(
      'normal',
      ...(key.startsWith('timelineTriggerActiveRange') ? ['auto'] : []),
    ),
    lvp,
    seq(keyword(...RANGE_NAMES), opt(then('any', lvp))),
  );
  const segment = key.endsWith('Range')
    ? seq(bound, opt(then('any', bound)))
    : bound;
  return commaList(segment);
};

const interestItem = alt(keyword('normal'), time, timeMath, varRef);

export const animationValidators: Record<string, () => Validator> = {
  transition: () => transition,
  animation: () => animation,
  animationTimingFunction: () => commaList(easing),
  transitionTimingFunction: () => commaList(easing),
  animationIterationCount: () =>
    commaList(
      alt(nonNegative(number), numberMath, varRef, keyword('infinite')),
    ),
  animationPlayState: () => commaList(keywordOrVar('paused', 'running')),
  animationFillMode: () =>
    commaList(keywordOrVar('none', 'forwards', 'backwards', 'both')),
  animationDirection: () =>
    commaList(
      keywordOrVar('normal', 'reverse', 'alternate', 'alternate-reverse'),
    ),
  ...Object.fromEntries(RANGE_PROPERTIES.map((key) => [key, () => range(key)])),
  ...Object.fromEntries(
    (
      [
        ['animationDelay', time],
        ['animationDuration', alt(nonNegative(time), keyword('auto'))],
        ['transitionDelay', time],
        ['transitionDuration', nonNegative(time)],
      ] as const
    ).map(([key, item]) => [
      key,
      () => grammar(list(alt(item, timeMath, varRef), comma())),
    ]),
  ),
  interestDelay: () =>
    grammar(seq(interestItem, opt(then('any', interestItem)))),
  interestDelayStart: () => grammar(interestItem),
  interestDelayEnd: () => grammar(interestItem),
};
