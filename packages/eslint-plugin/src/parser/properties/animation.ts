import {
  alt,
  comma,
  list,
  opt,
  rep,
  seq,
  term,
  then,
  type Matcher,
} from '../grammar';
import {
  fn,
  isIntegerNode,
  isNumberNode,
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

const range = (key: string): Validator => {
  const lvp = lengthValue(key);
  const bound = alt(
    keyword('normal'),
    lvp,
    seq(keyword(...RANGE_NAMES), opt(then('any', lvp))),
  );
  const segment = key.endsWith('Range')
    ? seq(bound, opt(then('any', bound)))
    : bound;
  return commaList(segment);
};

const interestItem = alt(keyword('normal'), time, varRef);

export const animationValidators: Record<string, () => Validator> = {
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
