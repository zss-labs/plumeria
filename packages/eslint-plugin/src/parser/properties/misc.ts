import { identValue, isWhitespace, splitByComma, type ValueNode } from '..';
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
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import { gradient, image, imageSet } from '../image';
import { lengthPercentageMath, numberMath } from '../math';
import {
  fn,
  fnWithContent,
  integer,
  isIdent,
  isIntegerNode,
  keyword,
  keywordOrVar,
  length,
  numberOrVar,
  percentage,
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
import { keywordTokenValidators } from './keywordTokens';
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

const anyValue: Validator = ({ source, nodes }) =>
  source.length > 0 &&
  splitByComma(nodes).every((part) => part.some((node) => !isWhitespace(node)));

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

const isNamedIdent = (node: ValueNode): boolean => {
  const name = identValue(node)?.toLowerCase();
  return (
    name !== undefined &&
    name !== 'default' &&
    !globalValues.includes(name) &&
    (!name.startsWith('--') || name.length > 2)
  );
};

const namedIdent = term(isNamedIdent);

const cursor = (): Validator => {
  const cursorKeyword = keywordOrVar(...CURSORS);
  const coordinate = alt(numberOrVar, numberMath);
  const hotspot = alt(spaced('any', coordinate, coordinate), varRef);
  const picture = alt(url, imageSet, varRef);
  const scheme = alt(picture, keyword('none'));
  const cursorImage = seq(
    alt(picture, fn(['light-dark'], seq(scheme, comma(), scheme))),
    opt(then('any', hotspot)),
  );
  return grammar(
    alt(cursorKeyword, seq(list(cursorImage, comma()), comma(), cursorKeyword)),
  );
};

const content = (): Validator => {
  const counterName = alt(
    term((node) => isNamedIdent(node) && !isIdent(node, 'none')),
    varRef,
  );
  const counterStyle = alt(
    term((node) => identValue(node) !== null),
    fnWithContent('symbols'),
    varRef,
  );
  const styleArg = opt(seq(comma(), counterStyle));
  const counter = alt(
    fnWithContent('attr'),
    fn(['counter'], seq(counterName, styleArg)),
    fn(['counters'], seq(counterName, comma(), alt(string, varRef), styleArg)),
  );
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
    return !words.keys.some((word) => word !== null && reserved.has(word));
  };
};

const integerValue = alt(integer, numberMath, varRef);
const counterName = term(
  (node) => isNamedIdent(node) && !isIdent(node, 'none'),
);
const counters = (key: string): Validator =>
  grammar(
    rep(
      seq(
        alt(
          counterName,
          ...(key === 'counterReset' ? [fn(['reversed'], counterName)] : []),
          varRef,
        ),
        opt(then('any', integerValue)),
      ),
      1,
      Infinity,
    ),
  );

const gridIdent = term(
  (node) => isNamedIdent(node) && !isIdent(node, 'span', 'auto'),
);
const gridLine = alt(
  keyword('auto'),
  unordered(
    [
      alt(
        term((node) => isIntegerNode(node) && node.token[4].value !== 0),
        numberMath,
        varRef,
      ),
      gridIdent,
    ],
    1,
    ws(),
    [0],
  ),
  gridIdent,
  unordered(
    [
      keyword('span'),
      unordered([
        alt(
          term((node) => isIntegerNode(node) && node.token[4].value >= 1),
          numberMath,
          varRef,
        ),
        gridIdent,
      ]),
    ],
    2,
  ),
);
const gridPlacement = (max: number): Validator =>
  grammar(rep(gridLine, 1, max, slash()));

const timelineAxis = keywordOrVar('block', 'inline', 'x', 'y');
const timelineName = alt(dashedIdent, keyword('none'), varRef);

const containerName = term(
  (node) => isNamedIdent(node) && !isIdent(node, 'none', 'and', 'or', 'not'),
);

const keywordList = (key: string): Validator =>
  grammar(list(alt(keyword(...validData[key]), varRef), comma()));

const each = (
  keys: readonly string[],
  build: (key: string) => Validator,
): Record<string, () => Validator> =>
  Object.fromEntries(keys.map((key) => [key, () => build(key)]));

