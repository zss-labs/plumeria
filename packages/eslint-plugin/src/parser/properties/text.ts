import { color, isColorNode } from '../color';
import {
  alt,
  comma,
  list,
  matchesNodes,
  opt,
  rep,
  seq,
  spaced,
  term,
  then,
  unordered,
  ws,
} from '../grammar';
import { isWhitespace } from '..';
import { validData } from '../../util/validData';
import { lengthPercentageMath, numberMath, percentageMath } from '../math';
import {
  containsVar,
  fn,
  isIntegerNode,
  isVar,
  keyword,
  keywordOrVar,
  length,
  nonNegative,
  numberOrVar,
  percentage,
  string,
  varRef,
  varSpan,
} from '../primitives';
import { lengthValue } from './length';
import { grammar, wordsOf, type Validator } from './shared';

const EMPHASIS_FILL = ['filled', 'open'];
const EMPHASIS_SHAPE = ['dot', 'circle', 'double-circle', 'triangle', 'sesame'];
const DECORATION_LINES = new Set([
  'underline',
  'overline',
  'line-through',
  'blink',
]);
const DECORATION_SINGLE_LINES = new Set([
  'none',
  'spelling-error',
  'grammar-error',
]);
const DECORATION_STYLES = new Set([
  'solid',
  'double',
  'dotted',
  'dashed',
  'wavy',
]);

const ALIGNMENT_BASELINES = [
  'baseline',
  'text-bottom',
  'alphabetic',
  'ideographic',
  'middle',
  'central',
  'mathematical',
  'text-top',
];

const fill = keywordOrVar(...EMPHASIS_FILL);
const shape = keywordOrVar(...EMPHASIS_SHAPE);
const emphasisStyle = alt(
  seq(fill, opt(then('any', shape))),
  seq(shape, opt(then('any', fill))),
  string,
  keyword('none'),
);

const decorationThickness = alt(
  keyword('auto', 'from-font', 'thin', 'medium', 'thick'),
  length,
  percentage,
  lengthPercentageMath,
);

const textDecoration: Validator = (value) => {
  const words = wordsOf(value, true);
  const seen = new Set<string>();
  let lineCount = 0;
  for (const [index, node] of words.nodes.entries()) {
    if (isVar(node)) continue;
    const key = words.keys[index];
    let group: string;
    if (key !== null && DECORATION_LINES.has(key)) {
      const previous = words.nodes[index - 1];
      if (
        lineCount > 0 &&
        !isVar(previous) &&
        !DECORATION_LINES.has(words.keys[index - 1] ?? '')
      )
        return false;
      group = key;
      lineCount++;
    } else if (key !== null && DECORATION_SINGLE_LINES.has(key)) {
      group = 'line';
    } else if (key !== null && DECORATION_STYLES.has(key)) {
      group = 'style';
    } else if (matchesNodes(decorationThickness, value.source, [node])) {
      group = 'thickness';
    } else if (isColorNode(node, value.source)) {
      group = 'color';
    } else {
      return false;
    }
    if (seen.has(group)) return false;
    seen.add(group);
  }
  return !(seen.has('line') && lineCount > 0);
};

const textDecorationLine: Validator = (value) => {
  const words = wordsOf(value);
  if (!words || !words.nodes.length) return false;
  const used = new Set<string>();
  return words.nodes.every((node, index) => {
    if (isVar(node)) return true;
    const key = words.keys[index];
    if (key === null || !DECORATION_LINES.has(key) || used.has(key))
      return false;
    used.add(key);
    return true;
  });
};

const textShadow = (): Validator => {
  const lvp = lengthValue('textShadow');
  const offsets = alt(
    seq(spaced('any', lvp, lvp), opt(then('any', nonNegative(lvp)))),
    varSpan(lvp, 3),
  );
  const shadow = unordered([color, offsets], 1, ws('any'), [1]);
  return grammar(alt(list(shadow, comma()), keyword('none')));
};

