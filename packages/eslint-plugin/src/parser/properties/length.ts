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
import {
  anchor,
  anchorSize,
  calcSize,
  lengthMath,
  lengthMathWith,
  lengthPercentageMath,
  numberMath,
} from '../math';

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

  const lengthFunctions = [
    ...(insetProperties.includes(key) ? ['anchor'] : []),
    ...(anchorSizeProperties.includes(key) ? ['anchor-size'] : []),
  ];
  const withPercentage = lengthPercentage.includes(key);
  const matchers: Matcher[] = [length, varRef];
  if (withPercentage) matchers.push(percentage);
  matchers.push(
    lengthFunctions.length
      ? lengthMathWith(lengthFunctions)
      : withPercentage
        ? lengthPercentageMath
        : lengthMath,
  );
  if (FIT_CONTENT_PROPERTIES.has(key)) matchers.push(fitContent, calcSize);
  if (NUMBER_PROPERTIES.has(key)) matchers.push(number, numberMath);
  if (keywords.length) matchers.push(keyword(...keywords));
  if (insetProperties.includes(key)) matchers.push(anchor);
  if (anchorSizeProperties.includes(key)) matchers.push(anchorSize);

  const matcher = alt(...matchers);
  cache.set(key, matcher);
  return matcher;
}
