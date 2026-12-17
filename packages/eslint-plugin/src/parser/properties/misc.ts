import { identValue, type ValueNode } from '..';
import { validData } from '../../util/validData';
import { color } from '../color';
import {
  alt,
  comma,
  list,
  opt,
  rep,
  spaced,
  seq,
  slash,
  term,
  then,
  ws,
} from '../grammar';
import {
  fnWithContent,
  gradient,
  image,
  imageSet,
  keyword,
  keywordOrVar,
  numberOrVar,
  string,
  url,
  varRef,
} from '../primitives';
import {
  dashedIdentListProperties,
  globalValues,
  imageSourceProperties,
  keywordListProperties,
  maskImageProperties,
  singleColorProperties,
} from './groups';
import { grammar, wordsOf, type Validator } from './shared';

const CURSORS = [
  'auto',
  'default',
  'none',
  'context-menu',
  'help',
  'pointer',
  'progress',
  'wait',
  'cell',
  'crosshair',
  'text',
  'vertical-text',
  'alias',
  'copy',
  'move',
  'no-drop',
  'not-allowed',
  'grab',
  'grabbing',
  'e-resize',
  'n-resize',
  'ne-resize',
  'nw-resize',
  's-resize',
  'se-resize',
  'sw-resize',
  'w-resize',
  'ew-resize',
  'ns-resize',
  'nesw-resize',
  'nwse-resize',
  'col-resize',
  'row-resize',
  'all-scroll',
  'zoom-in',
  'zoom-out',
];

export const ANY_VALUE_PROPERTIES = [
  'animationName',
  'animationTimeline',
  'counterIncrement',
  'counterReset',
  'counterSet',
  'font',
  'fontFamily',
  'gridArea',
  'gridColumn',
  'gridColumnEnd',
  'gridColumnStart',
  'gridRow',
  'gridRowEnd',
  'gridRowStart',
  'listStyleType',
  'listStyle',
  'transitionProperty',
  'transition',
  'viewTransitionName',
  'willChange',
  'animation',
  'animationTrigger',
  'borderShape',
  'caret',
  'container',
  'linkParameters',
  'positionTry',
  'positionTryFallbacks',
  'scrollSnapPointsX',
  'scrollSnapPointsY',
  'scrollTimeline',
  'timelineTrigger',
  'viewTimeline',
];

const LINE_TERMINATORS = ['\n', '\r', '\u2028', '\u2029'];

const anyValue: Validator = ({ source }) =>
  source.length > 0 && !LINE_TERMINATORS.some((char) => source.includes(char));

const isDashedIdent = (node: ValueNode): boolean => {
  const name = identValue(node);
  return name !== null && name.startsWith('--') && name.length > 2;
};

const isCustomIdent = (node: ValueNode): boolean => {
  const name = identValue(node);
  return name !== null && !name.startsWith('--');
};

const dashedIdent = term(isDashedIdent);
const customIdent = term(isCustomIdent);

const cursor = (): Validator => {
  const cursorKeyword = keywordOrVar(...CURSORS);
  const hotspot = alt(spaced('any', numberOrVar, numberOrVar), varRef);
  const cursorImage = seq(
    alt(url, imageSet, varRef),
    opt(then('any', hotspot)),
  );
  return grammar(
    alt(cursorKeyword, seq(list(cursorImage, comma()), comma(), cursorKeyword)),
  );
};

const content = (): Validator => {
  const counter = fnWithContent('attr', 'counter', 'counters');
  const item = alt(
    url,
    gradient,
    imageSet,
    counter,
    string,
    keyword('open-quote', 'close-quote', 'no-open-quote', 'no-close-quote'),
    varRef,
  );
  const altItem = alt(string, counter, varRef);
  return grammar(
    seq(
      rep(item, 1, Infinity, ws('opt')),
      opt(seq(slash(), rep(altItem, 1, Infinity, ws('opt')))),
    ),
  );
};

const identList = (key: string): Validator => {
  const reserved = new Set([
    ...globalValues,
    'default',
    'none',
    ...(key === 'containerName' ? ['and', 'or', 'not'] : []),
  ]);
  const matches = grammar(
    rep(alt(dashedIdent, customIdent, varRef), 1, Infinity),
  );
  return (value) => {
    if (!matches(value)) return false;
    const words = wordsOf(value, true);
    return (
      !!words && !words.keys.some((word) => word !== null && reserved.has(word))
    );
  };
};

const keywordList = (key: string): Validator =>
  grammar(list(alt(keyword(...validData[key]), varRef), comma()));

const each = (
  keys: readonly string[],
  build: (key: string) => Validator,
): Record<string, () => Validator> =>
  Object.fromEntries(keys.map((key) => [key, () => build(key)]));

export const miscValidators: Record<string, () => Validator> = {
  ...each(ANY_VALUE_PROPERTIES, () => anyValue),
  ...each(singleColorProperties, () => grammar(color)),
  ...each(imageSourceProperties, () => grammar(image)),
  ...each(maskImageProperties, () =>
    grammar(list(alt(image, keyword('none'), varRef), comma())),
  ),
  ...each(dashedIdentListProperties, () =>
    grammar(list(alt(dashedIdent, varRef), comma())),
  ),
  ...each(keywordListProperties, keywordList),
  cursor,
  content,
  containerName: () => identList('containerName'),
  viewTransitionClass: () => identList('viewTransitionClass'),
  page: () => grammar(alt(customIdent, varRef)),
  viewTransitionGroup: () => grammar(alt(customIdent, varRef)),
  positionAnchor: () => grammar(alt(dashedIdent, varRef)),
  timelineTriggerSource: () => grammar(alt(dashedIdent, varRef)),
};
