import { alt, type Matcher } from '../grammar';
import {
  fn,
  keyword,
  length,
  nonNegative,
  number,
  percentage,
  varRef,
} from '../primitives';
import { lengthMath, lengthPercentageMath, numberMath } from '../math';

export const fitContent = fn(
  ['fit-content'],
  alt(nonNegative(alt(length, percentage)), lengthPercentageMath, varRef),
);
import {
  anchorSizeProperties,
  borderWidthProperties,
  insetProperties,
  lengthPercentage,
} from './groups';

const AUTO_PROPERTIES = new Set([
  'borderImageWidth',
  'margin',
  'inset',
  'backgroundSize',
  'marginBlock',
  'marginInline',
  'scrollPaddingBlock',
  'scrollPaddingInline',
  'insetBlock',
  'insetInline',
]);

const NUMBER_PROPERTIES = new Set([
  'borderImageWidth',
  'borderImageOutset',
  'lineHeight',
  'strokeDashoffset',
  'strokeWidth',
  'tabSize',
]);

const FIT_CONTENT_PROPERTIES = new Set([
  'width',
  'maxWidth',
  'minWidth',
  'height',
  'maxHeight',
  'minHeight',
  'flexBasis',
  'blockSize',
  'inlineSize',
  'minInlineSize',
  'maxInlineSize',
  'minBlockSize',
  'maxBlockSize',
]);

const KEYWORDS: Record<string, string[]> = {
  backgroundPositionY: ['top', 'center', 'bottom'],
  backgroundPositionX: ['left', 'center', 'right'],
  backgroundPosition: ['top', 'bottom', 'center', 'left', 'right'],
  backgroundSize: ['cover', 'contain'],
  gap: ['normal'],
  gridGap: ['normal'],
};

const cache = new Map<string, Matcher>();

export function lengthValue(key: string): Matcher {
  const cached = cache.get(key);
  if (cached) return cached;

  const keywords = [...(KEYWORDS[key] ?? [])];
  if (AUTO_PROPERTIES.has(key)) keywords.push('auto');
  if (borderWidthProperties.includes(key))
    keywords.push('thin', 'medium', 'thick');

  const matchers: Matcher[] = [length, varRef];
  if (lengthPercentage.includes(key))
    matchers.push(percentage, lengthPercentageMath);
  else matchers.push(lengthMath);
  if (FIT_CONTENT_PROPERTIES.has(key)) matchers.push(fitContent);
  if (NUMBER_PROPERTIES.has(key)) matchers.push(number, numberMath);
  if (keywords.length) matchers.push(keyword(...keywords));
  if (insetProperties.includes(key)) matchers.push(fn(['anchor']));
  if (anchorSizeProperties.includes(key)) matchers.push(fn(['anchor-size']));

  const matcher = alt(...matchers);
  cache.set(key, matcher);
  return matcher;
}
