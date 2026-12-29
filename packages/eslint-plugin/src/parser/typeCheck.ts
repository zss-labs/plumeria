import { typeGrammar } from './data/typeGrammar';

type GrammarNode =
  | ['t', string[]]
  | ['r', string]
  | ['?' | '|' | '>' | '||' | '&&', ...GrammarNode[]]
  | ['*', GrammarNode, min: number, max: number, comma: number];

type TypeGrammar = {
  source: string;
  shared: Record<string, string[]>;
  grammar: Record<string, GrammarNode>;
  properties: Record<string, [node: string, alone: string[]]>;
  functions: string[];
  nonNegative: string[];
  integerOnly: string[];
};

type Words = {
  literals: Set<string>;
  patterns: { before: string; isNumber: boolean; after: string }[];
  shared: string[];
};

const load = () => {
  const data = JSON.parse(typeGrammar) as TypeGrammar;
  return {
    ...data,
    functions: new Set(data.functions),
    nonNegative: new Set(data.nonNegative),
    integerOnly: new Set(data.integerOnly),
  };
};
let loaded: ReturnType<typeof load> | undefined;
const data = () => (loaded ??= load());

const GLOBALS = new Set([
  'initial',
  'inherit',
  'unset',
  'revert',
  'revert-layer',
]);
const LETTERS = 'abcdefghijklmnopqrstuvwxyz_';
const ASCII = [
  ...LETTERS,
  ...LETTERS.toUpperCase(),
  ...'0123456789.+#%,/[]!$&*:;<=>?@^`{|}~)\\\r\f',
];
const DIGITS = [...'0123456789.'];
const HEX_DIGITS = [...'0123456789abcdef'];
const HEX_LENGTHS = [3, 4, 6, 8];
const HEX_ENDS = [' ', ',', '/', '!', '\n', '\t'];
const MULTIPLE = [' ', ',', '/', '['];
const VALUE_BREAKS = [' ', ',', '/'];
const NAME_BREAKS = [' ', ',', '/', '*', '(', ')'];
const LINE_SPACES = ['\n', '\t'];
const QUOTES = ['"', "'"];
const FALLBACKS = ['\\', '/*', '--', '-webkit-', '-moz-', '-ms-'];
const IMPORTANT = '!important';

const includesAny = (text: string, parts: string[]): boolean =>
  parts.some((part) => text.includes(part));

const compiled = new WeakMap<string[], Words>();

const compile = (words: string[]): Words => {
  const known = compiled.get(words);
  if (known) return known;
  const result: Words = { literals: new Set(), patterns: [], shared: [] };
  for (const word of words) {
    const isNumber = word.includes('${n}');
    if (word.startsWith('&')) result.shared.push(word.slice(1));
    else if (isNumber || word.includes('${s}')) {
      const [before, after] = word.split(isNumber ? '${n}' : '${s}');
      result.patterns.push({ before, isNumber, after });
    } else result.literals.add(word);
  }
  compiled.set(words, result);
  return result;
};

const isNumeric = (text: string): boolean =>
  text !== '' && Number.isFinite(Number(text));

const matchesWord = (words: string[], word: string): boolean => {
  const { literals, patterns, shared } = compile(words);
  return (
    literals.has(word) ||
    patterns.some(
      ({ before, isNumber, after }) =>
        word.length >= before.length + after.length &&
        word.startsWith(before) &&
        word.endsWith(after) &&
        (!isNumber ||
          isNumeric(word.slice(before.length, word.length - after.length))),
    ) ||
    shared.some((name) => matchesWord(data().shared[name], word))
  );
};

const unique = (ends: number[]): number[] => [...new Set(ends)];

const unordered = (
  terms: GrammarNode[],
  tokens: string[],
  start: number,
  needsAll: boolean,
): number[] => {
  const ends = new Set<number>();
  const seen = new Set<string>();
  const visit = (used: number, count: number, at: number) => {
    const state = `${used} ${at}`;
    if (seen.has(state)) return;
    seen.add(state);
    if (needsAll ? count === terms.length : count > 0) ends.add(at);
    terms.forEach((term, index) => {
      if (used & (1 << index)) return;
      for (const end of endsOf(term, tokens, at))
        if (needsAll || end !== at) visit(used | (1 << index), count + 1, end);
    });
  };
  visit(0, 0, start);
  return [...ends];
};

const repeated = (
  [, term, min, max, comma]: Extract<GrammarNode, ['*', ...unknown[]]>,
  tokens: string[],
  start: number,
): number[] => {
  const ends = new Set<number>(min === 0 ? [start] : []);
  let current = [start];
  for (let count = 1; current.length > 0 && !(max && count > max); count++) {
    const next = current.flatMap((at) => {
      if (comma && count > 1 && tokens[at] !== ',') return [];
      const from = comma && count > 1 ? at + 1 : at;
      return endsOf(term, tokens, from).filter((end) => end !== from);
    });
    current = unique(next);
    if (count >= min) current.forEach((end) => ends.add(end));
  }
  return [...ends];
};