export const miscValidators: Record<string, () => Validator> = {
  ...each(ANY_VALUE_PROPERTIES, () => anyValue),
  ...each(singleColorProperties, (key) =>
    grammar(
      key === 'borderBlockColor' || key === 'borderInlineColor'
        ? rep(color, 1, 2)
        : key === 'columnRuleColor' ||
            key === 'rowRuleColor' ||
            key === 'ruleColor'
          ? list(color, comma())
          : color,
    ),
  ),
  ...each(imageSourceProperties, () => grammar(image)),
  ...each(maskImageProperties, () =>
    grammar(list(alt(image, keyword('none'), varRef), comma())),
  ),
  ...each(dashedIdentListProperties, (key) =>
    grammar(
      list(
        alt(
          dashedIdent,
          varRef,
          ...(key === 'scrollTimelineName' || key === 'viewTimelineName'
            ? [keyword('none')]
            : []),
        ),
        comma(),
      ),
    ),
  ),
  colorScheme: () => {
    const scheme = term(
      (node) => isNamedIdent(node) && !isIdent(node, 'normal', 'only'),
    );
    const schemes = rep(alt(scheme, varRef), 1, Infinity);
    const only = keyword('only');
    return grammar(
      alt(schemes, spaced('any', only, schemes), spaced('any', schemes, only)),
    );
  },
  ...each(keywordListProperties, keywordList),
  cursor,
  content,
  counterIncrement: () => counters('counterIncrement'),
  counterReset: () => counters('counterReset'),
  counterSet: () => counters('counterSet'),
  ...each(
    [
      'gridColumn',
      'gridColumnEnd',
      'gridColumnStart',
      'gridRow',
      'gridRowEnd',
      'gridRowStart',
    ],
    (key) =>
      gridPlacement(key.endsWith('Start') || key.endsWith('End') ? 1 : 2),
  ),
  gridArea: () => gridPlacement(4),
  viewTransitionName: () => grammar(alt(namedIdent, varRef)),
  willChange: () =>
    grammar(
      list(
        alt(
          term(
            (node) =>
              isNamedIdent(node) &&
              !isIdent(node, 'auto', 'will-change', 'none', 'all'),
          ),
          varRef,
        ),
        comma(),
      ),
    ),
  listStyle: () =>
    grammar(
      unordered([
        keywordOrVar('inside', 'outside'),
        alt(image, keyword('none'), varRef),
        alt(
          term(
            (node) => isNamedIdent(node) && !isIdent(node, 'inside', 'outside'),
          ),
          string,
          fnWithContent('symbols'),
          varRef,
        ),
      ]),
    ),
  caret: () =>
    grammar(
      unordered([
        alt(keyword('auto'), color),
        keywordOrVar('auto', 'manual'),
        keywordOrVar('auto', 'bar', 'block', 'underscore'),
      ]),
    ),
  positionTry: () => {
    const order = keyword(
      'normal',
      'most-width',
      'most-height',
      'most-block-size',
      'most-inline-size',
    );
    const tactic = unordered([
      keyword('flip-block'),
      keyword('flip-inline'),
      keyword('flip-start'),
      keyword('flip-x'),
      keyword('flip-y'),
    ]);
    const positionArea = keywordTokenValidators.positionArea();
    const areaWords = rep(
      keyword(...validData.positionArea.filter((word) => word !== 'none')),
      1,
      2,
    );
    const area: Matcher = (input, pos) =>
      areaWords(input, pos).filter(
        (end) =>
          end - pos === 1 ||
          positionArea({
            source: input.source,
            nodes: input.items.slice(pos, end).map((item) => item.node),
            balanced: true,
          }),
      );
    const fallbacks = alt(
      keyword('none'),
      list(alt(unordered([alt(dashedIdent, varRef), tactic]), area), comma()),
    );
    return grammar(seq(opt(seq(order, ws())), fallbacks));
  },
  listStyleType: () =>
    grammar(alt(namedIdent, string, fnWithContent('symbols'), varRef)),
  scrollTimeline: () =>
    grammar(list(seq(timelineName, opt(then('any', timelineAxis))), comma())),
  viewTimeline: () =>
    grammar(
      list(
        seq(
          timelineName,
          opt(
            then(
              'any',
              unordered([
                timelineAxis,
                rep(
                  alt(
                    keyword('auto'),
                    length,
                    percentage,
                    lengthPercentageMath,
                    varRef,
                  ),
                  1,
                  2,
                ),
              ]),
            ),
          ),
        ),
        comma(),
      ),
    ),
  container: () =>
    grammar(
      seq(
        alt(keyword('none'), rep(alt(containerName, varRef), 1, Infinity)),
        opt(
          seq(
            slash(),
            alt(
              keywordOrVar('normal'),
              unordered([
                keywordOrVar('size', 'inline-size'),
                keyword('scroll-state'),
              ]),
            ),
          ),
        ),
      ),
    ),
  containerName: () => identList('containerName'),
  viewTransitionClass: () => identList('viewTransitionClass'),
  page: () => grammar(alt(namedIdent, varRef)),
  viewTransitionGroup: () => grammar(alt(namedIdent, varRef)),
  positionAnchor: () => grammar(alt(dashedIdent, varRef)),
  timelineTriggerSource: () =>
    grammar(
      list(
        alt(
          keyword('none', 'auto'),
          rep(alt(dashedIdent, fn(['scroll', 'view']), varRef), 1, Infinity),
        ),
        comma(),
      ),
    ),
};
