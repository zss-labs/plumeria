# @plumeria/core

## 22.22.0

### Minor Changes

- d2e7860: - Feat: Accept the keywords of cssdefs 1.4, such as `grid-lanes`, `chain`, `base-select` and `oblique-only`, in the types and in `validate-values`.
  - Fix: Accept valid CSS that `validate-values` rejected, such as `alpha()`, system colors, `flow-start`, `sibling-index()` and `revert-rule`.
  - Fix: Report invalid values that `validate-values` missed in `fontFamily`, `animationName`, `transitionProperty`, `positionTryFallbacks`, `maskPosition`, `flex`, `textDecoration`, `textFit` and `imageResolution`.

## 22.21.0

### Minor Changes

- b39590b: Bump version to 22.21.0

## 22.20.0

### Minor Changes

- 11bec91: Bump version to 22.20.0

## 22.19.0

### Minor Changes

- 00c2f01: Bump version to 22.19.0

## 22.18.0

### Minor Changes

- 67ab8f7: - Feat: Type the `sx` prop on React elements without a `plumeria.d.ts`, and rename it through `Register`.
  - Update: `init` writes `plumeria.d.ts` only when the styling prop is renamed.
  - Perf: Scan files with many definitions in linear time instead of copying every earlier definition for each one.
  - Perf: Declare the API as functions so TypeScript checks files with many `css.create` calls faster.

## 22.17.0

### Minor Changes

- acecbe6: Bump version to 22.17.0

## 22.16.0

### Minor Changes

- b02bb96: Bump version to 22.16.0

## 22.15.0

### Minor Changes

- da2c9e3: - Update: Update cssdefs to 1.2.2 and zss-engine to 3.6.4.
  - Feat: Accept `WebkitTextStroke`.
  - Fix: Allow `css.varType` keys inside `css.keyframes`.
  - Fix: Allow comma-separated `css.keyframes` selectors such as `'0%, 100%'`.
  - Update: Stop reading the `typedcss` export condition for source packages.

## 22.14.0

### Minor Changes

- 2f4afaa: - Update: Update cssdefs to 1.2.1 and zss-engine to 3.6.3.
  - Feat: Validate `textAutospaceSize`, `textDecorationSkipSpaces` and the `links` and `tabs` keywords of `scrollMarkerGroup`.
  - Fix: Keep `textAutospaceSize` unitless when it is a JS number.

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

- ab00d7f: - Perf: Skip a keyed lookup whose every class equals its fallback, so a relayed style reads one table.
  - Perf: Hand a single relayed vars object to the receiver without copying it.
  - Perf: Pass an ungated relayed prop's vars straight to `style` as `prop?.vars`.
  - Perf: Read a stable relayed key in place instead of through a temporary.
  - Update: Link Docs, Blog and the Playground under the intro in the README.

## 22.7.6

### Patch Changes

- 067c7ce: - Fix: Accept math functions such as `calc()` as color-mix percentages in validate-values.
  - Update: Build and test the Next.js plugin against Next.js 16.5.1.
  - Update: Show the banner first in the README and link the Playground under the example.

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

- 1a60a58: - Update: Bump cssdefs to 1.2.0, adding the corner shorthands and removing textDecorationSkipSpaces.
  - Update: Recognize the corner shorthands and drop textDecorationSkipSpaces in no-unknown-css-properties and validate-values.
  - Feat: Order the corner shorthands above border-radius, corner-shape and the side corner shapes in the atomic cascade.
  - Fix: Reject negative radii for border-radius, its longhands and the corner shorthands in validate-values.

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

- 49bf156: - Update: Bump cssdefs to 1.1.0.
  - Update: Accept `block`, `block-start` and `block-end` for marginTrim instead of `in-flow` and `all`.

## 22.3.4

### Patch Changes

- 594b324: Bump version to 22.3.4

## 22.3.3

### Patch Changes

- b0c8583: - Perf: Compile dynamic sx arguments with local temporaries and shared helpers, preserving evaluation order.
  - Perf: Emit a shared class once when both branches of a condition select it.
  - Fix: Resolve marker, extended, and function keys through their import bindings and respect shadowed names.
  - Update: Show the current compiled output in the core README.

## 22.3.2

### Patch Changes

- 0d6bb5f: Bump version to 22.3.2

## 22.3.1

### Patch Changes

- 25f8700: Bump version to 22.3.1

## 22.3.0

### Minor Changes

- cd31419: Bump version to 22.3.0

## 22.2.5

### Patch Changes

- ae33979: - Update: README.md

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

- 001350b: Bump version to 22.2.1

## 22.2.0

### Minor Changes

- a53916a: - Feat: Add `@plumeria/migrate` for CSS Modules, vanilla-extract, Emotion, styled-components, StyleX, and Tailwind CSS. Preview changes with `--dry-run` and review holds for styles that need manual migration.
  - Update: Pin core to cssdefs 1.0.2 and generate the ESLint property list from the same definitions.
  - Feat: Extend ESLint value validation to every CSSDefs property and suggest corrections for mistyped keywords and kebab-case property names.
  - Update: Remove the `migrate-to-typedcss` codemod and its `migrateToTypedCSS` export.
  - Refactor: Simplify script setup in `@plumeria/init`.

## 22.1.2

### Patch Changes

- 6b661b7: - Update: link the benchmark results and cssdefs in README.md
  - Update: remove the rating legend from API Stability in README.md

## 22.1.1

### Patch Changes

- f90bec1: - Update: set the author to zss-labs in package.json

## 22.1.0

### Minor Changes

- 32731ff: - Update: CSS property types now come from the `cssdefs` package, pinned to 1.0.1, instead of a copy generated inside `@plumeria/core`; the accepted properties and values are unchanged

## 22.0.16

### Patch Changes

- 48f510a: - Update: Add the surveyor banner and brand-colored badges to README.md

## 22.0.15

### Patch Changes

- a00ffdb: - Update: Describe Plumeria as React styling with predictable overrides in package.json

## 22.0.14

### Patch Changes

- 186f778: Bump version to 22.0.14

## 22.0.13

### Patch Changes

- 3a51d2a: Bump version to 22.0.13

## 22.0.12

### Patch Changes

- d1f4e7b: Update: keywords in package.json

## 22.0.11

### Patch Changes

- 624294a: - Update: Regenerate the CSS types and property list from mdn-data, adding fitTolerance, hyphenateLimitLines, whiteSpaceTrim and wrapInside and removing flowTolerance.

## 22.0.10

### Patch Changes

- b902845: Bump version to 22.0.10

## 22.0.9

### Patch Changes

- 34134e9: Bump version to 22.0.9

## 22.0.8

### Patch Changes

- 6f46d7f: - Update: stop adding `rimraf .next` before `dev` and `build` on Next.js in init, since a kept `.next` builds safely
  - Update: README of core, unplugin, eslint-plugin, inspector, headlessui, codemod and wind

## 22.0.7

### Patch Changes

- 6b1d5c0: Bump version to 22.0.7

## 22.0.6

### Patch Changes

- 69c3408: Bump version to 22.0.6

## 22.0.5

### Patch Changes

- 1f02fad: Bump version to 22.0.5

## 22.0.4

### Patch Changes

- a0aebf5: Update: readme

## 22.0.3

### Patch Changes

- c6588e0: Bump version to 22.0.3

## 22.0.2

### Patch Changes

- 0e2d23c: Bump version to 22.0.2

## 22.0.1

### Patch Changes

- ba00e3a: Bump version to 22.0.1

## 22.0.0

### Major Changes

- eb43320: - Update: the default styling prop is `sx` instead of `classStyle`, in the compiler, the bundler plugins, the ESLint rules, `@plumeria/init` and the codemod transforms; run `npx @plumeria/codemod rename-prop classStyle sx` to move a codebase over, or keep the old name with `styleProp: 'classStyle'`
  - Update: replace `@plumeria/core/class-style` with `@plumeria/core/sx` to declare `sx` on React's `HTMLAttributes` and `SVGAttributes`
  - Update: remove bidirectional CSS Modules migration and its round-trip checks
  - Feat: add a codemod to migrate Plumeria imports and dependencies to TypedCSS
  - Fix: preserve marker declarations when merging pseudo selectors
  - Fix: use optional mapped keys for nested style namespaces
  - Update: exclude system colors from generated CSS color types

## 21.2.7

### Patch Changes

- 83e304f: Bump version to 21.2.7

## 21.2.6

### Patch Changes

- d708d87: Bump version to 21.2.6

## 21.2.5

### Patch Changes

- 40fb1e0: Bump version to 21.2.5

## 21.2.4

### Patch Changes

- 6c025b8: Bump version to 21.2.4

## 21.2.3

### Patch Changes

- 1f5ad12: Bump version to 21.2.3

## 21.2.2

### Patch Changes

