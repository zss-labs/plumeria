import {
  alt,
  comma,
  list,
  opt,
  rep,
  seq,
  spaced,
  term,
  then,
  unordered,
  ws,
  type Matcher,
} from '../grammar';
import { identValue, TokenType, type ValueNode } from '..';
import { interpolation } from '../color';
import {
  angleOrVar,
  fn,
  fnWithContent,
  integer,
  isVar,
  keyword,
  keywordOrVar,
  numberOrVar,
  percentage,
  string,
  varRef,
} from '../primitives';
import { grammar, keyOf, wordsOf, type Validator } from './shared';

const FEATURE_TAGS = new Set([
  'aalt',
  'abvf',
  'abvm',
  'abvs',
  'afrc',
  'akhn',
  'apkn',
  'blwf',
  'blwm',
  'blws',
  'calt',
  'case',
  'ccmp',
  'cfar',
  'chws',
  'cjct',
  'clig',
  'cpct',
  'cpsp',
  'cswh',
  'curs',
  'c2pc',
  'c2sc',
  'dist',
  'dlig',
  'dnom',
  'dtls',
  'expt',
  'falt',
  'fin2',
  'fin3',
  'fina',
  'flac',
  'frac',
  'fwid',
  'half',
  'haln',
  'hist',
  'hkna',
  'hlig',
  'hojo',
  'hwid',
  'init',
  'isol',
  'ital',
  'jalt',
  'jp78',
  'jp83',
  'jp90',
  'jp04',
  'kern',
  'lfbd',
  'liga',
  'ljmo',
  'lnum',
  'locl',
  'ltra',
  'ltrm',
  'mark',
  'med2',
  'medi',
  'mgrk',
  'mkmk',
  'mset',
  'nalt',
  'nlck',
  'nukt',
  'numr',
  'onum',
  'ordn',
  'ornm',
  'palt',
  'pcap',
  'pkna',
  'pnum',
  'pref',
  'pres',
  'pstf',
  'psts',
  'pwid',
  'qwid',
  'rand',
  'rclt',
  'rkrf',
  'rlig',
  'rphf',
  'rtbd',
  'rtla',
  'rtlm',
  'ruby',
  'rvrn',
  'salt',
  'sinf',
  'size',
  'smcp',
  'smpl',
  'ssty',
  'stch',
  'subs',
  'sups',
  'swsh',
  'titl',
  'tjmo',
  'tnam',
  'tnum',
  'trad',
  'twid',
  'unic',
  'valt',
  'vapk',
  'vatu',
  'vchw',
  'vert',
  'vhal',
  'vjmo',
  'vkna',
  'vkrn',
  'vpal',
  'vrt2',
  'vrtr',
  'zero',
]);

const twoDigits = (text: string, min: number, max: number): boolean => {
  if (text.length !== 2) return false;
  const value = Number(text);
  return (
    [...text].every((char) => char >= '0' && char <= '9') &&
    value >= min &&
    value <= max
  );
};

const isFeatureTag = (tag: string): boolean =>
  FEATURE_TAGS.has(tag) ||
  (tag.startsWith('cv') && twoDigits(tag.slice(2), 1, 99)) ||
  (tag.startsWith('ss') && twoDigits(tag.slice(2), 1, 20));

const stringValue = (node: ValueNode): string | null =>
  node.kind === 'token' && node.token[0] === TokenType.String
    ? node.token[4].value
    : null;

const featureTag = alt(
  term((node) => {
    const tag = stringValue(node);
    return tag !== null && isFeatureTag(tag.toLowerCase());
  }),
  varRef,
);

const axisTag = alt(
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

const notation = alt(
  fnWithContent(
    'stylistic',
    'styleset',
    'character-variant',
    'swash',
    'ornaments',
    'annotation',
  ),
  varRef,
);

const LIGATURE_GROUPS = [
  ['common-ligatures', 'no-common-ligatures'],
  ['discretionary-ligatures', 'no-discretionary-ligatures'],
  ['historical-ligatures', 'no-historical-ligatures'],
  ['contextual', 'no-contextual'],
];
const NUMERIC_VALUES = [
  'lining-nums',
  'oldstyle-nums',
  'proportional-nums',
  'tabular-nums',
  'diagonal-fractions',
  'stacked-fractions',
  'normal',
  'ordinal',
  'slashed-zero',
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
const VARIANT_KEYWORDS = [
  ...LIGATURE_GROUPS.flat(),
  'small-caps',
  'all-small-caps',
  'petite-caps',
  'all-petite-caps',
  'unicase',
  'titling-caps',
  'historical-forms',
  'lining-nums',
  'oldstyle-nums',
  'proportional-nums',
  'tabular-nums',
  'diagonal-fractions',
  'stacked-fractions',
  'normal',
  'ordinal',
  'slashed-zero',
  ...EAST_ASIAN_VARIANTS,
  ...EAST_ASIAN_WIDTHS,
  'ruby',
  'sub',
  'super',
  'text',
  'emoji',
  'unicode',
];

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
  const amount = alt(numberOrVar, keyword('from-font'));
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
const paletteComponent = seq(
  paletteColor,
  opt(then('any', alt(percentage, varRef))),
);
const paletteMix: Matcher = fn(
  ['palette-mix'],
  seq(interpolation, comma(), paletteComponent, comma(), paletteComponent),
);

export const fontValidators: Record<string, () => Validator> = {
  fontFeatureSettings: () =>
    grammar(
      list(
        seq(
          featureTag,
          opt(then('any', alt(integer, keywordOrVar('on', 'off')))),
        ),
        comma(),
      ),
    ),
  fontVariant: () => {
    const atom = alt(keywordOrVar(...VARIANT_KEYWORDS), notation);
    return grammar(alt(keyword('normal', 'none'), rep(atom, 1, Infinity)));
  },
  fontVariationSettings: () =>
    grammar(list(spaced('any', axisTag, numberOrVar), comma())),
  fontVariantNumeric: () => uniqueKeywords(NUMERIC_VALUES),
  fontVariantLigatures: () =>
    grammar(
      unordered(
        LIGATURE_GROUPS.map((group) => keywordOrVar(...group)),
        1,
        ws('space'),
      ),
    ),
  fontVariantEastAsian: () => eastAsian,
  fontVariantAlternates: () =>
    grammar(
      alt(
        rep(notation, 1, 6),
        seq(
          rep(seq(notation, ws('any')), 0, 6, (_, pos) => [pos]),
          keywordOrVar('historical-forms'),
          rep(then('any', notation), 0, 6, (_, pos) => [pos]),
        ),
      ),
    ),
  fontSynthesis: () =>
    uniqueKeywords(['weight', 'style', 'small-caps', 'position']),
  fontStyle: () => {
    const item = alt(keyword('oblique'), angleOrVar);
    return grammar(seq(item, opt(then('any', item))));
  },
  fontPalette: () => grammar(alt(paletteColor, paletteMix)),
  fontSizeAdjust,
  fontLanguageOverride: () => grammar(string),
  hyphenateCharacter: () => grammar(string),
};
