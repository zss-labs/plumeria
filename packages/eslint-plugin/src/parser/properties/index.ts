import type { ValueNode } from '..';
import { alignmentValidators } from './alignment';
import { animationValidators } from './animation';
import { backgroundValidators } from './background';
import { borderValidators } from './border';
import { cornerValidators } from './corner';
import { effectValidators } from './effects';
import { fontValidators } from './font';
import { gridValidators } from './grid';
import { nonNegativeProperties } from './groups';
import { keywordTokenValidators } from './keywordTokens';
import { layoutValidators } from './layout';
import { maskValidators } from './mask';
import { miscValidators } from './misc';
import { numericGroupValidators, numericValidators } from './numeric';
import { numericValue } from '../primitives';
import { shapeValidators } from './shape';
import { textValidators } from './text';
import { transformValidators } from './transform';
import type { Validator } from './shared';

const factories: Record<string, () => Validator> = {
  ...numericGroupValidators,
  ...borderValidators,
  ...miscValidators,
  ...numericValidators,
  ...cornerValidators,
  ...keywordTokenValidators,
  ...layoutValidators,
  ...alignmentValidators,
  ...backgroundValidators,
  ...maskValidators,
  ...textValidators,
  ...fontValidators,
  ...gridValidators,
  ...animationValidators,
  ...shapeValidators,
  ...effectValidators,
  ...transformValidators,
};

const hasTopLevelNegative = (source: string, nodes: ValueNode[]): boolean =>
  nodes.some(
    (node) => numericValue(node) !== null && source[node.start] === '-',
  );

const cache = new Map<string, Validator | null>();

export function getValidator(key: string): Validator | null {
  if (cache.has(key)) return cache.get(key)!;
  const factory = Object.prototype.hasOwnProperty.call(factories, key)
    ? factories[key]
    : undefined;
  let validator = factory ? factory() : null;
  if (validator && nonNegativeProperties.has(key)) {
    const base = validator;
    validator = (value) =>
      !hasTopLevelNegative(value.source, value.nodes) && base(value);
  }
  cache.set(key, validator);
  return validator;
}

export type { Validator } from './shared';