- 30cfad5: - Fix: a computed key the build cannot inline, such as `[MOBILE]` read from a plain module, stops the build and points at `css.createStatic` instead of dropping the rule without an error
  - Fix: a spread of a function call, such as `...mixin()`, stops the build instead of dropping what it returns without an error
  - Fix: a shorthand holding a runtime value, such as `{ margin }`, stops the build like the same property written out instead of dropping the declaration without an error
  - Fix: a shorthand holding `css.keyframes`, such as `{ animationName }`, compiles like the same property written out
  - Fix: a method or an accessor in a style, such as `get margin() { ... }`, stops the build instead of dropping the declaration without an error
  - Fix: `migrate --from plumeria` joins a `classStyle` list member it cannot name, such as a prop, as a class string, instead of exporting the styles and leaving a list that no longer builds
  - Update: lead README.md with what decides the winning style

## 21.2.1

### Patch Changes

- 2089b8a: Bump version to 21.2.1

## 21.2.0

### Minor Changes

- fb82771: Bump version to 21.2.0

## 21.1.8

### Patch Changes

- de2791a: - Update README.md
  - Update: Describe Plumeria as a React styling library for reliable interfaces in package.json

## 21.1.7

### Patch Changes

- 0f80855: Bump version to 21.1.7

## 21.1.6

### Patch Changes

- b94dcc8: Bump version to 21.1.6

## 21.1.5

### Patch Changes

- 17a242d: Bump version to 21.1.5

## 21.1.4

### Patch Changes

- f26493b: - Perf: Check the `classStyle` prop against a lighter type and map created styles without a conditional wrapper, so type checking spends about 12% less time on files with many styles

## 21.1.3

### Patch Changes

- 2bf6c80: - Update: Move repository links to the zss-labs organization

## 21.1.2

### Patch Changes

- f8bd21e: Bump version to 21.1.2

## 21.1.1

### Patch Changes

- bc7f0f9: Bump version to 21.1.1

## 21.1.0

### Minor Changes

- 8dba130: Bump version to 21.1.0

## 21.0.0

### Major Changes

- f462d48: - Update: `css.viewTransition` is renamed to `css.viewTransitionClass`, and its rules select the returned class, as in `::view-transition-old(*.vt-…)`, so it can be given to the `default`, `enter`, `exit`, `update` and `share` props of React's `<ViewTransition>` or set with `viewTransitionClass` in `css.create`
  - Feat: a `css.viewTransitionClass` is emitted when it is used in one of those `<ViewTransition>` props, including both sides of a condition and the values of a type map, as well as when it is used in `css.create`
  - Update: a name from `css.keyframes`, `css.viewTransitionClass`, `css.positionTry` or `css.varType` is written where it is read, and its declaration is dropped as with `css.createTheme`, so no definition is left in the bundle
  - Feat: reading a Plumeria definition through a namespace import, by member, string key, destructuring, a rest element or the namespace as a whole, is a compile error that asks for a named import
  - Feat: the `rename-api` codemod renames an API across a codebase, as in `npx @plumeria/codemod rename-api viewTransition viewTransitionClass`
  - Update: the ESLint rules that read `css.viewTransition` read `css.viewTransitionClass`

## 20.0.0

### Major Changes

- 1bf429a: - Feat: `css.positionTry` defines an `@position-try` rule and returns its dashed name, and emits the rule only when the name is used in a value
  - Feat: `@starting-style` is accepted as a key in `css.create`, so an element can transition in from its starting values
  - Update: `@layer` and `@scope` are no longer accepted as keys in `css.create` or as a `createTheme` selector, because a layered or scoped style is not decided by composition order; `validate-at-rules` reports them
  - Feat: `no-unknown-css-properties` reports properties that `@position-try` does not accept inside `css.positionTry`
  - Feat: the rules that read styles in `css.keyframes` and `css.viewTransition` also read `css.positionTry`, and `no-mutable-binding`, `no-destructure` and `no-inner-call` cover it
  - Update: `sort-properties` places the anchor positioning properties right after `position`
  - Fix: the export codemod writes a lone `classStyle` condition that can be false, such as `open && styles.x`, as `(open && styles.x) || undefined`, since `className` does not take `false`, and the adopt codemod reads it back into `classStyle`

## 19.15.0

### Minor Changes

- 2a4673f: - Feat: `css.varType` defines a typed custom property and returns its name, and emits its `@property` only when the name is used in a key or value
  - Feat: `css.varType` reports an `@property` the browser cannot parse, such as a quote in `syntax` or an `initialValue` of another type, at its definition instead of breaking the whole stylesheet
  - Feat: `validate-values` checks a `css.varType` `initialValue` against its `syntax`, and reports font-relative units, container units and `var()`, which the browser drops
  - Feat: `no-mutable-binding`, `no-destructure` and `no-inner-call` cover `css.varType`

## 19.14.4

### Patch Changes

- 1e59337: Bump version to 19.14.4

## 19.14.3

### Patch Changes

- e3f505f: Bump version to 19.14.3

## 19.14.2

### Patch Changes

- df92992: Bump version to 19.14.2

## 19.14.1

### Patch Changes

- 28cb676: Bump version to 19.14.1

## 19.14.0

### Minor Changes

- 4ef2f4d: - Feat: `no-order-dependent-overlap` reports two media or container queries that cross without either containing the other, such as `600px` to `900px` against `700px` to `1000px`, when both set the same property
  - Feat: `no-order-dependent-overlap` resolves keys from `createStatic`, including breakpoints imported from another module
  - Feat: `no-mutable-binding` reports a `let` or `var` binding used in `css.create`, `createStatic`, `createTheme`, `keyframes` or `viewTransition`, since the build reads only the value it starts with
  - Update: README.md
  - Fix: Place attribute selectors before pseudo-classes in compound keys recommended by `no-order-dependent-overlap` so they pass `validate-pseudos`.

## 19.13.0

### Minor Changes

- ba9260a: - Fix: A `next build` that reuses `.next` emits Plumeria's styles, so `.next` no longer has to be removed before each build
  - Fix: `next dev` compiles its stylesheet the same way as `next build`, so styles split across modules resolve the same in both
  - Fix: Editing a style in `next dev` no longer leaves rules from earlier edits or earlier dev sessions behind, and keeps the previous rules until every module has updated so the page does not flicker
  - Fix: A syntax error in an imported style file no longer leaves the importing page broken in `next dev` after the file is fixed
  - Fix: A dynamic key written as a string literal, such as `sizeStyles['small']`, compiles to the class name instead of a lookup table
  - Fix: The unplugin compiles each module's CSS from the source it transformed, so a file whose name contains glob syntax such as `!` or `[slug]`, and a module with no file on disk, get their styles
  - Feat: `compileCSS` takes `sources` to compile a given source in place of the file on disk, and `files` to compile a given list of files without a glob
  - Perf: `compileCSS` reuses the CSS of unchanged files between runs
  - Refactor: `transformSource` no longer collects stylesheets, and `collectOndemandSheets` and `sheets` are removed; every plugin builds its CSS through `compileCSS`
  - Update: Turbopack builds require Next.js 16.0.3 or later

## 19.12.1

### Patch Changes

- 8b7fc9e: - Fix: `validate-values` accepts math functions nested inside each other, such as `min(100%, calc(50% + 10px))` and `repeat(auto-fill, minmax(min(100%, 200px), 1fr))`
  - Fix: `validate-values` accepts `calc()` and other math functions inside transform functions and `flex`, such as `translate(calc(100% - 1px), 0)` and `1 1 calc(50% - 1rem)`
  - Fix: `validate-values` accepts the container query units such as `cqi`, the `svb`, `lvi` and `dvb` viewport units, and the lowercase `currentcolor`
  - Fix: `validate-values` accepts relative colors such as `oklch(from var(--brand) l c calc(h + 180))`, and `color-mix()` and `light-dark()` nested inside each other
  - Fix: `validate-values` accepts `image-set()` in `backgroundImage`, `background` and the other image properties
  - Fix: `validate-values` accepts several items in `content`, such as `"(" counter(item) ")"` and `url(a.png) / "alt"`
  - Fix: `validate-values` accepts `round()`, `mod()`, `rem()` and `abs()` where lengths are allowed
  - Fix: `validate-values` accepts numbers written without the leading zero, such as `.5px`, `-.5rem` and `cubic-bezier(.4, 0, .2, 1)`
  - Update: README.md

## 19.12.0

### Minor Changes

- e784644: - `no-unknown-css-properties` checks names against MDN data instead of `known-css-properties`, and reports names MDN does not document, such as the speech properties
  - The CSS types are generated from MDN data, so newer properties such as `cornerShape` complete and keywords follow each property's syntax
  - The CSS types keep the obsolete properties browsers still apply, such as `gridGap` and `fontStretch`, and drop names no browser runs, such as `voiceFamily`
  - `MsOverflowStyle` in the CSS types is now `msOverflowStyle`
  - A number for `lineClamp`, `WebkitLineClamp`, `readingOrder` and the other unitless properties is written without `px`
  - `plumeria-lint` keeps a compile cache, so it starts faster from the second run

## 19.11.0

### Minor Changes

- 21c541a: Bump version to 19.11.0

## 19.10.4

### Patch Changes

