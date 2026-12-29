import { TokenType, type ValueNode } from '.';
import {
  COLOR_NAMES,
  HUE_INTERPOLATION,
  INTERPOLATION_COLOR_SPACES,
  PREDEFINED_COLOR_SPACES,
} from './data/colors';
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
  ws,
  type Matcher,
} from './grammar';
import { angleMath, numberMath, percentageMath } from './math';
import {
  angle,
  isIdent,
  isPercentageNode,
  keyword,
  math,
  number,
  numericValue,
  percentage,
  varRef,
} from './primitives';

const HEX_LENGTHS = new Set([3, 4, 6, 8]);

const isHexColor = (node: ValueNode): boolean => {
  if (node.kind !== 'token' || node.token[0] !== TokenType.Hash) return false;
  const digits = node.token[4].value;
  if (!HEX_LENGTHS.has(digits.length)) return false;
  for (const char of digits.toLowerCase()) {
    if (!((char >= '0' && char <= '9') || (char >= 'a' && char <= 'f')))
      return false;
  }
  return true;
};

const isNamedColor = (node: ValueNode): boolean =>
  node.kind === 'token' &&
  node.token[0] === TokenType.Ident &&
  COLOR_NAMES.has(node.token[4].value.toLowerCase());

const none = keyword('none');
const channel = alt(
  number,
  percentage,
  varRef,
  numberMath,
  percentageMath,
  none,
);
const hue = alt(number, angle, varRef, numberMath, angleMath, none);
const alpha = alt(number, percentage, varRef, numberMath, percentageMath, none);

const withAlpha = (...channels: Matcher[]): Matcher =>
  seq(spaced('any', ...channels), opt(seq(slash(), alpha)));

const legacyNumber = alt(number, varRef, numberMath);
const legacyPercentage = alt(percentage, varRef, percentageMath);
const legacyHue = alt(number, angle, varRef, numberMath, angleMath);
const legacyAlpha = alt(number, percentage, varRef, numberMath, percentageMath);

const withLegacyAlpha = (...channels: Matcher[]): Matcher =>
  seq(
    ...channels.flatMap((matcher, i) => (i ? [comma(), matcher] : [matcher])),
    opt(seq(comma(), legacyAlpha)),
  );

const relativeChannels = (...names: string[]): Matcher => {
  const value = (hue: boolean) =>
    alt(
      keyword(...names, 'alpha'),
      number,
      percentage,
      ...(hue ? [angle] : []),
      varRef,
      math,
      numberMath,
      none,
    );
  return seq(
    spaced('any', ...names.map((name) => value(name === 'h'))),
    opt(seq(slash(), value(false))),
  );
};

const XYZ_SPACES = ['xyz', 'xyz-d50', 'xyz-d65'];

const customChannel = alt(
  term((node) => isIdent(node)),
  number,
  percentage,
  varRef,
  math,
  numberMath,
);

const relativeSpace = alt(
  seq(keyword(...XYZ_SPACES), then('any', relativeChannels('x', 'y', 'z'))),
  seq(
    term(
      (node) =>
        node.kind === 'token' &&
        node.token[0] === TokenType.Ident &&
        PREDEFINED_COLOR_SPACES.has(node.token[4].value.toLowerCase()) &&
        !XYZ_SPACES.includes(node.token[4].value.toLowerCase()),
    ),
    then('any', relativeChannels('r', 'g', 'b')),
  ),
  seq(
    term(
      (node) =>
        node.kind === 'token' &&
        node.token[0] === TokenType.Ident &&
        node.token[4].value.startsWith('--'),
    ),
    then(
      'any',
      seq(
        rep(customChannel, 1, Infinity, ws()),
        opt(seq(slash(), customChannel)),
      ),
    ),
  ),
);

const relative = (...names: string[]): Matcher =>
  seq(from, then('any', color), then('any', relativeChannels(...names)));

const from = keyword('from');

const predefinedSpace = term(
  (node) =>
    node.kind === 'token' &&
    node.token[0] === TokenType.Ident &&
    PREDEFINED_COLOR_SPACES.has(node.token[4].value.toLowerCase()),
);

const customSpace = term(
  (node) =>
    node.kind === 'token' &&
    node.token[0] === TokenType.Ident &&
    node.token[4].value.startsWith('--') &&
    node.token[4].value.length > 2,
);

