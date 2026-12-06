---
'@plumeria/compiler': minor
'@plumeria/eslint-plugin': minor
'@plumeria/utils': minor
---

- Feat: Normalize each declaration through Lightning CSS before naming its atomic class, so equal values share one class.
- Feat: Reject !important at build time.
- Feat: Add the no-use-important rule to the ESLint plugin and enable it as an error in the recommended config.
- Update: Pin lightningcss to 1.33.0 in @plumeria/utils to match the compiler.
- Update: Bump zss-engine to 3.6.0.