- 2079db2: Bump version to 19.10.4

## 19.10.3

### Patch Changes

- 0a9c2d8: Bump version to 19.10.3

## 19.10.2

### Patch Changes

- 50858a7: Bump version to 19.10.2

## 19.10.1

### Patch Changes

- 107a11a: Bump version to 19.10.1

## 19.10.0

### Minor Changes

- db560c7: Bump version to 19.10.0

## 19.9.1

### Patch Changes

- f51e812: Bump version to 19.9.1

## 19.9.0

### Minor Changes

- 353ffb0: Bump version to 19.9.0

## 19.8.2

### Patch Changes

- def91c1: - Remove the `funding` field from package.json
  - Move the test-only devDependencies of `@plumeria/compiler` to the workspace root
  - Update the `next` devDependency of `@plumeria/next-plugin` to 16.3.8

## 19.8.1

### Patch Changes

- 2dbd3fc: Bump version to 19.8.1

## 19.8.0

### Minor Changes

- 2cdf7b8: Bump version to 19.8.0

## 19.7.0

### Minor Changes

- 6f4fa61: Bump version to 19.7.0

## 19.6.2

### Patch Changes

- 82de66e: Bump version to 19.6.2

## 19.6.1

### Patch Changes

- aed69d7: Bump version to 19.6.1

## 19.6.0

### Minor Changes

- 32a9dba: Bump version to 19.6.0

## 19.5.2

### Patch Changes

- 674b065: Bump version to 19.5.2

## 19.5.1

### Patch Changes

- 037b7d9: Bump version to 19.5.1

## 19.5.0

### Minor Changes

- 0f3ea0f: Bump version to 19.5.0

## 19.4.0

### Minor Changes

- f97cb91: Bump version to 19.4.0

## 19.3.0

### Minor Changes

- aa5fc25: Bump version to 19.3.0

## 19.2.16

### Patch Changes

- 225551a: Bump version to 19.2.16

## 19.2.15

### Patch Changes

- 83fa450: Bump version to 19.2.15

## 19.2.14

### Patch Changes

- cc34f05: Bump version to 19.2.14

## 19.2.13

### Patch Changes

- da08650: Bump version to 19.2.13

## 19.2.12

### Patch Changes

- 85bb229: Bump version to 19.2.12

## 19.2.11

### Patch Changes

- cf51115: Bump version to 19.2.11

## 19.2.10

### Patch Changes

- 5f9a3b6: Bump version to 19.2.10

## 19.2.9

### Patch Changes

- 5754269: Bump version to 19.2.9

## 19.2.8

### Patch Changes

- c49a6ae: Bump version to 19.2.8

## 19.2.7

### Patch Changes

- 5015ddf: Bump version to 19.2.7

## 19.2.6

### Patch Changes

- 26ef466: Bump version to 19.2.6

## 19.2.5

### Patch Changes

- d06d7e0: Bump version to 19.2.5

## 19.2.4

### Patch Changes

- 2fcd158: Bump version to 19.2.4

## 19.2.3

### Patch Changes

- 78cdc59: Bump version to 19.2.3

## 19.2.2

### Patch Changes

- 8e49d67: Bump version to 19.2.2

## 19.2.1

### Patch Changes

- fae8ab3: Bump version to 19.2.1

## 19.2.0

### Minor Changes

- d14254c: Bump version to 19.2.0

## 19.1.10

### Patch Changes

- 83c79d5: Bump version to 19.1.10

## 19.1.9

### Patch Changes

- 5c7c7f3: Bump version to 19.1.9

## 19.1.8

### Patch Changes

- 9ad8598: Bump version to 19.1.8

## 19.1.7

### Patch Changes

- dea2ce8: Bump version to 19.1.7

## 19.1.6

### Patch Changes

- 5aec304: Bump version to 19.1.6

## 19.1.5

### Patch Changes

- 120fa3e: Bump version to 19.1.5

## 19.1.4

### Patch Changes

- 829a573: - Fix created style type definitions so editor hovers show their atomic class names, and rename `AtomicDynamicStyle` to `AtomicClassStyle`

## 19.1.3

### Patch Changes

- ee9fd3d: Bump version to 19.1.3

## 19.1.2

### Patch Changes

- 4196ef2: Bump version to 19.1.2

## 19.1.1

### Patch Changes

- 3cf65a7: Bump version to 19.1.1

## 19.1.0

### Minor Changes

- 5ed2778: - Fix: a style type accepts only a namespace `css.create` returned, so the object that holds the styles, and an object that came from anywhere else, are type errors.
  - Fix: key `Marker` by the pseudo class it emits, so a style built from `css.marker()` passes a constrained style prop type.
  - Fix: accept an at-rule prelude that follows the keyword without a space, both in the type and in `validate-at-rules`.
  - Feat: add `AtomicStyle` and `AtomicDynamicStyle`, which name one created style by the rule object it was created from, so a prop can require a property and pin its value.
  - Fix: a declaration file can name the type of an exported style through those exports, instead of failing on the symbol that tags it.
  - Fix: the export reports a reference to `AtomicStyle` or `AtomicDynamicStyle` as well, instead of migrating a module that still needs the import.

## 19.0.0

### Major Changes

- 137fae9: - Feat: add `StyleProps` and `WithoutProperties` for constraining the properties a style prop accepts.
  - Feat: add `StaticStyles`, which rejects a dynamic style and narrows properties when given a type argument.
  - Feat: add the `validate-at-rules` lint rule, which reports an unrecognised at-rule inside `css.create()`.
  - Feat: the export reports a reference to a Plumeria style type and leaves that module in place, instead of removing the import the reference still needs.
  - Fix: `css.use()` declared a rest parameter that was not an array type.
  - Fix: the `classStyle` global augmentation was missing its `declare` modifier.
  - Break: `Style` accepts only styles created by `css.create`; an inline object is a type error.

## 18.5.4

### Patch Changes

- 4bc0c1b: Bump version to 18.5.4

## 18.5.3

### Patch Changes

- 63dbf49: Bump version to 18.5.3

## 18.5.2

### Patch Changes

- cab3a5e: Bump version to 18.5.2

## 18.5.1

### Patch Changes

- e85b075: Bump version to 18.5.1

## 18.5.0

### Minor Changes

- 9fe1a2f: Bump version to 18.5.0

## 18.4.2

### Patch Changes

- 128309e: Bump version to 18.4.2

## 18.4.1

### Patch Changes

- 683fef4: Bump version to 18.4.1

## 18.4.0

### Minor Changes

- 51978e5: Bump version to 18.4.0

## 18.3.18

### Patch Changes

- bdf8a49: Bump version to 18.3.18

## 18.3.17

### Patch Changes

- d70dd1e: Bump version to 18.3.17

## 18.3.16

### Patch Changes

- 63c9330: Bump version to 18.3.16

## 18.3.15

### Patch Changes

- cea31e3: Bump version to 18.3.15

## 18.3.14

### Patch Changes

- 0be895c: Bump version to 18.3.14

## 18.3.13

### Patch Changes

- 1b27b59: Bump version to 18.3.13

## 18.3.12

### Patch Changes

- cf0091d: Bump version to 18.3.12

## 18.3.11

### Patch Changes

- dc8fb4d: Bump version to 18.3.11

## 18.3.10

### Patch Changes

- c53466e: Bump version to 18.3.10

## 18.3.9

### Patch Changes

- 69cd071: Update README.md

## 18.3.8

### Patch Changes

- 9fc80c2: Update README.md

## 18.3.7

### Patch Changes

- b867ab2: Bump version to 18.3.7

## 18.3.6

### Patch Changes

- 5c48f91: Bump version to 18.3.6

## 18.3.5

### Patch Changes

- eb4fb7e: Bump version to 18.3.5

## 18.3.4

### Patch Changes

- 91c1796: Bump version to 18.3.4

## 18.3.3

### Patch Changes

- 79812c2: Bump version to 18.3.3

## 18.3.2

### Patch Changes

- a524e7a: Bump version to 18.3.2

## 18.3.1

### Patch Changes

- 64c033e: Bump version to 18.3.1

## 18.3.0

### Minor Changes

- 8449a58: Bump version to 18.3.0

## 18.2.34

### Patch Changes

- f3794bd: Bump version to 18.2.34

## 18.2.33

### Patch Changes

- 903ea85: Bump version to 18.2.33

## 18.2.32

### Patch Changes

- 72b0f67: Bump version to 18.2.32

## 18.2.31

### Patch Changes

- bffb1cd: Bump version to 18.2.31

## 18.2.30

### Patch Changes

- f4ba436: Bump version to 18.2.30

## 18.2.29

### Patch Changes

- e87798c: Bump version to 18.2.29

## 18.2.28

### Patch Changes

- 8a62e49: Bump version to 18.2.28

## 18.2.27

### Patch Changes

- e184f05: Bump version to 18.2.27

## 18.2.26

### Patch Changes

- 9f53ed0: Bump version to 18.2.26

## 18.2.25

### Patch Changes

- 0b45a2d: Update dependencies

## 18.2.24