function endsOf(node: GrammarNode, tokens: string[], start: number): number[] {
  switch (node[0]) {
    case 't':
      return start < tokens.length && matchesWord(node[1], tokens[start])
        ? [start + 1]
        : [];
    case 'r':
      return endsOf(data().grammar[node[1]], tokens, start);
    case '*':
      return repeated(node, tokens, start);
  }
  const [kind, ...terms] = node;
  switch (kind) {
    case '?':
      return unique([start, ...endsOf(terms[0], tokens, start)]);
    case '|':
      return unique(terms.flatMap((term) => endsOf(term, tokens, start)));
    case '>':
      return terms.reduce(
        (starts, term) =>
          unique(starts.flatMap((at) => endsOf(term, tokens, at))),
        [start],
      );
    default:
      return unordered(terms, tokens, start, kind === '&&');
  }
}

const pad = (value: string, mark: string): string =>
  value.split(mark).join(` ${mark} `);

const padBrackets = (value: string): string =>
  value.includes('[') ? pad(pad(value, '['), ']') : value;

const tokensOf = (value: string): string[] =>
  padBrackets(pad(pad(value, ','), '/'))
    .split(' ')
    .filter((token) => token !== '');

const matchesGrammar = (key: string, value: string): boolean => {
  const [node, alone] = data().properties[key];
  if (!includesAny(value, MULTIPLE)) return matchesWord(alone, value);
  const tokens = tokensOf(value);
  if (tokens.length > 1 && tokens.some((token) => GLOBALS.has(token)))
    return false;
  return endsOf(['r', node], tokens, 0).includes(tokens.length);
};

const lastWord = (text: string): string =>
  text.slice(
    Math.max(...NAME_BREAKS.map((mark) => text.lastIndexOf(mark))) + 1,
  );

const hasKnownFunctions = (value: string): boolean => {
  const parts = value.split('(');
  for (const part of parts.slice(0, -1)) {
    const name = lastWord(part.toLowerCase());
    if (name === 'url' || name === 'src') return true;
    if (name !== '' && !name.startsWith('-') && !data().functions.has(name))
      return false;
  }
  return true;
};

const isHexRun = (text: string): boolean => {
  const chars = [...text];
  const end = chars.findIndex((char) => !HEX_DIGITS.includes(char));
  return end === -1
    ? HEX_LENGTHS.includes(chars.length)
    : HEX_LENGTHS.includes(end) && HEX_ENDS.includes(chars[end]);
};

const hasValidHex = (value: string): boolean => {
  const start = value.indexOf('#');
  if (start === -1) return true;
  const rest = value.slice(start + 1);
  return isHexRun(rest) && hasValidHex(rest);
};

const hasNegative = (value: string): boolean =>
  DIGITS.some(
    (digit) =>
      value.startsWith(`-${digit}`) ||
      VALUE_BREAKS.some((mark) => value.includes(`${mark}-${digit}`)),
  );

const hasFraction = (value: string): boolean =>
  DIGITS.some((digit) => value.includes(`.${digit}`));

const isInRange = (key: string, value: string): boolean =>
  !(data().nonNegative.has(key) && hasNegative(value)) &&
  !(data().integerOnly.has(key) && hasFraction(value));

const spaced = (value: string): string =>
  LINE_SPACES.reduce((text, space) => text.split(space).join(' '), value);

const isAcceptedText = (key: string, value: string): boolean => {
  if (includesAny(value, QUOTES)) return true;
  if (value.includes('(')) return hasKnownFunctions(value);
  if (!isInRange(key, value)) return false;
  const lower = value.toLowerCase();
  if (!hasValidHex(lower)) return false;
  if (matchesGrammar(key, lower)) return true;
  if (value.endsWith(IMPORTANT))
    return isAcceptedText(key, value.slice(0, -IMPORTANT.length));
  if (includesAny(value, LINE_SPACES))
    return isAcceptedText(key, spaced(value));
  return (
    includesAny(value, FALLBACKS) || GLOBALS.has(tokensOf(lower).join(' '))
  );
};

const startsWithAscii = (token: string): boolean =>
  token === '-' ||
  token.startsWith('--') ||
  ASCII.includes(token.startsWith('-') ? token[1] : token[0]);

const isAcceptedName = (key: string, value: string): boolean => {
  const tokens = tokensOf(spaced(value));
  if (tokens.every(startsWithAscii)) return false;
  const names = tokens.map((token) => (startsWithAscii(token) ? token : 'a'));
  return isAcceptedText(key, names.join(' '));
};

export const typeGrammarSource = (): string => data().source;

export const typesAccept = (key: string, value: string | number): boolean => {
  if (!Object.hasOwn(data().properties, key)) return true;
  return typeof value === 'number'
    ? isInRange(key, String(value))
    : isAcceptedText(key, value) || isAcceptedName(key, value);
};
