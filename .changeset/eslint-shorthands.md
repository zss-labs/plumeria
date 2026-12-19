---
'@plumeria/eslint-plugin': minor
'@plumeria/compiler': minor
---

- Feat: Validate the `font`, `transition`, `animation`, `listStyle`, `caret` and `positionTry` shorthands.
- Fix: Validate counters, grid placement, `willChange`, `container` and timeline values.
- Fix: Check color, gradient, image and basic shape functions against the spec.
- Fix: Check styles wrapped in `as const` or `satisfies`, computed keys, spreads and namespace `styled` calls.
- Fix: Allow JavaScript numbers for shorthands that become valid CSS once `px` is appended.
- Fix: Accept any four printable ASCII characters as a font feature tag.
- Fix: Keep `hyphenateLimitLines` unitless in the compiler.