### Patch Changes

- e8067fc: Bump version to 18.2.24

## 18.2.23

### Patch Changes

- 14ac9f0: Bump version to 18.2.23

## 18.2.22

### Patch Changes

- 1da7747: Bump version to 18.2.22

## 18.2.21

### Patch Changes

- ad35eaa: Bump version to 18.2.21

## 18.2.20

### Patch Changes

- a1c9e4b: Bump version to 18.2.20

## 18.2.19

### Patch Changes

- 69b7897: Bump version to 18.2.19

## 18.2.18

### Patch Changes

- e2018e9: Bump version to 18.2.18

## 18.2.17

### Patch Changes

- e8950f2: Bump version to 18.2.17

## 18.2.16

### Patch Changes

- 172eeaa: Bump version to 18.2.16

## 18.2.15

### Patch Changes

- 050be48: Bump version to 18.2.15

## 18.2.14

### Patch Changes

- 6ee1a20: Bump version to 18.2.14

## 18.2.13

### Patch Changes

- d2f5a82: Bump version to 18.2.13
- 13d5fd7: Bump version to 18.2.13

## 18.2.12

### Patch Changes

- 7c32413: Bump version to 18.2.12

## 18.2.11

### Patch Changes

- 79cf605: Bump version to 18.2.11

## 18.2.10

### Patch Changes

- 05ec58a: Bump version to 18.2.10

## 18.2.9

### Patch Changes

- cacc782: Bump version to 18.2.9

## 18.2.8

### Patch Changes

- 3f0f14b: Bump version to 18.2.8

## 18.2.7

### Patch Changes

- ddc0c29: - Fix: `@plumeria/core` exposes `overflowInline` instead of `overflowBlockX` — the logical counterpart of `overflow-x` is `overflow-inline`, and CSS has no `overflow-block-x`.
  - Fix: `zss-engine@2.4.2` aligns the shorthand graph with the logical property groups: the physical edges now sit below the axis shorthand that sets them across `margin`, `padding`, `inset`, `scroll-margin`, `scroll-padding` and the `border` axes, `overflow` and `overscroll-behavior` gain their missing logical longhands, and `containIntrinsicSize`, `positionTry`, `marker`, `cue`, `pause` and `rest` are registered as shorthands.

  Note: these depths decide how many `:not(#\#)` selectors an atomic class receives, so the generated stylesheet changes for the properties listed above. Class names are unaffected.

## 18.2.6

### Patch Changes

- 055e0a1: Bump version to 18.2.6

## 18.2.5

### Patch Changes

- fa97e3e: Bump version to 18.2.5

## 18.2.4

### Patch Changes

- a259fce: Bump version to 18.2.4

## 18.2.3

### Patch Changes

- 7641416: Bump version to 18.2.3

## 18.2.2

### Patch Changes

- a2db725: Bump version to 18.2.2

## 18.2.1

### Patch Changes

- 9e8f603: Bump version to 18.2.1

## 18.2.0

### Minor Changes

- 9becf0a: Bump version to 18.2.0

## 18.1.9

### Patch Changes

- 73fc784: Bump version to 18.1.9

## 18.1.8

### Patch Changes

- fa39906: Update dependencies (postcss 8.5.25, GHSA-r28c-9q8g-f849)

## 18.1.7

### Patch Changes

- f233fe1: Update: README.md

## 18.1.6

### Patch Changes

- 5d03b90: Update README.md

## 18.1.5

### Patch Changes

- 9f7072b: Update README.md

## 18.1.4

### Patch Changes

- 4464af6: Bump version to 18.1.4

## 18.1.3

### Patch Changes

- 0325770: Update dependencies

## 18.1.2

### Patch Changes

- b8ee5f7: Bump version to 18.1.2

## 18.1.1

### Patch Changes

- 4c16d5b: Bump version to 18.1.1

## 18.1.0

### Minor Changes

- 29a90d8: Bump version to 18.1.0

## 18.0.1

### Patch Changes

- 5c34fd1: Bump version to 18.0.1

## 18.0.0

### Major Changes

- 7664aa1: Bump version to 18.0.0
  - feat: add @plumeria/codemod for renaming the styling prop across a codebase
  - fix: read styleProp in no-inline-object, it matched styleName only
  - fix: name the configured prop in the css.use() dynamic style error
  - break: rename the default styling prop from styleName to classStyle
  - break: rename the @plumeria/core/style-name subpath to @plumeria/core/class-style
  - break: rename the styleName prop on @plumeria/headlessui components to classStyle
  - break: rename the no-inline-object messageId to noInlineObjectInStyleProp

## 17.0.1

### Patch Changes

- 6db8b00: Fix: add contain autocomplete keywords size inline-size layout style paint in csstypes.d.ts
  Fix: fix contain include multiple keywords and single keyword in validate-values.ts

## 17.0.0

### Major Changes

- d844142: Bump version to 17.0.0
  - feat: generate the production stylesheet from the loader, PostCSS is no longer required
  - feat: add styleProp, include and exclude options to the loader
  - feat: add styleProp option to unplugin and to the lint rules
  - feat: rename lint rule style-name-requires-import to props-require-import
  - fix: stop collecting prop styles from host elements
  - perf: apply Turbopack rule conditions on Next.js 16 and above
  - perf: skip discarded conversions in the first scanning pass
  - break: @plumeria/core no longer declares a styling prop, reference @plumeria/core/style-name
  - break: rename the StyleName type to Style
  - break: remove @plumeria/postcss-plugin

## 16.5.0

### Minor Changes

- e0efd1c: Bump version to 16.5.0

## 16.4.2

### Patch Changes

- a994769: Bump version to 16.4.2 (fix utils/parser.ts for dynamic props edge cases)

## 16.4.1

### Patch Changes

- ac13d67: Bump version to 16.4.1 (fix next dev mode)

## 16.4.0

### Minor Changes

- 9b6ad43: Bump version to 16.4.0 (update inspector)

## 16.3.0

### Minor Changes

- d04bc8a: Fix: add StyleName to SVG Attributes in css.d.ts

## 16.2.12

### Patch Changes

- 8eb82a7: Bump version to 16.2.12 (fix throw an unknown function)

## 16.2.11

### Patch Changes

- 2f08d34: Bump version to 16.2.11

## 16.2.10

### Patch Changes

- 8a93dce: Bump version to 16.2.10 (improve dev mode Incremental generation)

## 16.2.9

### Patch Changes

- e71ab6f: Update npm core README.md

## 16.2.8

### Patch Changes

- 0906bc9: Bump version to 16.2.8 (@rust-gear/glob to 1.1.0)

## 16.2.7

### Patch Changes

- 542859d: Bump version to 16.2.7

## 16.2.6

### Patch Changes

- 0b56e62: Fix: fix use function and export CSSProperties

## 16.2.5

### Patch Changes

- 5a9f52e: bump version to 16.2.5

## 16.2.4

### Patch Changes

- 6172179: Bump version to 16.2.4

## 16.2.3

### Patch Changes

- 9a85e20: Bump version 16.2.3

## 16.2.2

### Patch Changes

- 8c10355: Bump version to 16.2.2

## 16.2.1

### Patch Changes

- c7a3a47: Bump version to 16.2.1 (plumerialint can now be executed in parallel)

## 16.2.0

### Minor Changes

- 1e54d3b: Bump version 16.2.0 (add validate-pseudos eslint rule)

## 16.1.1

### Patch Changes

- 7d73f9c: Bump version to 16.1.1 (inspector OIDC)

## 16.1.0

### Minor Changes

- 901ebf0: Bump version to 16.1.0 (add inspector)

## 16.0.0

### Major Changes

- 08c5be7: Remove variants API and update StyleName types and export AtomicClassNameFor

## 15.1.3

### Patch Changes

- f175e10: Bump version to 15.1.3

## 15.1.2

### Patch Changes

- 0e54f0e: Update dependencies

## 15.1.1

### Patch Changes

- 87c6f77: Fix edge case merging the className with a ternary expression
- 87c6f77: Bump version to 15.1.1

## 15.1.0

### Minor Changes

- 2a406a5: Bump version to 15.1.0

## 15.0.0

### Major Changes

- a235bdc: Bump version to 15.0.0

## 14.2.1

### Patch Changes

- 565fb17: Bump version to 14.2.1

## 14.2.0

### Minor Changes

- 3c790f4: Bump version to 14.2.0

## 14.1.2

### Patch Changes

- c0ea263: Bump version to 14.1.2

## 14.1.1

### Patch Changes

- 6fa1869: Bump version to 14.1.1

## 14.1.0

### Minor Changes

- 717cf1c: Fix default and theme properties of createTheme to be string type

## 14.0.0

### Major Changes

- 9103875: core: update README.md

## 13.2.3

### Patch Changes

- f8bd7a0: Bump version to 13.2.3

## 13.2.2

### Patch Changes

- 7e40f03: Update dependencies in v13.2.2

## 13.2.1

### Patch Changes

- f34661f: Update keywords in package.json

## 13.2.0

### Minor Changes

