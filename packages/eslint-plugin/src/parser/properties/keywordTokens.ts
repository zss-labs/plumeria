import { validData } from '../../util/validData';
import { mathCategory } from '../math';
import {
  isPercentageNode,
  isResolutionNode,
  isVar,
  numericValue,
} from '../primitives';
import type { ValueNode } from '..';
import { wordsOf, type Validator } from './shared';

interface KeywordTokenRule {
  max: number;
  repeat?: boolean;
  standalone?: string[];
  exclusive?: string[][];
  keywords?: string[];
  pattern?: (node: ValueNode) => boolean;
  check?: (tokens: string[]) => boolean;
}

const stripPrefix = (token: string, prefix: string): string =>
  token.startsWith(prefix) ? token.slice(prefix.length) : token;

const isStartOrEnd = (token: string): boolean =>
  token === 'start' || token === 'end';

function positionAreaAxis(token: string): string {
  const rest = stripPrefix(token, 'span-');
  const self = stripPrefix(rest, 'self-');
  if (self.startsWith('block-') && isStartOrEnd(self.slice(6))) return 'block';
  if (self.startsWith('inline-') && isStartOrEnd(self.slice(7)))
    return 'inline';
  if (rest === 'left' || rest === 'right') return 'x';
  if (rest === 'top' || rest === 'bottom') return 'y';
  for (const axis of ['x', 'y']) {
    if (rest.startsWith(`${axis}-`)) return axis;
  }
  return isStartOrEnd(self) ? 'generic' : 'any';
}

function isPositionArea(tokens: string[]): boolean {
  const axes = tokens.map(positionAreaAxis);
  if (axes.includes('any')) return true;
  const pair = axes.sort().join(' ');
  return (
    pair === 'x y' || pair === 'block inline' || pair === 'generic generic'
  );
}

const TEXT_EDGE_OVER = ['text', 'cap', 'ex', 'ideographic', 'ideographic-ink'];
const TEXT_EDGE_UNDER = [
  'text',
  'alphabetic',
  'ideographic',
  'ideographic-ink',
];
const TEXT_BOX_TRIMS = ['none', 'trim-start', 'trim-end', 'trim-both'];

function isTextEdge(tokens: string[]): boolean {
  if (tokens.length === 1) {
    return ['auto', 'text', 'ideographic', 'ideographic-ink'].includes(
      tokens[0],
    );
  }
  return (
    tokens.length === 2 &&
    TEXT_EDGE_OVER.includes(tokens[0]) &&
    TEXT_EDGE_UNDER.includes(tokens[1])
  );
}

function isTextBox(tokens: string[]): boolean {
  const trims = tokens.filter((token) => TEXT_BOX_TRIMS.includes(token));
  if (trims.length > 1) return false;
  if (trims.length === 0) return isTextEdge(tokens);
  const index = tokens.indexOf(trims[0]);
  if (index !== 0 && index !== tokens.length - 1) return false;
  return isTextEdge(tokens.filter((_, i) => i !== index));
}

const TEXT_FIT_TYPES = ['none', 'grow', 'shrink'];
const TEXT_FIT_TARGETS = ['consistent', 'per-line', 'per-line-all'];

function isTextFit(tokens: string[]): boolean {
  const [type, ...rest] = tokens;
  const target = rest.findIndex((token) => TEXT_FIT_TARGETS.includes(token));
  return TEXT_FIT_TYPES.includes(type) && target < 1;
}

const rules: Record<string, KeywordTokenRule> = {
  imageResolution: {
    max: 3,
    keywords: ['snap'],
    pattern: (node) =>
      (isResolutionNode(node) && (numericValue(node) ?? 0) >= 0) ||
      ['resolution', 'any'].includes(mathCategory(node, true) ?? ''),
    check: (tokens) =>
      tokens.some((token) => token !== 'snap') &&
      (tokens.length < 3 || tokens[1] !== 'snap'),
  },
  masonryAutoFlow: {
    max: 2,
    exclusive: [
      ['pack', 'next'],
      ['definite-first', 'ordered'],
    ],
  },
  positionArea: {
    max: 2,
    repeat: true,
    standalone: ['none'],
    check: isPositionArea,
  },
  positionVisibility: {
    max: 3,
    standalone: ['always'],
    exclusive: [
      ['anchors-valid', 'anchor-valid'],
      ['anchors-visible', 'anchor-visible'],
    ],
  },
  speakAs: {
    max: 3,
    standalone: ['normal'],
    exclusive: [['literal-punctuation', 'no-punctuation']],
  },
  textAutospace: {
    max: 4,
    standalone: ['normal', 'no-autospace', 'auto'],
    exclusive: [['insert', 'replace']],
  },
  textDecorationSkipSpaces: { max: 2, standalone: ['none', 'all'] },
  textBox: {
    max: 3,
    repeat: true,
    standalone: ['normal'],
    keywords: ['cap', 'ex', 'alphabetic'],
    check: isTextBox,
  },
  textBoxEdge: {
    max: 2,
    repeat: true,
    keywords: ['cap', 'ex', 'alphabetic'],
    check: isTextEdge,
  },
  textDecorationSkip: {
    max: 5,
    standalone: ['none', 'auto'],
    exclusive: [
      ['spaces', 'leading-spaces'],
      ['spaces', 'trailing-spaces'],
    ],
  },
  textFit: {
    max: 3,
    standalone: ['none'],
    keywords: ['consistent', 'per-line', 'per-line-all'],
    exclusive: [
      ['grow', 'shrink'],
      ['consistent', 'per-line', 'per-line-all'],
    ],
    pattern: isPercentageNode,
    check: isTextFit,
  },
  whiteSpaceTrim: { max: 3, standalone: ['none'] },
};

function keywordTokens(key: string, rule: KeywordTokenRule): Validator {
  const keywords = new Set([
    ...validData[key].map((value) => value.toLowerCase()),
    ...(rule.keywords ?? []),
  ]);
  return (value) => {
    const words = wordsOf(value, true);
    if (!words.nodes.length) return false;
    const tokens = words.nodes.map(
      (node, index) =>
        words.keys[index] ?? value.source.slice(node.start, node.end),
    );
    if (tokens.length > rule.max) return false;
    if (!rule.repeat && new Set(tokens).size !== tokens.length) return false;
    let patternCount = 0;
    let hasVar = false;
    for (const [index, node] of words.nodes.entries()) {
      if (words.keys[index] !== null && keywords.has(tokens[index])) continue;
      if (isVar(node)) hasVar = true;
      else if (rule.pattern?.(node)) patternCount++;
      else return false;
    }
    if (hasVar) return true;
    if (patternCount > 1) return false;
    if (
      tokens.length > 1 &&
      tokens.some((token) => rule.standalone?.includes(token))
    )
      return false;
    if (
      rule.exclusive?.some(
        (group) => tokens.filter((token) => group.includes(token)).length > 1,
      )
    )
      return false;
    return rule.check ? rule.check(tokens) : true;
  };
}

export const keywordTokenValidators: Record<string, () => Validator> =
  Object.fromEntries(
    Object.entries(rules).map(([key, rule]) => [
      key,
      () => keywordTokens(key, rule),
    ]),
  );
