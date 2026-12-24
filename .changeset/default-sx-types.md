---
'@plumeria/compiler': minor
'@plumeria/core': minor
'@plumeria/init': minor
---

- Feat: Type the `sx` prop on React elements without a `plumeria.d.ts`, and rename it through `Register`.
- Update: `init` writes `plumeria.d.ts` only when the styling prop is renamed.
- Perf: Scan files with many definitions in linear time instead of copying every earlier definition for each one.
- Perf: Declare the API as functions so TypeScript checks files with many `css.create` calls faster.
