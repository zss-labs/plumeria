---
'@plumeria/compiler': minor
'@plumeria/core': minor
'@plumeria/eslint-plugin': minor
---

- Update: Bump cssdefs to 1.2.0, adding the corner shorthands and removing textDecorationSkipSpaces.
- Update: Recognize the corner shorthands and drop textDecorationSkipSpaces in no-unknown-css-properties and validate-values.
- Feat: Order the corner shorthands above border-radius, corner-shape and the side corner shapes in the atomic cascade.
- Fix: Reject negative radii for border-radius, its longhands and the corner shorthands in validate-values.