- 51c0d47: Fix type definitions and update

## 13.1.5

### Patch Changes

- 4401cb4: Bump version to 13.1.5

## 13.1.4

### Patch Changes

- a1caf4a: Bump version to 13.1.4

## 13.1.3

### Patch Changes

- 3f7305f: Fix export in types.d.ts

## 13.1.2

### Patch Changes

- da6941d: Update README.md

## 13.1.1

### Patch Changes

- 2f463a7: Add ident type to the return function of variants

## 13.1.0

### Minor Changes

- 77d7a5e: Implementation type definition for IDE hover

## 13.0.2

### Patch Changes

- 37f0541: Fix add ReadonlyTheme in types.d.ts

## 13.0.1

### Patch Changes

- 3afcccd: Bump version to 13.0.1

## 13.0.0

### Major Changes

- 08751c3: The createTheme API has been revamped

## 12.0.8

### Patch Changes

- 51606d5: Bump version to 12.0.8

## 12.0.7

### Patch Changes

- b34c654: Update package.json

## 12.0.6

### Patch Changes

- d435d9d: Update keywords in package.json

## 12.0.5

### Patch Changes

- 4187423: Bump version to 12.0.5

## 12.0.4

### Patch Changes

- 4623785: Update metadata

## 12.0.3

### Patch Changes

- 8eef799: Improve csstypes.d.ts

## 12.0.2

### Patch Changes

- 9a3cd2f: Bump version to 12.0.2

## 12.0.1

### Patch Changes

- c8c9f74: Update readme text

## 12.0.0

### Major Changes

- 3aba19c: Update npm readme and description

## 11.2.1

### Patch Changes

- 0e9ecfd: Update metadata and readme text

## 11.2.0

### Minor Changes

- 99f5e6f: Remove css.js

## 11.1.3

### Patch Changes

- a486adb: Bump version to 11.1.3

## 11.1.2

### Patch Changes

- dfcda01: Bump version to 11.1.2

## 11.1.1

### Patch Changes

- 9999562: Bump version to 11.1.1

## 11.1.0

### Minor Changes

- f58f70a: Bump version to 11.1.0

## 11.0.2

### Patch Changes

- 6f8c7da: Feat function keys can now take multiple arguments

## 11.0.1

### Patch Changes

- 8426076: Update package.json field

## 11.0.0

### Major Changes

- 132dca2: Add unplugin

## 10.5.3

### Patch Changes

- 3284759: Bump version to 10.5.3

## 10.5.2

### Patch Changes

- 4e3de0d: Bump version to 10.5.2

## 10.5.1

### Patch Changes

- 55676de: Bump version to 10.5.1

## 10.5.0

### Minor Changes

- 0b0c8a2: Bump version to 10.5.0

## 10.4.3

### Patch Changes

- 81ce26f: Improve type-safety in csstypes.d.ts

## 10.4.2

### Patch Changes

- 8504232: Perf StableString in csstypes.d.ts

## 10.4.1

### Patch Changes

- 4a005a8: Update package.json and README.md

## 10.4.0

### Minor Changes

- a8b1341: Improve autocomplete in csstypes.d.ts

## 10.3.3

### Patch Changes

- afaabb2: Update readme badege and pacakge.json keyword

## 10.3.2

### Patch Changes

- fc6207f: Update readme badge

## 10.3.1

### Patch Changes

- b29e9ce: Add keywords stylex

## 10.3.0

### Minor Changes

- d32898a: Improve CSS type system with strictString and global values

## 10.2.3

### Patch Changes

- 897f3db: Bump version to 10.2.3

## 10.2.2

### Patch Changes

- c70029e: Refactor in types.d.ts and csstypes.d.ts

## 10.2.1

### Patch Changes

- 298f7c3: Improve CSS property type definitions

## 10.2.0

### Minor Changes

- 15a14a3: Bump version to 10.2.0

## 10.1.3

### Patch Changes

- 8575eb7: Export type StyleName in css.d.ts

## 10.1.2

### Patch Changes

- 714e373: Improve background type in csstype.d.ts

## 10.1.1

### Patch Changes

- bbea0c5: Add copyright attribution for Meta's StyleX to csstype.d.ts

## 10.1.0

### Minor Changes

- 779a5e5: Fixed the speed of type definition completion

## 10.0.8

### Patch Changes

- 935daf3: Bump version to 10.0.8

## 10.0.7

### Patch Changes

- 704bb2f: Bump version to 10.0.7

## 10.0.6

### Patch Changes

- 4184dc6: Refactoring and remove CreateStyle

## 10.0.5

### Patch Changes

- daa3cb7: fix: fixed relative import for ambient types and update README.md
  Remove export CSSProperties and export CreateStyle

## 10.0.4

### Patch Changes

- c5c044b: chore: bump version to 10.0.4

## 10.0.3

### Patch Changes

- 4eaf65a: chore: core package.json keywords revival

## 10.0.2

### Patch Changes

- 182bf79: chore: bupm version 10.0.2

## 10.0.1

### Patch Changes

- 672f7ec: chore: remove import css properties type

## 10.0.0

### Major Changes

- e061d02: feat: added new type StyleName

## 9.1.2

### Patch Changes

- ca447f0: Update dependencies (zss-engine, @rust-gear/glob)

## 9.1.1

### Patch Changes

- 078f8ed: chore: bump version to 9.1.1

## 9.1.0

### Minor Changes

- 8ae0f82: fix: The naming has been corrected to avoid conflicts with TS built-in types, specifically CreateReturnType

## 9.0.4

### Patch Changes

- 97f8d00: chore: bump version to 9.0.4

## 9.0.3

### Patch Changes

- 5d754b3: chore: filenames under lib changed to style

## 9.0.2

### Patch Changes

- f0a390e: chore: bump version to 9.0.2

## 9.0.1

### Patch Changes

- 91d80e1: chore: update README.md

## 9.0.0

### Major Changes

- cc0312e: feat: css.props to css.use (breaking change)

## 8.0.3

### Patch Changes

- a436d6d: chore: bump version to 8.0.3

## 8.0.2

### Patch Changes

- 0379e3d: chore bump version 8.0.2

## 8.0.1

### Patch Changes

- bd72f31: chore: bump version to 8.0.1

## 8.0.0

### Major Changes

- 82b9bbc: fix: Vendor prefix values ​​have been removed from types

## 7.6.1

### Patch Changes

- 48d0e8d: chore: bupm version to 7.6.1

## 7.6.0

### Minor Changes

- 614dd91: chore: description and readme update

## 7.5.5

### Patch Changes

- a3e7271: chore: bump version to 7.5.5

## 7.5.4

### Patch Changes

- 9128428: chore: bump version to 7.5.4

## 7.5.3

### Patch Changes

- 788106f: chore: new system color keyword has been excluded

## 7.5.2

### Patch Changes

- f38f719: chore: bump version to 7.5.2

## 7.5.1

### Patch Changes

- 11faa19: chore: removed core files end line

## 7.5.0

### Minor Changes

- 25003f3: chore: bump version to 7.5.0

## 7.4.2

### Patch Changes

- 749fe8e: chore: description readme headling update

## 7.4.1

### Patch Changes

- 743e7ca: chore: package description and css.d.ts update

## 7.4.0

### Minor Changes

- 923c2aa: chore: Exporting internal types is no longer supported

## 7.3.8

### Patch Changes

- e3933e1: chore: add sideEffect false

## 7.3.7

### Patch Changes

- 3e2a4ab: fix: empty entry file add empty export

## 7.3.6

### Patch Changes

- 5472ffd: chore: fix entry points and keyword

## 7.3.5

### Patch Changes

- b89a56b: chore: readme and package.json description update

## 7.3.4

### Patch Changes

- 0536734: chore: package.json files types/

## 7.3.3

### Patch Changes

- 73f4cba: fix: add main module types file. support react-router and vite-vue and vite-svelte etc.

## 7.3.2

### Patch Changes

- 23f8a93: fix: removed ContainerStyleQuery type

## 7.3.1

### Patch Changes

- 8dbc46b: fix: improved marker and extended types

## 7.3.0

### Minor Changes

- cda0816: feat: There was a change in types: function was refactored to const and type.

## 7.2.4

### Patch Changes

- b5faa6e: fix: rephrase readme and package.json

## 7.2.3

### Patch Changes

- dfd2dac: fix: exposed api types and fixed type bugs

## 7.2.2

### Patch Changes

- 868d5ab: chore: rollback 7.2.0

## 7.2.1

### Patch Changes

- 3c5776b: chore: function changed to constant

## 7.2.0

### Minor Changes

- c562899: feat: support default export and export api type and enable type module

## 7.1.2

### Patch Changes

- 83ecc33: chore: fix variants optional revival

## 7.1.1

### Patch Changes

- fb385a8: chore: bump version to 7.1.1

## 7.1.0

### Minor Changes

- 7e4cff1: feat: update error function and all static

## 7.0.2

### Patch Changes

- b1a1ef0: chore: next security update

## 7.0.1

### Patch Changes

