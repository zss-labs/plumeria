import { customPropsRequireImport } from './rules/custom-props-require-import';
import { expandBorderShorthands } from './rules/expand-border-shorthands';
import { noCombinator } from './rules/no-combinator';
import { noDestructure } from './rules/no-destructure';
import { noInlineObject } from './rules/no-inline-object';
import { noInnerCall } from './rules/no-inner-call';
import { noInvalidSelector } from './rules/no-invalid-selector';
import { noLogicalProperties } from './rules/no-logical-properties';
import { noMixedStylingProps } from './rules/no-mixed-styling-props';
import { noMutableBinding } from './rules/no-mutable-binding';
import { noPhysicalProperties } from './rules/no-physical-properties';
import { noStylePropRelay } from './rules/no-style-prop-relay';
import { noOrderDependentOverlap } from './rules/no-order-dependent-overlap';
import { noUnknownCssProperties } from './rules/no-unknown-css-properties';
import { noUnresolvedComposition } from './rules/no-unresolved-composition';
import { noUnusedKeys } from './rules/no-unused-keys';
import { noUseInJsx } from './rules/no-use-in-jsx';
import { noUseImportant } from './rules/no-use-important';
import { sortProperties } from './rules/sort-properties';
import { formatProperties } from './rules/format-properties';
import { validateValues } from './rules/validate-values';
import { validatePseudos } from './rules/validate-pseudos';
import { validateAtRules } from './rules/validate-at-rules';

import type { Linter, Rule } from 'eslint';

type Rules = Record<string, Rule.RuleModule>;
type Configs = {
  recommended: Linter.Config;
};

const rules: Rules = {
  'custom-props-require-import': customPropsRequireImport,
  'expand-border-shorthands': expandBorderShorthands,
  'no-combinator': noCombinator,
  'no-destructure': noDestructure,
  'no-inline-object': noInlineObject,
  'no-inner-call': noInnerCall,
  'no-invalid-selector': noInvalidSelector,
  'no-logical-properties': noLogicalProperties,
  'no-mixed-styling-props': noMixedStylingProps,
  'no-mutable-binding': noMutableBinding,
  'no-physical-properties': noPhysicalProperties,
  'no-order-dependent-overlap': noOrderDependentOverlap,
  'no-style-prop-relay': noStylePropRelay,
  'no-unknown-css-properties': noUnknownCssProperties,
  'no-unused-keys': noUnusedKeys,
  'no-unresolved-composition': noUnresolvedComposition,
  'no-use-in-jsx': noUseInJsx,
  'no-use-important': noUseImportant,
  'sort-properties': sortProperties,
  'format-properties': formatProperties,
  'validate-values': validateValues,
  'validate-pseudos': validatePseudos,
  'validate-at-rules': validateAtRules,
};

const configs: Configs = {
  recommended: {
    plugins: {
      '@plumeria': {
        rules,
      },
    },
    rules: {
      '@plumeria/custom-props-require-import': 'error',
      '@plumeria/expand-border-shorthands': 'warn',
      '@plumeria/no-combinator': 'error',
      '@plumeria/no-destructure': 'error',
      '@plumeria/no-inline-object': 'error',
      '@plumeria/no-inner-call': 'error',
      '@plumeria/no-invalid-selector': 'error',
      '@plumeria/no-mixed-styling-props': 'error',
      '@plumeria/no-mutable-binding': 'warn',
      '@plumeria/no-order-dependent-overlap': 'warn',
      '@plumeria/no-style-prop-relay': 'error',
      '@plumeria/no-unknown-css-properties': 'error',
      '@plumeria/no-unused-keys': 'warn',
      '@plumeria/no-unresolved-composition': 'warn',
      '@plumeria/no-use-important': 'error',
      '@plumeria/sort-properties': 'warn',
      '@plumeria/format-properties': 'warn',
      '@plumeria/validate-values': 'warn',
      '@plumeria/validate-pseudos': 'warn',
      '@plumeria/validate-at-rules': 'warn',
    },
  },
};

const plugin: {
  rules: Record<string, Rule.RuleModule>;
  configs: {
    recommended: Linter.Config;
  };
} = {
  rules,
  configs,
};

export = plugin;
