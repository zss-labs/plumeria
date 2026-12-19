---
'@plumeria/eslint-plugin': minor
---

- Fix: Check the type of CSS math expressions against each property in `validate-values`.
- Fix: Report negative sizes, out-of-range numbers, and non-integer JavaScript numbers where CSS requires an integer.
- Fix: Validate `gridTemplate` and `grid` axes, auto-flow order and named areas.
- Fix: Check `@plumeria/core` calls made before the import, through a `__proto__` alias, or through `styled` bracket keys.
- Fix: Report BigInt, RegExp and non-finite literals, and `;` or `!` in `var()` fallbacks.
- Fix: Accept valid combinations in text, alignment, transform, easing and image orientation properties.