- 1d16d33: chore: bump version to 7.0.1

## 7.0.0

### Major Changes

- 2dc194c: feat: new api marker and extended

## 6.3.2

### Patch Changes

- 59705b6: perf: variants changed arguments from optional to required

## 6.3.1

### Patch Changes

- 0fdf28f: chore: bump version to 6.3.1

## 6.3.0

### Minor Changes

- de2046a: chore: bump version to v6.3.0

## 6.2.1

### Patch Changes

- b14bc9d: chore: bump version to 6.2.1

## 6.2.0

### Minor Changes

- 19b0e55: chore: bump version to v6.2.0

## 6.1.2

### Patch Changes

- 7318647: chore: bump version to v6.1.2

## 6.1.1

### Patch Changes

- c8e0d8a: chore: bump version to 6.1.1

## 6.1.0

### Minor Changes

- d52839e: perf: removed x api, I'll use React inline style from now on

## 6.0.2

### Patch Changes

- 44f3bba: chore: bump version to 6.0.2

## 6.0.1

### Patch Changes

- 918302c: chore: fix Patch 6.0.1 conditional style merging

## 6.0.0

### Major Changes

- f1d353d: feat: with the implementation of the variant API, static "create" and "props" no longer work at runtime.

## 5.0.1

### Patch Changes

- 9e60b5b: chore: bump version to 5.0.1

## 5.0.0

### Major Changes

- a64bc0c: perf: The core is now ESM-only, and no longer supports cjs syntax calls.

## 4.2.1

### Patch Changes

- 27431e6: chore: bump version to 4.2.1

## 4.2.0

### Minor Changes

- 73a6ec7: chore: bump version to 4.2.0

## 4.1.3

### Patch Changes

- 2f1cbb8: chore: bump version to 4.1.3

## 4.1.2

### Patch Changes

- 2c12ea9: perf: props function add a Set that is instantiated only once

## 4.1.1

### Patch Changes

- d46b8ee: refactor: improvements props function runtime efficiency

## 4.1.0

### Minor Changes

- df9ee80: chore: bump version to 4.1.0

## 4.0.5

### Patch Changes

- ecbeff7: chore: security dev dependencies update

## 4.0.4

### Patch Changes

- 647c06e: fix: Fixed a bug that caused the x function to not work

## 4.0.3

### Patch Changes

- 9aaef89: refactor: package.json to removed stylesheet.css and props function is refactored for optimize

## 4.0.2

### Patch Changes

- 648c0fc: chore: bump version to 4.0.2 update readme

## 4.0.1

### Patch Changes

- 5a1fe9d: chore: bump version to 4.0.1 with postcss-plugin OIDC

## 4.0.0

### Major Changes

- d66d398: feat: compiler has been changed program and other plugin bugfix

## 3.1.0

### Minor Changes

- 3fb4cd5: fix: props runtime implementation for the new architecture

## 3.0.1

### Patch Changes

- 8d36854: chore: refactor bump version to v3.0.1

## 3.0.0

### Major Changes

- 2d7407d: feat: I've reduced the runtime code to the bare minimum, which reduces the bundle code to nearly zero.

## 2.4.2

### Patch Changes

- 5bf878d: fix: removed import TextEncoder

## 2.4.1

### Patch Changes

- 81be627: chore: bump version v2.4.1

## 2.4.0

### Minor Changes

- e1a8a72: fix: Fixed pseudo selector edge case handling and updated hash algorithm implementation to 64-bit.

## 2.3.0

### Minor Changes

- e3f9a0b: refactor: fix removed unused assertion and parameter name

## 2.2.4

### Patch Changes

- da87281: fix: improvements pseudo handling no longer loses to flat longhand

## 2.2.3

### Patch Changes

- be8a7b8: refactor: arg name object changed to rule

## 2.2.2

### Patch Changes

- 3af2dee: refactor: variable names have been shortened

## 2.2.1

### Patch Changes

- 1061552: refactor: Eliminated processor redundancy using closures

## 2.2.0

### Minor Changes

- 509257d: feat: version bump only

## 2.1.2

### Patch Changes

- e4a9d77: chore: version bump only

## 2.1.1

### Patch Changes

- 6bd7444: chore: version bump only

## 2.1.0

### Minor Changes

- b12b015: chore: version bump only

## 2.0.3

### Patch Changes

- 9082944: chore(deps): bump zss-engine to 1.2.1

## 2.0.2

### Patch Changes

- fd9442f: Improve package.json metadata across all packages
  - Add homepage field pointing plumeria.dev
  - Add sideEffects: false for better tree-shaking
  - Update descriptions and repository information

## 2.0.1

### Patch Changes

- 84dd781: fix: merging properties in media(container) queries

## 2.0.0

### Major Changes

- ad4a53c: feat: Rename "defineConsts" to "createStatic" and "defineTokens" to "createTheme" and Fixed edge cases in nested pseudo-selector processing

## 1.0.4

### Patch Changes

- b6bb1ca: fix: Increase the query priority by 1

## 1.0.3

### Patch Changes

- be61359: Security patch: Updated Next.js dependency to address a recently disclosed CVE

## 1.0.2

### Patch Changes

- 6afdf44: ci: enable provenance

## 1.0.0

### Major Changes

- b241d7d: chore: release v1.0.0

## 0.29.0

### Minor Changes

- 3ea4d70: fix: Fixed types that cannot use variable properties in queries

## 0.28.2

### Patch Changes

- a173cb2: ci: improve supply chain security via trusted publishing

## 0.28.1

### Patch Changes

- 5404dbc: ci: enable npm provenance

## 0.28.0

### Minor Changes

- 21c43f3: feat: rx function is renamed to x

## 0.27.0

### Minor Changes

- f367fd5: chore version bump only

## 0.26.0

### Minor Changes

- 785b86c: feat: version bump only

## 0.25.5

### Patch Changes

- f73ed9f: chore: version track only

## 0.25.4

### Patch Changes

- 8b59dc5: chore: version track only

## 0.25.3

### Patch Changes

- b24b1b4: chore: version track only

## 0.25.2

### Patch Changes

- 770c22a: chore: version track only

## 0.25.1

### Patch Changes

- 4469f31: chore: version track only

## 0.25.0

### Minor Changes

- c91fb8b: feat: zss-engine@latest update

## 0.24.5

### Patch Changes