export const textValidators: Record<string, () => Validator> = {
  textEmphasis: () =>
    grammar(
      alt(
        seq(emphasisStyle, opt(then('any', color))),
        seq(color, opt(then('any', emphasisStyle))),
      ),
    ),
  textEmphasisStyle: () => grammar(alt(unordered([fill, shape], 2), string)),
  textDecorationThickness: () => grammar(alt(decorationThickness, varRef)),
  textAutospaceSize: () => grammar(alt(nonNegative(numberOrVar), numberMath)),
  textWrap: () =>
    grammar(
      unordered([
        keywordOrVar(...validData.textWrapMode),
        keywordOrVar(...validData.textWrapStyle),
      ]),
    ),
  textTransform: () =>
    grammar(
      unordered([
        keywordOrVar('capitalize', 'uppercase', 'lowercase'),
        keywordOrVar('full-width'),
        keywordOrVar('full-size-kana'),
      ]),
    ),
  textUnderlinePosition: () =>
    grammar(
      unordered([
        keywordOrVar('from-font', 'under'),
        keywordOrVar('left', 'right'),
      ]),
    ),
  textOverflow: () =>
    grammar(
      rep(
        alt(
          keywordOrVar('clip', 'ellipsis', 'fade'),
          string,
          fn(
            ['fade'],
            alt(
              nonNegative(alt(length, percentage)),
              lengthPercentageMath,
              varRef,
            ),
          ),
        ),
        1,
        2,
      ),
    ),
  textSizeAdjust: () =>
    grammar(alt(nonNegative(percentage), percentageMath, varRef)),
  rubyPosition: () =>
    grammar(unordered([keyword('alternate'), keyword('over', 'under')])),
  textCombineUpright: () =>
    grammar(
      seq(
        keyword('digits'),
        then(
          'any',
          term(
            (node) =>
              isIntegerNode(node) &&
              node.token[4].value >= 2 &&
              node.token[4].value <= 4,
          ),
        ),
      ),
    ),
  textAlign: () => grammar(alt(keyword('justify-all'), string)),
  textJustify: () =>
    grammar(
      unordered([
        keyword('auto', 'none', 'inter-word', 'inter-character', 'ruby'),
        keyword('no-compress'),
      ]),
    ),
  textSpacingTrim: () =>
    grammar(
      alt(
        keyword('trim-both', 'trim-all', 'auto'),
        unordered([
          keyword('trim-start', 'space-start', 'space-first'),
          keyword('trim-adjacent', 'space-adjacent'),
          keyword('trim-end', 'space-end', 'allow-end'),
        ]),
      ),
    ),
  initialLetterAlign: () => {
    const base = keyword('alphabetic', 'ideographic', 'hanging', 'leading');
    return grammar(
      alt(seq(keyword('border-box'), opt(then('any', base))), base),
    );
  },
  verticalAlign: () =>
    grammar(
      unordered([
        keyword('first', 'last'),
        keyword(...ALIGNMENT_BASELINES),
        alt(
          lengthValue('verticalAlign'),
          percentage,
          lengthPercentageMath,
          keyword('sub', 'super', 'top', 'center', 'bottom'),
        ),
      ]),
    ),
  textEmphasisPosition: () => {
    const overUnder = keywordOrVar('over', 'under');
    const leftRight = keywordOrVar('left', 'right');
    return grammar(
      alt(
        spaced('any', overUnder, leftRight),
        spaced('any', leftRight, overUnder),
      ),
    );
  },
  textShadow,
  textIndent: () =>
    grammar(
      unordered(
        [
          lengthValue('textIndent'),
          keywordOrVar('hanging'),
          keywordOrVar('each-line'),
        ],
        1,
        ws(),
        [0],
      ),
    ),
  whiteSpace: () =>
    grammar(
      unordered([
        keywordOrVar(...validData.whiteSpaceCollapse),
        keywordOrVar('wrap', 'nowrap'),
        alt(
          keyword('none'),
          varRef,
          unordered([
            keyword('discard-before'),
            keyword('discard-after'),
            keyword('discard-inner'),
          ]),
        ),
      ]),
    ),
  textDecorationLine: () => textDecorationLine,
  textDecoration: () => textDecoration,
  hangingPunctuation: () =>
    grammar(
      unordered([
        keywordOrVar('first'),
        keywordOrVar('force-end', 'allow-end'),
        keywordOrVar('last'),
      ]),
    ),
  quotes: () => {
    const base = grammar(rep(alt(string, varRef), 1, Infinity, ws()));
    return (value) =>
      base(value) &&
      (containsVar(value.nodes) ||
        value.nodes.filter((node) => !isWhitespace(node)).length % 2 === 0);
  },
};
