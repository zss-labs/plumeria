# @plumeria/migrate

## 22.22.0

### Minor Changes

- d2e7860: Bump version to 22.22.0

## 22.21.0

### Minor Changes

- b39590b: Bump version to 22.21.0

## 22.20.0

### Minor Changes

- 11bec91: Bump version to 22.20.0

## 22.19.0

### Minor Changes

- 00c2f01: - Feat: Convert styled-components one component at a time instead of leaving the whole file.
  - Feat: Read `import { styled } from 'styled-components'`.
  - Fix: Hold a styled component that is given a `className` or a prop that is not an HTML attribute.
  - Fix: Hold a styled component that a remaining style selects by tag.
  - Fix: Follow styled components through workspace package names and renamed re-exports.
  - Fix: Hold `!important` and constants imported from another file when writing `styled`.
  - Fix: Keep `import 'styled-components'` in files that extend its types.
  - Perf: Stop recounting lines and parsing files again on large projects.

## 22.18.0

### Minor Changes

- 67ab8f7: Bump version to 22.18.0

## 22.17.0

### Minor Changes

- acecbe6: Bump version to 22.17.0

## 22.16.0

### Minor Changes

- b02bb96: Bump version to 22.16.0

## 22.15.0

### Minor Changes

- da2c9e3: Bump version to 22.15.0

## 22.14.0

### Minor Changes

- 2f4afaa: Bump version to 22.14.0

## 22.13.0

### Minor Changes

- 42e08ce: Bump version to 22.13.0

## 22.12.0

### Minor Changes

- 4b01436: Bump version to 22.12.0

## 22.11.0

### Minor Changes

- c8141d9: Bump version to 22.11.0

## 22.10.0

### Minor Changes

- b208931: Bump version to 22.10.0

## 22.9.0

### Minor Changes

- bb0fefc: Bump version to 22.9.0

## 22.8.0

### Minor Changes

- 48abc27: Bump version to 22.8.0

## 22.7.7

### Patch Changes

- ab00d7f: Bump version to 22.7.7

## 22.7.6

### Patch Changes

- 067c7ce: Bump version to 22.7.6

## 22.7.5

### Patch Changes

- 927afdd: Bump version to 22.7.5

## 22.7.4

### Patch Changes

- ed96d12: Bump version to 22.7.4

## 22.7.3

### Patch Changes

- aa45302: Bump version to 22.7.3

## 22.7.2

### Patch Changes

- 9504c48: Bump version to 22.7.2

## 22.7.1

### Patch Changes

- d79fcfa: Bump version to 22.7.1

## 22.7.0

### Minor Changes

- ff9b990: Bump version to 22.7.0

## 22.6.1

### Patch Changes

- fb96adc: Bump version to 22.6.1

## 22.6.0

### Minor Changes

- 20afa9c: Bump version to 22.6.0

## 22.5.2

### Patch Changes

- 3059c50: Bump version to 22.5.2

## 22.5.1

### Patch Changes

- 32fdb15: Bump version to 22.5.1

## 22.5.0

### Minor Changes

- 1a60a58: Bump version to 22.5.0

## 22.4.3

### Patch Changes

- 4c7b121: Bump version to 22.4.3

## 22.4.2

### Patch Changes

- 4efe3f9: Bump version to 22.4.2

## 22.4.1

### Patch Changes

- 2bee8c2: Bump version to 22.4.1

## 22.4.0

### Minor Changes

- 49bf156: Bump version to 22.4.0

## 22.3.4

### Patch Changes

- 594b324: Bump version to 22.3.4

## 22.3.3

### Patch Changes

- b0c8583: Bump version to 22.3.3

## 22.3.2

### Patch Changes

- 0d6bb5f: - Feat: Move styled-components to `styled` from @plumeria/react, renaming `.ts` and `.js` stylesheets to `.tsx` and `.jsx`
  - Feat: Add `--to sx` to keep writing `css.create` and the styling prop for styled-components
  - Feat: Hold styled components rendered with `as`, spread from a variable or used as a value, and those with type arguments or a custom element tag
  - Update: Say styled components belong in `.tsx` or `.jsx` files in the React README

## 22.3.1

### Patch Changes

- 25f8700: Bump version to 22.3.1

## 22.3.0

### Minor Changes

- cd31419: Bump version to 22.3.0

## 22.2.5

### Patch Changes

- ae33979: Bump version to 22.2.5

## 22.2.4

### Patch Changes

- 2861ec6: Bump version to 22.2.4

## 22.2.3

### Patch Changes

- db2ffbf: Bump version to 22.2.3

## 22.2.2

### Patch Changes

- cafc969: Bump version to 22.2.2

## 22.2.1

### Patch Changes

- 001350b: - Feat: Migrate named styles and styled components imported from Emotion and styled-components files. Keep shared definitions intact when consumers re-export them or load them dynamically from a fixed path.
  - Update: Skip the side-effect core import when CSS Modules, vanilla-extract, or StyleX consumers use the configured style prop.
  - Fix: Remove leftover blank lines when merging vanilla-extract styles and handle CRLF line endings when removing imports.
  - Fix: Mark the migrate CLI executable.

## 22.2.0

### Minor Changes

- a53916a: - Feat: Add `@plumeria/migrate` for CSS Modules, vanilla-extract, Emotion, styled-components, StyleX, and Tailwind CSS. Preview changes with `--dry-run` and review holds for styles that need manual migration.
  - Update: Pin core to cssdefs 1.0.2 and generate the ESLint property list from the same definitions.
  - Feat: Extend ESLint value validation to every CSSDefs property and suggest corrections for mistyped keywords and kebab-case property names.
  - Update: Remove the `migrate-to-typedcss` codemod and its `migrateToTypedCSS` export.
  - Refactor: Simplify script setup in `@plumeria/init`.