- e3f3151: fix: added :not(#\#) to pseudo and special syntax

## 0.24.4

### Patch Changes

- 09f477b: feat: added TSDocs to the API and porting overrideLonghand in create.ts to zss-engine

## 0.24.3

### Patch Changes

- 8f8916d: refactor: improve any types

## 0.24.2

### Patch Changes

- 913982f: fix: fixed an issue where flat filtering would not succeed when media filtering occurred

## 0.24.1

### Patch Changes

- 6c9c3fb: chore: version track only

## 0.24.0

### Minor Changes

- ee90341: feat: readme updated

## 0.23.2

### Patch Changes

- 78e3faa: chore: version bump only

## 0.23.1

### Patch Changes

- bfa1217: chore: version bump only

## 0.23.0

### Minor Changes

- 8e3567e: chore: version bump only

## 0.22.4

### Patch Changes

- 02d1641: fix: media queries: don't output longhand if shorthand comes after

## 0.22.3

### Patch Changes

- aa00efa: chore: version bump only

## 0.22.2

### Patch Changes

- e9cc299: chore: version bump only

## 0.22.1

### Patch Changes

- e7d1dcb: fix: fixed so that longhands are filtered if they come before shorthands, and no ordering issues occur if longhands come after shorthands

## 0.22.0

### Minor Changes

- 2db53f8: fix: fixed a bug that caused longhand to disappear when shorthand was present during media queries.

## 0.21.5

### Patch Changes

- c9f64a5: chore: version bump only

## 0.21.4

### Patch Changes

- bcd57e4: refactor: further adjustments to variable name

## 0.21.3

### Patch Changes

- 584e992: refactor: fit to 25kB for npm bundle size

## 0.21.2

### Patch Changes

- ffdf0e4: chore: removed the istanbul ignore next

## 0.21.1

### Patch Changes

- 9a0a31d: chore: removed the code related to the commented out tests

## 0.21.0

### Minor Changes

- 8175d8e: fix: defineTokens the key has been corrected to kebab case

## 0.20.4

### Patch Changes

- eb1ed30: chore: version bump only

## 0.20.3

### Patch Changes

- b7d1745: chore: version bump only

## 0.20.2

### Patch Changes

- 8d7f009: chore: version bump only

## 0.20.1

### Patch Changes

- 74313b2: fix: remove unnecessary join spaces in the sheet

## 0.20.0

### Minor Changes

- a8af963: feat: readme.md updated

## 0.19.4

### Patch Changes

- 890aaba: feat: version bump only

## 0.19.3

### Patch Changes

- b6e33cf: feat: version bump only

## 0.19.2

### Patch Changes

- f0d3023: feat: zss-engine@latest update

## 0.19.1

### Patch Changes

- 33783c2: feat: add view-transition-group and view-transition-image-pair

## 0.19.0

### Minor Changes

- 77589dc: feat: added viewTransition and defineVars was removed and defineTheme was renamed to defineTokens

## 0.18.4

### Patch Changes

- c9f607b: feat: version bump only

## 0.18.3

### Patch Changes

- 5c19c0d: feat: dependencies update

## 0.18.2

### Patch Changes

- 6711508: feat: version bump only

## 0.18.1

### Patch Changes

- 09e40c8: feat: readme update and add keywords

## 0.18.0

### Minor Changes

- 51f6ab0: feat: removed global api that is no longer needed

## 0.17.1

### Patch Changes

- 4729589: feat: version bump only

## 0.17.0

### Minor Changes

- d5b1112: feat: fix 0.16.0 did not work, so the method following 0.15.7 was completed
- bbbf3c3: feat: Eliminate injection entirely and use plugins to inject static sheet import statements.

### Patch Changes

- cd5c438: feat: core dependencies update

## 0.16.2

### Patch Changes

- b533471: feat: version bump only

## 0.16.1

### Patch Changes

- beadbde: feat: core dependencies update

## 0.16.0

### Minor Changes

- c61d0a2: feat: Eliminate injection entirely and use plugins to inject static sheet import statements.

## 0.15.7

### Patch Changes

- e2cc667: fix: client inject specificity and dependencies update

## 0.15.6

### Patch Changes

- 690efd3: fix: the inject client will no longer inject if there is already a staged CSSRule, completely resolving the conflict issue.

## 0.15.5

### Patch Changes

- e17b3b6: fix: fix to inject media hashes and styles separately instead of combining them

## 0.15.4

### Patch Changes

- 488a916: feat: version bump only

## 0.15.3

### Patch Changes

- 878c4e0: fix: core update fix client injection to not overwrite atoms when using nextjs

## 0.15.2

### Patch Changes

- cdc620e: fix: version bump only

## 0.15.1

### Patch Changes

- 0a44427: fix: readme update v0.15.1

## 0.15.0

### Minor Changes

- 8ea5d65: feat: An official next-plugin has been developed.

## 0.14.10

### Patch Changes

- 22cf86e: fix: types rollback changed from brand type to normal object type, compatible with inline style.

## 0.14.9

### Patch Changes

- 07eff3d: fix: Fixed to inject each style individually

## 0.14.8

### Patch Changes

- 5a2b9e0: feat: Upgrade to match the compiler

## 0.14.7

### Patch Changes

- ddff105: fix: dependencies update
- 567a381: fix(core/processors/css.ts): buildCreate to buildProps

## 0.14.6

### Patch Changes

- 1b6b4eb: feat: dependencies update

large fixes: comprehensively updated the list of integers that are not converted to px.  
This version 0.14.6 is considered LTS.

## 0.14.5

### Patch Changes

- 0aa07e8: refactor: fix atom duplication without post-processing

#### dev mode injection bug

Fixed an issue where media queries would not go below when the same atom was used above and below.

## 0.14.4

### Patch Changes

- 9debd82: fix: mini fix console --view unnecesary line and rx argment now takes className

## 0.14.3

### Patch Changes

- ddb2346: fix: dependencies update

## 0.14.2

### Patch Changes

- 41fe37c: feat: readme update

## 0.14.1

### Patch Changes

- 586de84: fix: generate atoms in media

## 0.14.0

### Minor Changes

- bded796: feat: Props are now compiled, so only the CSS you use is generated.

## 0.13.8

### Patch Changes

- cc91683: feat: README.md update

## 0.13.7

### Patch Changes

- 6fb1843: fix(deps): add px exception list: dependencies update.

These are lists that contain numbers as type number but are not converted to pixels.

```ts
const exception = [
  'animation-iteration-count',
  'column-count',
  'columns',
  'fill-opacity',
  'flex',
  'flex-grow',
  'flex-shrink',
  'flood-opacity',
  'font-size-adjust',
  'font-weight',
  'grid-column',
  'grid-column-end',
  'grid-column-start',
  'grid-row',
  'grid-row-end',
  'grid-row-start',
  'initial-letter',
  'line-height',
  'opacity',
  'order',
  'orphans',
  'scale',
  'shape-image-threshold',
  'stop-opacity',
  'stroke-opacity',
  'tab-size',
  'widows',
  'z-index',
  'zoom',
];
```

## 0.13.6

### Patch Changes

- 2fdfae5: fix: Fixed an issue in 0.13.4 and below where flat atom classes in media queries would conflict with regular atom classes.

This was resolved by hashing media as an object.

```ts
const hashInput = parentAtRule
  ? { [parentAtRule]: singlePropObj }
  : singlePropObj;
const atomicHash = genBase36Hash(hashInput, 1, 8);
```

## 0.13.5

### Patch Changes

- 5182354: fix: Fixed a bug where global atoms were generated even when there were only media atoms

## 0.13.4

### Patch Changes

- 1d079e6: fix(core/create.ts): Improved output without post-processing

## 0.13.3

### Patch Changes

- 310e0ff: fix: console output remove unnecessary lines

## 0.13.2

### Patch Changes

- b937df7: fix: Fixed a small console output bug and fixed atomic hash to 8 characters.

## 0.13.1

### Patch Changes

- ee2911e: feat(core): add AtomicClass property and value for hover completion

## 0.13.0

### Minor Changes

- d7dcf5d: feat(core, compiler): atomicize create function

Background:
The main create function had a large impact on CSS size.
This was atomized to make it easier to scale.

Change:

- Fixed create() into distinct atomicize styles:

Impact:

- Atomization of the main create function minimizes linear growth of CSS bundles

When using a class name in has is where, you can use it dynamically by cutting the variable as follows.

```ts
// Object that summarizes color styles
const colorStyles = css.create({
  primaryText: {
    color: 'pink',
    [css.media.maxWidth(765)]: {
      color: 'skyblue',
    },
  },
});

// Use has() to change the font size of elements that have primaryText
const layoutStyles = css.create({
  highlightedSection: {
    [ps.fn.has(colorStyles.$primaryText)]: {
      fontSize: 24,
    },
  },
});
```

## 0.12.1

### Patch Changes

- 4b8c0ef: feat: readme update

## 0.12.0

### Minor Changes

- b273ff1: feat: Returns the className directly with the dollar sign

## 0.11.5

### Patch Changes

- f87d9a0: fix: Fixed an issue where nested selector types in ReturnType<T> were collapsed by completion.

## 0.11.4

### Patch Changes

- e8a9b4c: fix(core/src): change to named export and import

## 0.11.3

### Patch Changes

- 8773ffe: fix(core): Removed tsdown comments from npm bundle

## 0.11.2

### Patch Changes

- 4e5a7f0: refactor(core): refactored readme and source

## 0.11.1

### Patch Changes

- 72fad7e: fix(core): readme update eslint description add no-destructure rule

## 0.11.0

### Minor Changes

- 7edce11: feat: API specification change: and compiler updated

## 0.10.5

### Patch Changes

- d7bf9ff: fix(core): css.ts fix createComposite arg type

## 0.10.4

### Patch Changes

- 57cca0e: fix(cx.ts): use new Set do not output the same value

## 0.10.3

### Patch Changes

- ffcd871: fix: bugfix included license

## 0.10.1

### Patch Changes

- b60c70b: fix(core): Change color is back to a css class and readme fixed

## 0.10.0

### Minor Changes

- cda35e6: feat(core): 0.10.0: pseudo(ps) and color are now separated from their CSS classes.

## 0.9.10

### Patch Changes

- 29fb635: fix(core package.json): fix typo processors import field

## 0.9.9

### Patch Changes

- 091fac1: feat(core): new API add css.createComposite()

## 0.9.8

### Patch Changes

- d590cdd: feat(core): add defineConsts API and README update
  The create function type has been modified to add readonly.

## 0.9.7

### Patch Changes

- e7d4390: fix: core README.md update

## 0.9.6

### Patch Changes

- ac4f76c: feat: readme and package description update

## 0.9.5

### Patch Changes

- fcbe1a7: feat(dependencies): update zss-utils use tsdown

## 0.9.4

### Patch Changes

- 9116bee: fix: fix vendor prefix output

## 0.9.3

### Patch Changes

- 2ad93c8: fix: defineVars and defineTheme return type

## 0.9.2

### Patch Changes

- a31ea4d: fix: update readme and description and sourceMap false

## 0.9.1

### Patch Changes

- 6721df4: fix(Minor patch): 0.9.0 has already been released, so I uploaded a patch and released it.

## 0.9.0

### Minor Changes

- 7cfea3f: features: Minor update
  - Rename stylesheet/core.css to stylesheet.css
  - Major API changes: defineThemeVars split into defineVars and defineTheme
  - Stronger type safety for utility(media, eg.) return types
  - Added all color completions to color.\*\*\*
  - API type definitions are now public
  - Files have been combined to simplify the architecture

## 0.8.14

### Patch Changes

- 32e6073: fix(README): update colors to color

## 0.8.13

### Patch Changes

- 586ec10: feat: Returned responsibility from zss-utils.

## 0.8.12

### Patch Changes

- ad15df4: refactor(zss-utils): refactored core and zss-utils.

## 0.8.11

### Patch Changes

- 54a348f: feat: readme update and compile minify is production only

## 0.8.10

### Patch Changes

- bb6b0c0: feat: In the compiler swc settings, set react.runtime to automatic.

## 0.8.8

### Patch Changes

- a2f9318: feat(peerDependencies): Changed the compiler and went back to rscute 0.2.4 from jttx.  
  Now you can start it with node -r, so there is no need to search for the rscute path, and it is now stable.

## 0.8.6

### Patch Changes

- 7b6fa8b: feat(peerDependencies): Please use a compiler that uses stable jttx from 0.8.6 onwards.

## 0.8.5

### Patch Changes

- c58a297: feat: postcss and lightningcss are now available

## 0.8.4

### Patch Changes

- 3b2c862: feat: Postcss and lightningcss processing have been added to the compiler post-processing. The AST parser has been changed from TypeScript to SWC, making it faster.

## 0.8.3

### Patch Changes

- 32568e0: fix(core): fix readme and update compiler perDependencies

## 0.8.2

### Patch Changes

- fix: mini fix readme.md update

## 0.8.1

### Patch Changes

- fix: mini fix readme.md update

## 0.8.0

### Minor Changes

- refactor: Dependencies have been packaged into zss-utils.
  In 0.8.0 the API was made public (zss-utils), which includes the backend
  as zss-engine and is a bridge library that provides the API.

## 0.7.20

### Patch Changes

- 448074b: feat(docs): readme.md updated

## 0.7.19

### Patch Changes

- 6749af3: Fixed: prevent errors from occurring with image extensions, css extensions, etc.

## 0.7.11

### Patch Changes

- 3b9ce1a: fix: fix vite production environment

## 0.7.10

### Patch Changes

- d57e057: feat: replaced @plumeria/collection with style-preset

## 0.7.9

### Patch Changes

- e7be3d3: feat: @plumeria/core LTS. To the rust base swc compiler

## 0.7.8

### Patch Changes

- 9f4d373: feat: Distribution dist/esm|cjs types
- Updated dependencies [9f4d373]
  - @plumeria/collection@0.5.2

## 0.7.7

### Patch Changes

- a4f3c50: feat: compiler: faster log timing core: dependencies and fix

## 0.7.6

### Patch Changes

- Updated dependencies [3be50fe]
  - @plumeria/collection@0.5.1

## 0.7.5

### Patch Changes

- Updated dependencies [8f12aff]
  - @plumeria/collection@0.5.0

## 0.7.4

### Patch Changes

- ceac330: feat: readme add lint key rule and add package.json author.

## 0.7.3

### Patch Changes

- 4d397b6: feat: readme update

## 0.7.2

### Patch Changes

- 8f69b3a: feat: update zss-engine@0.2.15

## 0.7.1

### Patch Changes

- 9190340: feat: anchor the dependencies

## 0.7.0

### Minor Changes

- 99edcc7: feat: rx for react dynamic state

## 0.6.9

### Patch Changes

- 6c91a26: feat: security update
- Updated dependencies [6c91a26]
  - @plumeria/collection@0.4.1

## 0.6.8

### Patch Changes

- [`20bb089`](https://github.com/zss-in-js/plumeria/commit/20bb0898ab15fdb8c355285e0c3e9835c37d2aa4) Thanks [@refirst11](https://github.com/refirst11)! - feat: PseudoElementType has been added to types in zss-engine@0.2.8

## 0.6.7

### Patch Changes

- [`ef0eec2`](https://github.com/zss-in-js/plumeria/commit/ef0eec2dd540bbc6451899e909f1297d9b16a43c) Thanks [@refirst11](https://github.com/refirst11)! - feat: dependencies update zss-engine@0.2.7

## 0.6.6

### Patch Changes

- Updated dependencies [[`d8cec99`](https://github.com/zss-in-js/plumeria/commit/d8cec995d5cf180e91fa823390dd3c3154aeddde)]:
  - @plumeria/collection@0.4.0

## 0.6.5

### Patch Changes

- [`083c86c`](https://github.com/zss-in-js/plumeria/commit/083c86c82602be1bcbfcf62de7bf71b81467e0ba) Thanks [@refirst11](https://github.com/refirst11)! - Separation of dist and types was complicated to manage, so we rolled it back.

- Updated dependencies [[`083c86c`](https://github.com/zss-in-js/plumeria/commit/083c86c82602be1bcbfcf62de7bf71b81467e0ba)]:
  - @plumeria/collection@0.3.1

## 0.6.4

### Patch Changes

- Updated dependencies [[`3333425`](https://github.com/zss-in-js/plumeria/commit/333342500841e5466eaeff0418801174ca9fc42a)]:
  - @plumeria/collection@0.3.0

## 0.6.3

### Patch Changes

- [`966a794`](https://github.com/zss-in-js/plumeria/commit/966a7945cc571c92179602f467ce4f9b042b3c41) Thanks [@refirst11](https://github.com/refirst11)! - feat: build imporve and add sourceMap

- Updated dependencies [[`966a794`](https://github.com/zss-in-js/plumeria/commit/966a7945cc571c92179602f467ce4f9b042b3c41)]:
  - @plumeria/collection@0.2.2

## 0.6.2

### Patch Changes

- [`d8e7fce`](https://github.com/zss-in-js/plumeria/commit/d8e7fceca6f03221c09d00bc3bf36757ae71e63e) Thanks [@refirst11](https://github.com/refirst11)! - fix: Minify has been discontinued for security reasons.

- Updated dependencies [[`d8e7fce`](https://github.com/zss-in-js/plumeria/commit/d8e7fceca6f03221c09d00bc3bf36757ae71e63e)]:
  - @plumeria/collection@0.2.1

## 0.6.1

### Patch Changes

- [`ee8d212`](https://github.com/zss-in-js/plumeria/commit/ee8d212096f17fb18070fb98f47df834fed9f1eb) Thanks [@refirst11](https://github.com/refirst11)! - feat: zss-engine to v0.2.5

## 0.6.0

### Minor Changes

- [`a80c383`](https://github.com/zss-in-js/plumeria/commit/a80c383f7510648d2f764f83d91910a7471a9071) Thanks [@refirst11](https://github.com/refirst11)! - feat: Moved bin responsibilities to the compiler and made the compiler independent of dependencies, allowing for gradual adoption.

## 0.5.1

### Patch Changes

- Updated dependencies [[`1548726`](https://github.com/zss-in-js/plumeria/commit/1548726ea81f757728d25285a07bbd59c8c8dd9f)]:
  - @plumeria/compiler@0.5.1

## 0.5.0

### Minor Changes

- feat: support dual package

### Patch Changes

- Updated dependencies []:
  - @plumeria/compiler@0.5.0
  - @plumeria/collection@0.2.0

## 0.4.0

### Minor Changes

- [`10e3f64`](https://github.com/zss-in-js/plumeria/commit/10e3f642fd0c4983256f2a1c45adbf64bd9af2dc) Thanks [@refirst11](https://github.com/refirst11)! - feat: release v0.4.0 restoring stable implementation from v0.2.5.The experimental changes in v0.3.0 are being reverted in favor of the proven stable implementation from v0.2.5, now released as v0.4.0.

## 0.3.1

### Patch Changes

- [`a0ee1fc`](https://github.com/zss-in-js/plumeria/commit/a0ee1fc48e232197003656b33090a199ed0ae4d6) Thanks [@refirst11](https://github.com/refirst11)! - fix: revert compiler has been restored to its dependencies

## 0.3.0

### Minor Changes

- [`0473b77`](https://github.com/zss-in-js/plumeria/commit/0473b77b013284b64a909d585ab5f5b3080dc97a) Thanks [@refirst11](https://github.com/refirst11)! - feat: The @plumeria/compiler has been separated from its @plumeria/core dependencies.

## 0.2.5

### Patch Changes

- a08ff12: chore(package): globby to fast-glob

## 0.2.4

### Patch Changes

- 54bc23c: Added support for AndString syntax in mediaQuery

## 0.2.3

### Patch Changes

- 26839d2: fix: removed non-null assertion in defineThemeVars
- Updated dependencies [c165e69]
  - @plumeria/collection@0.1.2

## 0.2.2

### Patch Changes

- 5a1fc0a: fix: move path inside the function. A bug in vite has been fixed.

## 0.2.1

### Patch Changes

- 88ecf6c: update: zss-engine 0.2.2

## 0.2.0

### Minor Changes

- da443f6: feat: ServerCSS move to @plumeria/next

## 0.1.3

### Patch Changes

- e34ce8c: fix: missing not include styles folder

## 0.1.2

### Patch Changes

- 0c739b4: fix: number definition

## 0.1.1

### Patch Changes

- fafccc7: fixup pnpm bin
- Updated dependencies [fafccc7]
  - @plumeria/compiler@0.1.1
