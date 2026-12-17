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
  matchesNodes,
  opt,
  seq,
  slash,
  spaced,
  term,
  then,
  type Matcher,
} from './grammar';
import { angle, keyword, math, number, percentage, varRef } from './primitives';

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
const channel = alt(number, percentage, varRef, math, none);
const hue = alt(number, angle, varRef, math, none);
const alpha = alt(number, percentage, varRef, math, none);

const withAlpha = (...channels: Matcher[]): Matcher =>
  seq(spaced('any', ...channels), opt(seq(slash(), alpha)));

const withLegacyAlpha = (...channels: Matcher[]): Matcher =>
  seq(
    ...channels.flatMap((matcher, i) => (i ? [comma(), matcher] : [matcher])),
    opt(seq(comma(), alpha)),
  );

const isChannelKeyword = (node: ValueNode): boolean =>
  node.kind === 'token' &&
  node.token[0] === TokenType.Ident &&
  [...node.token[4].value.toLowerCase()].every(
    (char) => char >= 'a' && char <= 'z',
  );

const relativeChannel = alt(
  term(isChannelKeyword),
  number,
  percentage,
  angle,
  varRef,
  math,
);

const relativeChannels = withAlpha(
  relativeChannel,
  relativeChannel,
  relativeChannel,
);

const from = keyword('from');

const predefinedSpace = term(
  (node) =>
    node.kind === 'token' &&
    node.token[0] === TokenType.Ident &&
    (PREDEFINED_COLOR_SPACES.has(node.token[4].value.toLowerCase()) ||
      node.token[4].value.startsWith('--')),
);

export const interpolation = seq(
  keyword('in'),
  then(
    'any',
    term(
      (node) =>
        node.kind === 'token' &&
        node.token[0] === TokenType.Ident &&
        INTERPOLATION_COLOR_SPACES.has(node.token[4].value.toLowerCase()),
    ),
  ),
  opt(
    seq(
      then('any', keyword(...HUE_INTERPOLATION)),
      then('any', keyword('hue')),
    ),
  ),
);

const mixPercentage = alt(percentage, math, varRef);

const colorFunctions: Record<string, () => Matcher> = {
  rgb: () =>
    alt(
      withAlpha(channel, channel, channel),
      withLegacyAlpha(channel, channel, channel),
      seq(from, then('any', color), then('any', relativeChannels)),
    ),
  hsl: () =>
    alt(
      withAlpha(hue, channel, channel),
      withLegacyAlpha(hue, channel, channel),
      seq(from, then('any', color), then('any', relativeChannels)),
    ),
  hwb: () =>
    alt(
      withAlpha(hue, channel, channel),
      withLegacyAlpha(hue, channel, channel),
      seq(from, then('any', color), then('any', relativeChannels)),
    ),
  lab: () =>
    alt(
      withAlpha(channel, channel, channel),
      seq(from, then('any', color), then('any', relativeChannels)),
    ),
  lch: () =>
    alt(
      withAlpha(channel, channel, hue),
      seq(from, then('any', color), then('any', relativeChannels)),
    ),
  color: () =>
    alt(
      seq(
        predefinedSpace,
        then(
          'any',
          alt(
            withAlpha(channel, channel, channel),
            withLegacyAlpha(channel, channel, channel),
          ),
        ),
      ),
      seq(
        from,
        then('any', color),
        then('any', predefinedSpace),
        then('any', relativeChannels),
      ),
    ),
  'color-mix': () => {
    const component = alt(
      color,
      spaced('any', color, mixPercentage),
      spaced('any', mixPercentage, color),
    );
    return seq(interpolation, comma(), component, comma(), component);
  },
  'light-dark': () => seq(color, comma(), color),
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
