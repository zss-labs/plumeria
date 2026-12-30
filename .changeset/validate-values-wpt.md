---
'@plumeria/core': minor
'@plumeria/eslint-plugin': minor
---

- Feat: Accept the keywords of cssdefs 1.4, such as `grid-lanes`, `chain`, `base-select` and `oblique-only`, in the types and in `validate-values`.
- Fix: Accept valid CSS that `validate-values` rejected, such as `alpha()`, system colors, `flow-start`, `sibling-index()` and `revert-rule`.
- Fix: Report invalid values that `validate-values` missed in `fontFamily`, `animationName`, `transitionProperty`, `positionTryFallbacks`, `maskPosition`, `flex`, `textDecoration`, `textFit` and `imageResolution`.