const POLAR_COLOR_SPACES = new Set(['hsl', 'hwb', 'lch', 'oklch']);

const colorSpace = term(
  (node) =>
    node.kind === 'token' &&
    node.token[0] === TokenType.Ident &&
    INTERPOLATION_COLOR_SPACES.has(node.token[4].value.toLowerCase()),
);

const polarColorSpace = term(
  (node) =>
    node.kind === 'token' &&
    node.token[0] === TokenType.Ident &&
    POLAR_COLOR_SPACES.has(node.token[4].value.toLowerCase()),
);

export const interpolation = seq(
  keyword('in'),
  then(
    'any',
    alt(
      colorSpace,
      seq(
        polarColorSpace,
        then('any', keyword(...HUE_INTERPOLATION)),
        then('any', keyword('hue')),
      ),
    ),
  ),
);

const mixPercentage = alt(
  term((node) => {
    const value = numericValue(node);
    return (
      isPercentageNode(node) && value !== null && value >= 0 && value <= 100
    );
  }),
  percentageMath,
  varRef,
);

const cmykComponent = alt(
  number,
  percentage,
  varRef,
  numberMath,
  percentageMath,
  none,
);
const legacyCmyk = alt(number, varRef, numberMath);

const colorFunctions: Record<string, () => Matcher> = {
  rgb: () =>
    alt(
      withAlpha(channel, channel, channel),
      withLegacyAlpha(legacyNumber, legacyNumber, legacyNumber),
      withLegacyAlpha(legacyPercentage, legacyPercentage, legacyPercentage),
      relative('r', 'g', 'b'),
    ),
  hsl: () =>
    alt(
      withAlpha(hue, channel, channel),
      withLegacyAlpha(legacyHue, legacyPercentage, legacyPercentage),
      relative('h', 's', 'l'),
    ),
  hwb: () => alt(withAlpha(hue, channel, channel), relative('h', 'w', 'b')),
  lab: () => alt(withAlpha(channel, channel, channel), relative('l', 'a', 'b')),
  lch: () => alt(withAlpha(channel, channel, hue), relative('l', 'c', 'h')),
  color: () =>
    alt(
      seq(predefinedSpace, then('any', withAlpha(channel, channel, channel))),
      seq(
        customSpace,
        then(
          'any',
          seq(rep(channel, 1, Infinity, ws()), opt(seq(slash(), alpha))),
        ),
      ),
      seq(from, then('any', color), then('any', relativeSpace)),
    ),
  'color-mix': () => {
    const component = alt(
      color,
      spaced('any', color, mixPercentage),
      spaced('any', mixPercentage, color),
    );
    return seq(opt(seq(interpolation, comma())), list(component, comma(), 2));
  },
  'light-dark': () => seq(color, comma(), color),
  'contrast-color': () => color,
  alpha: () =>
    seq(from, then('any', color), slash(), alt(alpha, keyword('alpha'), math)),
  'device-cmyk': () =>
    alt(
      withAlpha(cmykComponent, cmykComponent, cmykComponent, cmykComponent),
      seq(
        legacyCmyk,
        comma(),
        legacyCmyk,
        comma(),
        legacyCmyk,
        comma(),
        legacyCmyk,
      ),
    ),
};

const aliases: Record<string, string> = {
  rgba: 'rgb',
  hsla: 'hsl',
  oklab: 'lab',
  oklch: 'lch',
};

const grammarCache = new Map<string, Matcher>();

const functionGrammar = (name: string): Matcher | null => {
  const key = aliases[name] ?? name;
  const build = colorFunctions[key];
  if (!build) return null;
  let grammar = grammarCache.get(key);
  if (!grammar) {
    grammar = build();
    grammarCache.set(key, grammar);
  }
  return grammar;
};

export const isColorFunctionName = (name: string): boolean =>
  (aliases[name] ?? name) in colorFunctions;

export function isColorNode(node: ValueNode, source: string): boolean {
  if (node.kind !== 'function') return isHexColor(node) || isNamedColor(node);
  if (node.name === 'var') return true;
  const grammar = functionGrammar(node.name);
  return (
    grammar !== null &&
    matchesNodes(grammar, source, node.children, { edges: true })
  );
}

export const color: Matcher = term((node, input) =>
  isColorNode(node, input.source),
);
