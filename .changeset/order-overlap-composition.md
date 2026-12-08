---
'@plumeria/compiler': minor
'@plumeria/eslint-plugin': minor
'@plumeria/utils': minor
---

- Feat: Compare styles composed in one css.use() call in no-order-dependent-overlap.
- Feat: Compare styles a component receives through props with its own styles, and two received props passed by one call, in no-order-dependent-overlap.
- Feat: Add includePropStyles to scanAll to return each prop entry's style, call site, guards and key choices.
- Fix: Pass a const alias of a css.create style to a component through the styling prop instead of compiling it to className.
- Fix: Treat border-image as a longhand of border.
- Update: Turn off expand-border-shorthands in the build lint and leave border unexpanded.
- Update: Bump zss-engine to 3.6.1.
