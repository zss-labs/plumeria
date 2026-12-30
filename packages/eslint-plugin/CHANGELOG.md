## 22.22.0

### Minor Changes

- d2e7860: - Feat: Accept the keywords of cssdefs 1.4, such as `grid-lanes`, `chain`, `base-select` and `oblique-only`, in the types and in `validate-values`.
  - Fix: Accept valid CSS that `validate-values` rejected, such as `alpha()`, system colors, `flow-start`, `sibling-index()` and `revert-rule`.
  - Fix: Report invalid values that `validate-values` missed in `fontFamily`, `animationName`, `transitionProperty`, `positionTryFallbacks`, `maskPosition`, `flex`, `textDecoration`, `textFit` and `imageResolution`.

### Patch Changes

- Updated dependencies [d2e7860]
  - @plumeria/compiler@22.22.0

## 22.21.0

### Minor Changes

- b39590b: Bump version to 22.21.0

### Patch Changes

- Updated dependencies [b39590b]
  - @plumeria/compiler@22.21.0

## 22.20.0

### Minor Changes

- 11bec91: Bump version to 22.20.0

### Patch Changes

- Updated dependencies [11bec91]
  - @plumeria/compiler@22.20.0

## 22.19.0

### Minor Changes

- 00c2f01: Bump version to 22.19.0

### Patch Changes

- Updated dependencies [00c2f01]
  - @plumeria/compiler@22.19.0

## 22.18.0

### Minor Changes

- 67ab8f7: Bump version to 22.18.0

### Patch Changes

- Updated dependencies [67ab8f7]
  - @plumeria/compiler@22.18.0

## 22.17.0

### Minor Changes

- acecbe6: Bump version to 22.17.0

### Patch Changes

- Updated dependencies [acecbe6]
  - @plumeria/compiler@22.17.0

## 22.16.0

### Minor Changes

- b02bb96: Bump version to 22.16.0

### Patch Changes

- Updated dependencies [b02bb96]
  - @plumeria/compiler@22.16.0

## 22.15.0

### Minor Changes

- da2c9e3: - Update: Update cssdefs to 1.2.2 and zss-engine to 3.6.4.
  - Feat: Accept `WebkitTextStroke`.
  - Fix: Allow `css.varType` keys inside `css.keyframes`.
  - Fix: Allow comma-separated `css.keyframes` selectors such as `'0%, 100%'`.
  - Update: Stop reading the `typedcss` export condition for source packages.

### Patch Changes

- Updated dependencies [da2c9e3]
  - @plumeria/compiler@22.15.0

## 22.14.0

### Minor Changes

- 2f4afaa: - Update: Update cssdefs to 1.2.1 and zss-engine to 3.6.3.
  - Feat: Validate `textAutospaceSize`, `textDecorationSkipSpaces` and the `links` and `tabs` keywords of `scrollMarkerGroup`.
  - Fix: Keep `textAutospaceSize` unitless when it is a JS number.

### Patch Changes

- Updated dependencies [2f4afaa]
  - @plumeria/compiler@22.14.0

## 22.13.0

### Minor Changes

- 42e08ce: - Feat: Check shorthands, transform functions, shapes and images that contain `var()`, and report only the fixed parts no substitution can fix.
  - Fix: Accept `var()` between transform functions and for a shadow layer or offset pair.
  - Fix: Report empty font families, `shape()` commands and gradient color stops next to `var()`.

### Patch Changes

- Updated dependencies [42e08ce]
  - @plumeria/compiler@22.13.0

## 22.12.0

### Minor Changes

- 4b01436: - Feat: Validate the `font`, `transition`, `animation`, `listStyle`, `caret` and `positionTry` shorthands.
  - Fix: Validate counters, grid placement, `willChange`, `container` and timeline values.
  - Fix: Check color, gradient, image and basic shape functions against the spec.
  - Fix: Check styles wrapped in `as const` or `satisfies`, computed keys, spreads and namespace `styled` calls.
  - Fix: Allow JavaScript numbers for shorthands that become valid CSS once `px` is appended.
  - Fix: Accept any four printable ASCII characters as a font feature tag.
  - Fix: Keep `hyphenateLimitLines` unitless in the compiler.

### Patch Changes

- Updated dependencies [4b01436]
  - @plumeria/compiler@22.12.0

## 22.11.0

### Minor Changes

- c8141d9: - Fix: Check the type of CSS math expressions against each property in `validate-values`.
  - Fix: Report negative sizes, out-of-range numbers, and non-integer JavaScript numbers where CSS requires an integer.
  - Fix: Validate `gridTemplate` and `grid` axes, auto-flow order and named areas.
  - Fix: Check `@plumeria/core` calls made before the import, through a `__proto__` alias, or through `styled` bracket keys.
  - Fix: Report BigInt, RegExp and non-finite literals, and `;` or `!` in `var()` fallbacks.
  - Fix: Accept valid combinations in text, alignment, transform, easing and image orientation properties.

### Patch Changes

- Updated dependencies [c8141d9]
  - @plumeria/compiler@22.11.0

## 22.10.0

### Minor Changes

- b208931: - Fix: Accept valid CSS shorthands, relative colors, subgrids, and filters in `validate-values`.
  - Fix: Report malformed grid areas and out-of-range CSS values.
  - Fix: Check CSS math expressions against the declared syntax in `css.varType()`.
  - Fix: Report unmatched parentheses in at-rule conditions.
  - Update: Pin the compiler's `@emnapi/core` and `@emnapi/runtime` development dependencies to 1.11.3.

### Patch Changes

- Updated dependencies [b208931]
  - @plumeria/compiler@22.10.0

## 22.9.0

### Minor Changes

- bb0fefc: Bump version to 22.9.0

### Patch Changes

- Updated dependencies [bb0fefc]
  - @plumeria/compiler@22.9.0

## 22.8.0

### Minor Changes

- 48abc27: - Feat: Raise `no-mutable-binding`, `no-order-dependent-overlap` and `no-unresolved-composition` from `warn` to `error` in `recommended`, `plumerialint` and the config generated by `@plumeria/init`.
  - Refactor: Parse CSS values, selectors and at-rules with `@csstools/css-tokenizer` instead of regular expressions.
  - Fix: Report values the old patterns accepted by mistake, such as partial `border` keywords, empty values, unbalanced brackets and leading or trailing whitespace.
  - Fix: Accept valid values the old patterns rejected, such as nested functions, tab separators, exponents, `oklch()` hue angles and `fit-content()` in `gridTemplateRows`.
  - Fix: Require both `cursor` hotspot coordinates and accept `image-set()` in `cursor`.
  - Fix: Reject repeated `touch-action` axes and keyframe offsets outside 0–100%.
  - Perf: Reduce first-pass validation time for 4,128 CSS values from about 1 s to 24 ms.

### Patch Changes

- Updated dependencies [48abc27]
  - @plumeria/compiler@22.8.0

## 22.7.7

### Patch Changes

- ab00d7f: Bump version to 22.7.7
- Updated dependencies [ab00d7f]
  - @plumeria/compiler@22.7.7

## 22.7.6

### Patch Changes

- 067c7ce: - Fix: Accept math functions such as `calc()` as color-mix percentages in validate-values.
  - Update: Build and test the Next.js plugin against Next.js 16.5.1.
  - Update: Show the banner first in the README and link the Playground under the example.
- Updated dependencies [067c7ce]
  - @plumeria/compiler@22.7.6

## 22.7.5

### Patch Changes

- 927afdd: Bump version to 22.7.5
- Updated dependencies [927afdd]
  - @plumeria/compiler@22.7.5

## 22.7.4

### Patch Changes

- ed96d12: Bump version to 22.7.4
- Updated dependencies [ed96d12]
  - @plumeria/compiler@22.7.4

## 22.7.3

### Patch Changes

- aa45302: Bump version to 22.7.3
- Updated dependencies [aa45302]
  - @plumeria/compiler@22.7.3

## 22.7.2

### Patch Changes

- 9504c48: - Fix: Tell how to override a style without !important in no-important.
- Updated dependencies [9504c48]
  - @plumeria/compiler@22.7.2

## 22.7.1

### Patch Changes

- d79fcfa: - Fix: Tell how to resolve composed overlaps in no-order-dependent-overlap.
- Updated dependencies [d79fcfa]
  - @plumeria/compiler@22.7.1

## 22.7.0

### Minor Changes

- ff9b990: - Feat: Compare styles composed in one css.use() call in no-order-dependent-overlap.
  - Feat: Compare styles a component receives through props with its own styles, and two received props passed by one call, in no-order-dependent-overlap.
  - Feat: Add includePropStyles to scanAll to return each prop entry's style, call site, guards and key choices.
  - Fix: Pass a const alias of a css.create style to a component through the styling prop instead of compiling it to className.
  - Fix: Treat border-image as a longhand of border.
  - Update: Turn off expand-border-shorthands in the build lint and leave border unexpanded.
  - Update: Bump zss-engine to 3.6.1.

### Patch Changes

- Updated dependencies [ff9b990]
  - @plumeria/compiler@22.7.0

## 22.6.1

### Patch Changes

- fb96adc: - Fix: Rename the no-use-important rule to no-important.
  - Fix: Enable no-important in the oxlint config shipped with the ESLint plugin and in the one written by @plumeria/init.
- Updated dependencies [fb96adc]
  - @plumeria/compiler@22.6.1

## 22.6.0

### Minor Changes

- 20afa9c: - Feat: Normalize each declaration through Lightning CSS before naming its atomic class, so equal values share one class.
  - Feat: Reject !important at build time.
  - Feat: Add the no-use-important rule to the ESLint plugin and enable it as an error in the recommended config.
  - Update: Pin lightningcss to 1.33.0 in @plumeria/utils to match the compiler.
  - Update: Bump zss-engine to 3.6.0.

### Patch Changes

- Updated dependencies [20afa9c]
  - @plumeria/compiler@22.6.0

## 22.5.2

### Patch Changes

- 3059c50: - Update: Skip sort-properties and format-properties in the build lint; plumeria-lint and the recommended config still report them.
- Updated dependencies [3059c50]
  - @plumeria/compiler@22.5.2

## 22.5.1

### Patch Changes

- 32fdb15: - Feat: Sort the corner and corner-shape properties next to border-radius in sort-properties.
- Updated dependencies [32fdb15]
  - @plumeria/compiler@22.5.1

## 22.5.0

### Minor Changes

- 1a60a58: - Update: Bump cssdefs to 1.2.0, adding the corner shorthands and removing textDecorationSkipSpaces.
  - Update: Recognize the corner shorthands and drop textDecorationSkipSpaces in no-unknown-css-properties and validate-values.
  - Feat: Order the corner shorthands above border-radius, corner-shape and the side corner shapes in the atomic cascade.
  - Fix: Reject negative radii for border-radius, its longhands and the corner shorthands in validate-values.

### Patch Changes

- Updated dependencies [1a60a58]
  - @plumeria/compiler@22.5.0

## 22.4.3

### Patch Changes

- 4c7b121: Bump version to 22.4.3
- Updated dependencies [4c7b121]
  - @plumeria/compiler@22.4.3

## 22.4.2

### Patch Changes

- 4efe3f9: - Fix: Accept percentages in logical margin and inset properties, blockSize and inlineSize in validate-values.
- Updated dependencies [4efe3f9]
  - @plumeria/compiler@22.4.2

## 22.4.1

### Patch Changes

- 2bee8c2: Bump version to 22.4.1
- Updated dependencies [2bee8c2]
  - @plumeria/compiler@22.4.1

## 22.4.0

### Minor Changes

- 49bf156: - Update: Bump cssdefs to 1.1.0.
  - Update: Accept `block`, `block-start` and `block-end` for marginTrim instead of `in-flow` and `all`.

### Patch Changes

- Updated dependencies [49bf156]
  - @plumeria/compiler@22.4.0

## 22.3.4

### Patch Changes

- 594b324: - Update: Leave className and style written beside sx in place, so an attribute added after them overrides them, instead of merging them.
  - Fix: Write a generated attribute that collides with a written one as a spread with a string key, so the output has no duplicate JSX attributes.
  - Update: Let the className and style passed to a styled component win over the generated ones.
  - Refactor: Take the style prop of a styled component from the element props that core declares.
  - Feat: Report className and style passed to a styled component in no-mixed-styling-props, including one imported from another module.
- Updated dependencies [594b324]
  - @plumeria/compiler@22.3.4

## 22.3.3

### Patch Changes

- b0c8583: Bump version to 22.3.3
- Updated dependencies [b0c8583]
  - @plumeria/compiler@22.3.3

## 22.3.2

### Patch Changes

- 0d6bb5f: Bump version to 22.3.2
- Updated dependencies [0d6bb5f]
  - @plumeria/compiler@22.3.2

## 22.3.1

### Patch Changes

- 25f8700: Bump version to 22.3.1
- Updated dependencies [25f8700]
  - @plumeria/compiler@22.3.1

## 22.3.0

### Minor Changes

- cd31419: - Feat: Add styled components from @plumeria/react, compiled to the sx prop
  - Feat: Lint styled objects in eslint-plugin rules
  - Fix: Evaluate each dynamic style argument once in source order
  - Fix: Read each sx element and received style once
  - Fix: Reject a spread or a computed key in a named argument
  - Fix: Cap styled inheritance at 16 levels
  - Fix: Support at-rules and starting-style in eslint-plugin

### Patch Changes

- Updated dependencies [cd31419]
  - @plumeria/compiler@22.3.0

## 22.2.5

### Patch Changes

- ae33979: Bump version to 22.2.5
- Updated dependencies [ae33979]
  - @plumeria/compiler@22.2.5

## 22.2.4

### Patch Changes

- 2861ec6: Bump version to 22.2.4
- Updated dependencies [2861ec6]
  - @plumeria/compiler@22.2.4

## 22.2.3

### Patch Changes

- db2ffbf: - Feat: Add the `use-to-prop` codemod to migrate `className={css.use(...)}` to the styling prop.
  - Feat: Expose style objects in compiler scan results and detect order-dependent overlaps between styles composed across modules.
- Updated dependencies [db2ffbf]
  - @plumeria/compiler@22.2.3

## 22.2.2

### Patch Changes

- cafc969: Bump version to 22.2.2
- Updated dependencies [cafc969]
  - @plumeria/compiler@22.2.2

## 22.2.1

### Patch Changes

- 001350b: Bump version to 22.2.1
- Updated dependencies [001350b]
  - @plumeria/compiler@22.2.1

## 22.2.0

### Minor Changes

- a53916a: - Feat: Add `@plumeria/migrate` for CSS Modules, vanilla-extract, Emotion, styled-components, StyleX, and Tailwind CSS. Preview changes with `--dry-run` and review holds for styles that need manual migration.
  - Update: Pin core to cssdefs 1.0.2 and generate the ESLint property list from the same definitions.
  - Feat: Extend ESLint value validation to every CSSDefs property and suggest corrections for mistyped keywords and kebab-case property names.
  - Update: Remove the `migrate-to-typedcss` codemod and its `migrateToTypedCSS` export.
  - Refactor: Simplify script setup in `@plumeria/init`.

### Patch Changes

- Updated dependencies [a53916a]
  - @plumeria/compiler@22.2.0

## 22.1.2

### Patch Changes

- 6b661b7: Bump version to 22.1.2
- Updated dependencies [6b661b7]
  - @plumeria/compiler@22.1.2

## 22.1.1

### Patch Changes

- f90bec1: - Update: set the author to zss-labs in package.json
- Updated dependencies [f90bec1]
  - @plumeria/compiler@22.1.1

## 22.1.0

### Minor Changes

- 32731ff: Bump version to 22.1.0

### Patch Changes

- Updated dependencies [32731ff]
  - @plumeria/compiler@22.1.0

## 22.0.16

### Patch Changes

- 48f510a: Bump version to 22.0.16
- Updated dependencies [48f510a]
  - @plumeria/compiler@22.0.16

## 22.0.15

### Patch Changes

- a00ffdb: Bump version to 22.0.15
- Updated dependencies [a00ffdb]
  - @plumeria/compiler@22.0.15

## 22.0.14

### Patch Changes

- 186f778: Bump version to 22.0.14
- Updated dependencies [186f778]
  - @plumeria/compiler@22.0.14

## 22.0.13

### Patch Changes

- 3a51d2a: Bump version to 22.0.13
- Updated dependencies [3a51d2a]
  - @plumeria/compiler@22.0.13

## 22.0.12

### Patch Changes

- d1f4e7b: Bump version to 22.0.12
- Updated dependencies [d1f4e7b]
  - @plumeria/compiler@22.0.12

## 22.0.11

### Patch Changes

- 624294a: - Update: Regenerate the CSS types and property list from mdn-data, adding fitTolerance, hyphenateLimitLines, whiteSpaceTrim and wrapInside and removing flowTolerance.
- Updated dependencies [624294a]
  - @plumeria/compiler@22.0.11

## 22.0.10

### Patch Changes

- b902845: - Feat: accept vendor-prefixed pseudo-elements for scrollbars and form controls in `validate-pseudos`
- Updated dependencies [b902845]
  - @plumeria/compiler@22.0.10

## 22.0.9

### Patch Changes

- 34134e9: Bump version to 22.0.9
- Updated dependencies [34134e9]
  - @plumeria/compiler@22.0.9

## 22.0.8

### Patch Changes

- 6f46d7f: - Update: stop adding `rimraf .next` before `dev` and `build` on Next.js in init, since a kept `.next` builds safely
  - Update: README of core, unplugin, eslint-plugin, inspector, headlessui, codemod and wind
- Updated dependencies [6f46d7f]
  - @plumeria/compiler@22.0.8

## 22.0.7

### Patch Changes

- 6b1d5c0: Bump version to 22.0.7
- Updated dependencies [6b1d5c0]
  - @plumeria/compiler@22.0.7

## 22.0.6

### Patch Changes

- 69c3408: Fix: scrollBehavior spelling in propertyGroups.ts
- Updated dependencies [69c3408]
  - @plumeria/compiler@22.0.6

## 22.0.5

### Patch Changes

- 1f02fad: Bump version to 22.0.5
- Updated dependencies [1f02fad]
  - @plumeria/compiler@22.0.5

## 22.0.4

### Patch Changes

- a0aebf5: Bump version to 22.0.4
- Updated dependencies [a0aebf5]
  - @plumeria/compiler@22.0.4

## 22.0.3

### Patch Changes

- c6588e0: Bump version to 22.0.3
- Updated dependencies [c6588e0]
  - @plumeria/compiler@22.0.3

## 22.0.2

### Patch Changes

- 0e2d23c: Bump version to 22.0.2
- Updated dependencies [0e2d23c]
  - @plumeria/compiler@22.0.2

## 22.0.1

### Patch Changes

- ba00e3a: perf: set plumeria-lint thread to 1
- Updated dependencies [ba00e3a]
  - @plumeria/compiler@22.0.1

## 22.0.0

### Major Changes

- eb43320: - Update: the default styling prop is `sx` instead of `classStyle`, in the compiler, the bundler plugins, the ESLint rules, `@plumeria/init` and the codemod transforms; run `npx @plumeria/codemod rename-prop classStyle sx` to move a codebase over, or keep the old name with `styleProp: 'classStyle'`
  - Update: replace `@plumeria/core/class-style` with `@plumeria/core/sx` to declare `sx` on React's `HTMLAttributes` and `SVGAttributes`
  - Update: remove bidirectional CSS Modules migration and its round-trip checks
  - Feat: add a codemod to migrate Plumeria imports and dependencies to TypedCSS
  - Fix: preserve marker declarations when merging pseudo selectors
  - Fix: use optional mapped keys for nested style namespaces
  - Update: exclude system colors from generated CSS color types

### Patch Changes

- Updated dependencies [eb43320]
  - @plumeria/compiler@22.0.0

## 21.2.7

### Patch Changes

- 83e304f: - Feat: opt-in `no-use-in-jsx` rule that disallows `css.use()` in `.jsx` and `.tsx` files, so the styling prop is the one way to apply styles there
  - Feat: init asks whether `.jsx` and `.tsx` files apply styles only through the styling prop, and turns on `no-use-in-jsx` unless told otherwise with `--allow-use`
- Updated dependencies [83e304f]
  - @plumeria/compiler@21.2.7

## 21.2.6

### Patch Changes

- d708d87: - Fix: resolve and compile component source from packages exposing the plumeria condition
  - Fix: full-reload when a prop-driven update reaches a module that cannot accept it
  - Fix: keep node_modules out of the lint guard
  - Feat: `sourcePackages()` in the compiler lists the packages exposing the plumeria condition, so the bundler plugins share the compiler's discovery instead of scanning dependencies themselves
- Updated dependencies [d708d87]
  - @plumeria/compiler@21.2.6

## 21.2.5

### Patch Changes

- 40fb1e0: Bump version to 21.2.5
- Updated dependencies [40fb1e0]
  - @plumeria/compiler@21.2.5

## 21.2.4

### Patch Changes

- 6c025b8: - Fix: a style passed to a default export, or to a component that `memo` or `forwardRef` wraps, is handed to that component and applied
  - Fix: the component a call makes is the argument that renders, wherever it sits, so `memo(Component, compare)` and a wrapper that takes options first pass a style on, and a component name the call takes, as in `memo(Inner, compare)`, stands for that component
  - Fix: a call with more than one argument that could be the component stops the build with an error when a style is passed to it, instead of guessing which one receives it
  - Fix: `no-style-prop-relay` reads the component a call wraps as the compiler does, so it no longer checks a comparator or an options value in place of the component
  - Fix: a value read through a call handed a definition, such as `pick(T).w`, is reported as unresolvable instead of being read as the definition
  - Fix: a namespace import reads its exports when the file already declares a name such as `t$blue`, and when it sits next to a default import, as in `import def, * as t from './tokens'`
  - Fix: the Vite plugin leaves a package that exports only Plumeria source, under a `plumeria` condition with no fallback, out of dependency pre-bundling
  - Refactor: namespace reads are resolved on the AST instead of by rewriting the source
- Updated dependencies [6c025b8]
  - @plumeria/compiler@21.2.4

## 21.2.3

### Patch Changes

- 1f5ad12: - Fix: a `css.createStatic` or `css.createTheme` key read by number, such as `blue[500]`, compiles like `blue['500']`, instead of dropping the declaration without an error in a style imported from another file or in `css.keyframes`, and instead of stopping the build in a template literal, a computed key or the module that defines it
  - Fix: a key read through a const, such as `blue[k]` after `const k = '500'`, compiles like the quoted key in a style imported from another file and in the module that defines it
  - Fix: the lint rules that read a static value, such as `validate-at-rules`, check `[bp[500]]` as they check `[bp['500']]`
- Updated dependencies [1f5ad12]
  - @plumeria/compiler@21.2.3

## 21.2.2

### Patch Changes

- 30cfad5: Bump version to 21.2.2
- Updated dependencies [30cfad5]
  - @plumeria/compiler@21.2.2

## 21.2.1

### Patch Changes

- 2089b8a: Bump version to 21.2.1
- Updated dependencies [2089b8a]
  - @plumeria/compiler@21.2.1

## 21.2.0

### Minor Changes

- fb82771: - Feat: a package can share its Plumeria definitions as source: when its `exports` point a `plumeria` condition at its TypeScript files, as in `"plumeria": "./src/index.ts"`, an app that lists it in its dependencies reads the definitions it exports, such as `css.createStatic` values, `css.create` styles and `css.keyframes` names, as it reads a local module, including subpath and pattern exports and packages linked from a pnpm store
  - Feat: `@plumeria/wind` provides the Tailwind CSS v4.3.3 design tokens, such as the color palettes, spacing, type scale, radius, shadows and animations, as `css.createStatic` values; each value is compiled into the styles that read it, so the package adds nothing to the bundle
  - Feat: a definition read by name through a namespace import, such as `tokens.blue[500]` after `import * as tokens from './tokens'`, compiles as it does through `import { blue }`; a string key, destructuring, a rest element or the namespace passed as a whole still stops the build and asks for a named import
  - Fix: an import whose names are all compiled away, such as a `css.createStatic` import read only inside `css.create`, is removed from the output, so the bundler no longer resolves or loads that module; an import still read at runtime, rendered as a component or re-exported is kept
  - Fix: reading a module's exports before the first project scan, as `resolveExport` and `resolveExportValue` can, no longer leaves that module out of the scan
  - Fix: `no-combinator` checks only the `css.createStatic` values that start with `:` or `[`, the ones that become a selector when used as a key, so a value with spaces, such as a shadow or a font stack, is no longer reported
  - Update: `no-unknown-css-properties` accepts `fit-tolerance`, `min-size` and `max-size`, from the latest MDN and webref data

### Patch Changes

- Updated dependencies [fb82771]
  - @plumeria/compiler@21.2.0

## 21.1.8

### Patch Changes

- de2791a: Bump version to 21.1.8
- Updated dependencies [de2791a]
  - @plumeria/compiler@21.1.8

## 21.1.7

### Patch Changes

- 0f80855: - Fix: `no-unused-keys` treats any non-literal bracket key, such as `styles[item.kind]`, as dynamic access instead of reporting every key as unused
  - Fix: `no-unused-keys` recognizes dynamic access that appears before the `css.create` call, such as inside a hoisted function
- Updated dependencies [0f80855]
  - @plumeria/compiler@21.1.7

## 21.1.6

### Patch Changes

- b94dcc8: - Fix: a dynamic style parameter inside a color, filter or scale function, such as `hsl()`, `brightness()` or `scaleX()`, no longer gets a `px` unit
- Updated dependencies [b94dcc8]
  - @plumeria/compiler@21.1.6

## 21.1.5

### Patch Changes

- 17a242d: - Fix: write `plumeria.d.ts` into `src/` when the project has one, so a tsconfig that includes only `src`, such as the Vite React template, reads the `classStyle` declaration
  - Fix: `expand-border-shorthands` writes the longhands in the order `sort-properties` expects, so a single `oxlint --fix` pass settles both rules
  - Fix: `sort-properties` keeps the trailing comma and moves each property's comments with it when it reorders an object
- Updated dependencies [17a242d]
  - @plumeria/compiler@21.1.5

## 21.1.4

### Patch Changes

- f26493b: Bump version to 21.1.4
- Updated dependencies [f26493b]
  - @plumeria/compiler@21.1.4

## 21.1.3

### Patch Changes

- 2bf6c80: - Update: Move repository links to the zss-labs organization
- Updated dependencies [2bf6c80]
  - @plumeria/compiler@21.1.3

## 21.1.2

### Patch Changes

- f8bd21e: - Fix: a received style can be composed onto a component the build never scans, such as a `@plumeria/headlessui` part, with `classStyle={[styles.base, classStyle]}` instead of failing the build
  - Fix: passing a received style to a component that declares the style prop fails the build at that attribute, even when the same style is also applied to an element, instead of the style being silently dropped
  - Fix: `no-style-prop-relay` reports a received style passed to a component that declares the style prop, the same case the build stops at, including a component imported from another file
  - Fix: `no-order-dependent-overlap` no longer reports selectors that cannot match at the same time: the same attribute with different values, `:not([attr])` with `[attr=...]`, `:user-valid` with `:user-invalid`, `:playing` with `:paused`, `:dir(ltr)` with `:dir(rtl)`, and odd with even `:nth-*()`
  - Fix: `no-style-prop-relay` reports a file the editor opens under a path that differs from the real one, such as a different letter case on macOS
  - Update: Next.js in `@plumeria/next-plugin` devDependencies to 16.4.2
- Updated dependencies [f8bd21e]
  - @plumeria/compiler@21.1.2

## 21.1.1

### Patch Changes

- bc7f0f9: Bump version to 21.1.1
- Updated dependencies [bc7f0f9]
  - @plumeria/compiler@21.1.1

## 21.1.0

### Minor Changes

- 8dba130: - Update: `sort-properties` reads a computed key from `css.createStatic`, such as `[media.desktop]`, as the at-rule it holds and sorts it with the other at-rules, after the pseudo-classes, so it no longer conflicts with `no-order-dependent-overlap`; `plumeria-lint --fix` moves the keys already written

### Patch Changes

- Updated dependencies [8dba130]
  - @plumeria/compiler@21.1.0

## 21.0.0

### Major Changes

- f462d48: - Update: `css.viewTransition` is renamed to `css.viewTransitionClass`, and its rules select the returned class, as in `::view-transition-old(*.vt-…)`, so it can be given to the `default`, `enter`, `exit`, `update` and `share` props of React's `<ViewTransition>` or set with `viewTransitionClass` in `css.create`
  - Feat: a `css.viewTransitionClass` is emitted when it is used in one of those `<ViewTransition>` props, including both sides of a condition and the values of a type map, as well as when it is used in `css.create`
  - Update: a name from `css.keyframes`, `css.viewTransitionClass`, `css.positionTry` or `css.varType` is written where it is read, and its declaration is dropped as with `css.createTheme`, so no definition is left in the bundle
  - Feat: reading a Plumeria definition through a namespace import, by member, string key, destructuring, a rest element or the namespace as a whole, is a compile error that asks for a named import
  - Feat: the `rename-api` codemod renames an API across a codebase, as in `npx @plumeria/codemod rename-api viewTransition viewTransitionClass`
  - Update: the ESLint rules that read `css.viewTransition` read `css.viewTransitionClass`

### Patch Changes

- Updated dependencies [f462d48]
  - @plumeria/compiler@21.0.0

## 20.0.0

### Major Changes

- 1bf429a: - Feat: `css.positionTry` defines an `@position-try` rule and returns its dashed name, and emits the rule only when the name is used in a value
  - Feat: `@starting-style` is accepted as a key in `css.create`, so an element can transition in from its starting values
  - Update: `@layer` and `@scope` are no longer accepted as keys in `css.create` or as a `createTheme` selector, because a layered or scoped style is not decided by composition order; `validate-at-rules` reports them
  - Feat: `no-unknown-css-properties` reports properties that `@position-try` does not accept inside `css.positionTry`
  - Feat: the rules that read styles in `css.keyframes` and `css.viewTransition` also read `css.positionTry`, and `no-mutable-binding`, `no-destructure` and `no-inner-call` cover it
  - Update: `sort-properties` places the anchor positioning properties right after `position`
  - Fix: the export codemod writes a lone `classStyle` condition that can be false, such as `open && styles.x`, as `(open && styles.x) || undefined`, since `className` does not take `false`, and the adopt codemod reads it back into `classStyle`

### Patch Changes

- Updated dependencies [1bf429a]
  - @plumeria/compiler@20.0.0

## 19.15.0

### Minor Changes

- 2a4673f: - Feat: `css.varType` defines a typed custom property and returns its name, and emits its `@property` only when the name is used in a key or value
  - Feat: `css.varType` reports an `@property` the browser cannot parse, such as a quote in `syntax` or an `initialValue` of another type, at its definition instead of breaking the whole stylesheet
  - Feat: `validate-values` checks a `css.varType` `initialValue` against its `syntax`, and reports font-relative units, container units and `var()`, which the browser drops
  - Feat: `no-mutable-binding`, `no-destructure` and `no-inner-call` cover `css.varType`

### Patch Changes

- Updated dependencies [2a4673f]
  - @plumeria/compiler@19.15.0

## 19.14.4

### Patch Changes

- 1e59337: Bump version to 19.14.4
- Updated dependencies [1e59337]
  - @plumeria/compiler@19.14.4

## 19.14.3

### Patch Changes

- e3f505f: Bump version to 19.14.3
- Updated dependencies [6e9ed5d]
  - @plumeria/compiler@19.14.3

## 19.14.2

### Patch Changes

- df92992: Bump version to 19.14.2
- Updated dependencies [57dfbc9]
  - @plumeria/compiler@19.14.2

## 19.14.1

### Patch Changes

- 28cb676: Bump version to 19.14.1
- Updated dependencies [8c70c05]
  - @plumeria/compiler@19.14.1

## 19.14.0

### Minor Changes

- 4ef2f4d: - Feat: `no-order-dependent-overlap` reports two media or container queries that cross without either containing the other, such as `600px` to `900px` against `700px` to `1000px`, when both set the same property
  - Feat: `no-order-dependent-overlap` resolves keys from `createStatic`, including breakpoints imported from another module
  - Feat: `no-mutable-binding` reports a `let` or `var` binding used in `css.create`, `createStatic`, `createTheme`, `keyframes` or `viewTransition`, since the build reads only the value it starts with
  - Update: README.md
  - Fix: Place attribute selectors before pseudo-classes in compound keys recommended by `no-order-dependent-overlap` so they pass `validate-pseudos`.

### Patch Changes

- Updated dependencies [4ef2f4d]
  - @plumeria/compiler@19.14.0

## 19.13.0

### Minor Changes

- ba9260a: Bump version to 19.13.0

### Patch Changes

- Updated dependencies [ba9260a]
  - @plumeria/compiler@19.13.0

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
- Updated dependencies [8b7fc9e]
  - @plumeria/compiler@19.12.1

## 19.12.0

### Minor Changes

- e784644: - `no-unknown-css-properties` checks names against MDN data instead of `known-css-properties`, and reports names MDN does not document, such as the speech properties
  - The CSS types are generated from MDN data, so newer properties such as `cornerShape` complete and keywords follow each property's syntax
  - The CSS types keep the obsolete properties browsers still apply, such as `gridGap` and `fontStretch`, and drop names no browser runs, such as `voiceFamily`
  - `MsOverflowStyle` in the CSS types is now `msOverflowStyle`
  - A number for `lineClamp`, `WebkitLineClamp`, `readingOrder` and the other unitless properties is written without `px`
  - `plumeria-lint` keeps a compile cache, so it starts faster from the second run

### Patch Changes

- Updated dependencies [e784644]
  - @plumeria/compiler@19.12.0

## 19.11.0

### Minor Changes

- 21c541a: - Rename the CLI from `plumerialint` to `plumeria-lint`; `plumerialint` prints that it has been renamed and exits with code 1
  - `@plumeria/init` writes `plumeria-lint` into the build script and renames an existing `plumerialint`
  - The build lint keeps a compile cache in `node_modules/.cache/plumeria-lint`, so oxlint and the rules load faster from the second build

### Patch Changes

- Updated dependencies [21c541a]
  - @plumeria/compiler@19.11.0

## 19.10.4

### Patch Changes

- 2079db2: - `no-unknown-css-properties` adds the shipped properties missing from known-css-properties to its known list, such as `cornerShape`, `interestDelay`, `viewTransitionScope` and `textDecorationInset`
- Updated dependencies [2079db2]
  - @plumeria/compiler@19.10.4

## 19.10.3

### Patch Changes

- 0a9c2d8: - The build lint and `plumerialint` run oxlint at the lowest CPU priority, so the build keeps the CPU when both compete for it
  - The build lint and `plumerialint` run oxlint on 2 threads, and `plumerialint` keeps a `--threads` you pass
- Updated dependencies [0a9c2d8]
  - @plumeria/compiler@19.10.3

## 19.10.2

### Patch Changes

- 50858a7: - The build lint reads the styling prop from `styleProp`, so `no-mixed-styling-props`, `no-inline-object`, `no-style-prop-relay`, `no-unresolved-composition` and `custom-props-require-import` check the prop the compiler transforms instead of `classStyle`
  - `plumerialint` takes the styling prop with `--style-prop`, or reads `settings.plumeria.styleProp` from the ESLint config when ESLint is installed
  - `@plumeria/init` writes `--style-prop` into the build script it guards with `plumerialint` when the styling prop is renamed
  - `@plumeria/init` writes a renamed styling prop into the ESLint config as `settings.plumeria.styleProp`, so the editor checks the same prop the compiler transforms
  - `@plumeria/eslint-plugin/guard` exports `lintOverrides` in place of `spellingRules`
- Updated dependencies [50858a7]
  - @plumeria/compiler@19.10.2

## 19.10.1

### Patch Changes

- 107a11a: - `@plumeria/next-plugin` starts the build lint only when the running bin is `next`, not when any path holds a `next` directory
  - `@plumeria/eslint-plugin/guard` no longer exports `GUARD_ENV` and `SpellingOptions`
- Updated dependencies [107a11a]
  - @plumeria/compiler@19.10.1

## 19.10.0

### Minor Changes

- db560c7: - `@plumeria/next-plugin` and `@plumeria/unplugin` run `@plumeria/eslint-plugin` through oxlint alongside a production build and stop it on any error or warning, so no build script is needed
  - `@plumeria/unplugin` lints on Vite, webpack, Rspack, Rollup, Rolldown and Farm
  - `withoutLogicalProperties` and `withoutPhysicalProperties` turn on the matching lint rule in that lint
  - Add the `lint` option to `@plumeria/next-plugin` and `@plumeria/unplugin` to build without the lint
  - `expand-border-shorthands` joins the recommended rules as a warning
  - `plumerialint` runs the oxlint that `@plumeria/eslint-plugin` depends on, so oxlint needs no separate install
  - The lint runs the Plumeria rules only, not oxlint's own default rules, and passes when there is no file to lint
  - `@plumeria/eslint-plugin` depends on oxlint 1.87.0
  - `@plumeria/init` prefixes the build script with `plumerialint --` only on esbuild and Bun, and no longer installs oxlint or asks about border shorthands

### Patch Changes

- Updated dependencies [db560c7]
  - @plumeria/compiler@19.10.0

## 19.9.1

### Patch Changes

- f51e812: - `no-unknown-css-properties` adds a hint to an unknown key that holds an object in `css.create`: nested selectors start with `:`, `[` or `@`
- Updated dependencies [f51e812]
  - @plumeria/compiler@19.9.1

## 19.9.0

### Minor Changes

- 353ffb0: Bump version to 19.9.0

### Patch Changes

- Updated dependencies [353ffb0]
  - @plumeria/compiler@19.9.0

## 19.8.2

### Patch Changes

- def91c1: - Remove the `funding` field from package.json
  - Move the test-only devDependencies of `@plumeria/compiler` to the workspace root
  - Update the `next` devDependency of `@plumeria/next-plugin` to 16.3.8
- Updated dependencies [def91c1]
  - @plumeria/compiler@19.8.2

## 19.8.1

### Patch Changes

- 2dbd3fc: - Read selector names as CSS identifiers when computing specificity, so `of` in `:nth-child()` is read when `.`, `#` or `:` follows it directly (`2 of.a`) and when escaped (`o\66`)
  - Count escaped pseudo-class names such as `:\69s()` and `:nth-chil\64()`
  - Count type selectors that start with a non-ASCII character
- Updated dependencies [2dbd3fc]
  - @plumeria/compiler@19.8.1

## 19.8.0

### Minor Changes

- 2cdf7b8: - Compute specificity in one pass, and stop counting comments in selector keys
  - Read `OF` in `:nth-child()` in any case
  - Allow `:not()` inside `:not()`, and stop the build on a key nested deeper than 16 levels or holding a stray quote
  - `no-invalid-selector` reports a key nested deeper than 16 levels or holding a stray quote

### Patch Changes

- Updated dependencies [2cdf7b8]
  - @plumeria/compiler@19.8.0

## 19.7.0

### Minor Changes

- 6f4fa61: - Reject a functional pseudo-class nested inside one of the same name at any depth, such as `:where(:where(.a), .b)`, and stop the build with a message naming the function and the key
  - `no-invalid-selector` reports same-name nesting and flattens it with a fix when the nested call is a whole argument; `:not()` and other shapes are reported without a fix
  - Find a style prop attribute that follows a JSX closing tag on the same line after `${`, a spread, or a division
  - Count a CSS hex escape such as `\31 ` as part of the name when ordering rules by specificity, instead of as an extra element

### Patch Changes

- Updated dependencies [6f4fa61]
  - @plumeria/compiler@19.7.0

## 19.6.2

### Patch Changes

- 82de66e: - Ask "Which spelling should lint enforce?" and rename the `both` answer to `none`
  - Remove the `--both` flag
  - Add `no-style-prop-relay`, enabled as an error in `recommended` and plumerialint, which reports a style prop that a component only passes on
  - Report function keys passed to `css.use()` in `no-unresolved-composition`
- Updated dependencies [82de66e]
  - @plumeria/compiler@19.6.2

## 19.6.1

### Patch Changes

- aed69d7: - Shorten the `no-unresolved-composition` section of the README and place it in alphabetical order
- Updated dependencies [aed69d7]
  - @plumeria/compiler@19.6.1

## 19.6.0

### Minor Changes

- 32a9dba: - Add `no-unresolved-composition`, enabled as a warning in `recommended` and plumerialint, which reports `css.use()` results that are joined with `+`, a template literal or `.join()`, or passed to a function such as `clsx` or `css.use()` itself, including through local variables, `+=` assignments and object properties
  - Report separate `css.use()` results with a message to merge them into one call, results passed to a function with a message to pass the styles directly, and external class names with a message that lists them and asks to rewrite them with `css.create()`

### Patch Changes

- Updated dependencies [32a9dba]
  - @plumeria/compiler@19.6.0

## 19.5.2

### Patch Changes

- 674b065: - Scan a project whose imports go through a module that re-exports many names without slowing down as the project grows. Every import resolved through such a module copied its whole export list, so editing that module, a cold scan and the scan behind each transform cost more than linear time: in a project of 4,000 files around one barrel, a rescan after editing the barrel took about 300 ms and now takes about 55 ms, and a cold scan went from about 390 ms to about 110 ms. The scan now reads only the name it resolves
  - Read the files a scan has to parse again in parallel once there are 512 or more of them, as the scan already does for their timestamps
- Updated dependencies [674b065]
  - @plumeria/compiler@19.5.2

## 19.5.1

### Patch Changes

- 037b7d9: - Compile a project that sits inside another Git repository whose `.gitignore` ignores it. The file walk behind `compileCSS` and the project scan applied every `.gitignore` from the repository root down, so a parent `.gitignore` such as `*` in a home directory hid every source file: development styles appeared, but the production stylesheet came out empty. When a parent `.gitignore` ignores the project directory itself, the walk now leaves out every `.gitignore` above the project and still honors the ones inside it. A repository `.gitignore` keeps applying to an app inside a monorepo. `@plumeria/utils` 19.4 and earlier behaved the same way
  - `@plumeria/turbopack-loader` and `@plumeria/unplugin` run the optimizer only where its result is used, and call the synchronous compiler functions without `await`. The output does not change
- Updated dependencies [037b7d9]
  - @plumeria/compiler@19.5.1

## 19.5.0

### Minor Changes

- 0f3ea0f: - `@plumeria/compiler` is now written in Rust with napi-rs. One native module scans the project, transforms each file, compiles the production sheet and minifies it with lightningcss, and replaces the TypeScript compiler built on `@swc/core`, `@rust-gear/glob`, `zss-engine`, `postcss` and `lightningcss`. Prebuilt binaries ship for macOS, Linux (glibc, musl and armv7), Windows, Android, FreeBSD and `wasm32-wasi`, and the package requires Node.js 20 or later
  - `@plumeria/turbopack-loader`, `@plumeria/unplugin` and `@plumeria/eslint-plugin` scan, transform and resolve through `@plumeria/compiler` instead of `@plumeria/utils`
  - `@plumeria/compiler` also exports `transformSource`, `scanAll`, `optimizer`, `needsCompile`, `resolvePropertyPolicy`, `resolveImportPath`, `resolveExport`, `resolveExportValue`, `getStyleRecords`, `themeHashOf`, `createTheme` and `DEFAULT_STYLE_PROP`
  - `@plumeria/utils` keeps the TypeScript implementation and adds `compileCSS`, the previous `@plumeria/compiler` entry point

### Patch Changes

- Updated dependencies [0f3ea0f]
  - @plumeria/compiler@19.5.0

## 19.4.0

### Minor Changes

- f97cb91: - `no-invalid-selector`, `validate-pseudos` and `validate-at-rules` resolve a computed key by following it back to where it is declared instead of asking the TypeScript type checker, so they check the same keys under ESLint and `plumerialint` and no longer need `projectService`. A key resolves when it is a `const` string, a member of a `const` object or a `css.createStatic` object, or an import of one of these; `as const`, `satisfies` and type annotations make no difference
  - `validate-pseudos` and `validate-at-rules` report as warnings, like `validate-values`. `plumerialint` still stops the build on them
  - `@typescript-eslint/utils` is no longer a dependency of `@plumeria/eslint-plugin`
  - `@plumeria/utils` adds `resolveExportValue`, which reads the value an export holds, following re-exports, imports and `createStatic` objects

### Patch Changes

- Updated dependencies [f97cb91]
  - @plumeria/utils@19.4.0

## 19.3.0

### Minor Changes

- aa5fc25: - Compile a file that writes the styling prop without importing `@plumeria/core`. The scan, the Turbopack and unplugin transforms, and the file condition `withPlumeria` hands to Turbopack used to skip every file that did not mention `@plumeria/core`, so a component handed `classStyle={styles.a}` from such a file received an empty class. They now also compile a file that writes the styling prop as a JSX attribute, and a lightweight reader keeps a mention in a comment, a string or JSX text from pulling a file in
  - `props-require-import` is renamed to `custom-props-require-import` and no longer reports the styling prop. It now reports a file without the `@plumeria/core` import that passes a `css.create` style to a component through any other prop, following the import to the file that defines the style, and its fix adds the import

### Patch Changes

- Updated dependencies [aa5fc25]
  - @plumeria/utils@19.3.0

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

- cf51115: - Index a JSX attribute by its owning element. Resolving the component behind an attribute walked every opening element in the file and re-filtered its attribute list, twice per attribute; the opening-element pass now records each attribute directly
  - Index a component's prop entries by call site. Every style expression filtered the project-wide entry list for the component and prop; the entries belonging to the current file are now bucketed by position once per list
  - Order the replacements once before resolving deferred sources. Each deferred expression copied and re-sorted the whole replacement list, and the final splice sorted it again
  - Overlay the file-local aliases on the scanned tables. Transforming one file copied every keyframes, view transition, create, theme, and static-create entry in the project before adding its own aliases; the aliases now sit on top of the scanned table instead

## 19.2.10

### Patch Changes

- 5f9a3b6: - Read a misordered property's reported position from the index `sort-properties` already builds. The rule mapped every property to its sorted position to decide what was out of order, then scanned the sorted list again once per report
  - Collect a file's extracted stylesheets in a set. Every sheet was matched against the growing array, and the on-demand pass rebuilt its own lookup from that array on each call; both now write through one insertion-ordered set, and `extractOndemandStyles` takes the collector rather than the array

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

- 5c7c7f3: - Accept a length for `outlineWidth` in `validate-values`. The property was grouped with the border widths for its keywords but left out of the length group, so `thin`, `medium` and `thick` passed while `2px`, `calc()` and every other length was reported as invalid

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

- 829a573: Bump version to 19.1.4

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

- 63dbf49: - Fix: align style transformation, scope checks, preserved JSX references, and compilation errors with the Turbopack loader.
  - Refactor: remove the legacy css.variants tables, which the bracket notation on css.create replaces.
  - Fix: stop applying legacy css.variants checks in no-inline-object, no-combinator, no-inner-call, and no-destructure while preserving current API diagnostics.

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

- 51978e5: - Add `withoutLogicalProperties` and `withoutPhysicalProperties` to the compiler, unplugin and turbopack-loader options. Either one rejects one spelling of a property that carries both a logical and a physical name, so the pair specificity cannot rank never reaches the stylesheet. Both take `{ sizes: true }` to extend the check from the edges to the twelve axis pairs, enabling both is a configuration error, and neither rewrites anything.
  - Fix: `no-unknown-css-properties` reported the `ms`-prefixed properties such as `msOverflowStyle` as unknown. It now shares the case conversion the compiler uses, and reports the obsolete `Khtml`- and `O`-prefixed forms instead.

## 18.3.18

### Patch Changes

- bdf8a49: Bump version to 18.3.18

## 18.3.17

### Patch Changes

- d70dd1e: Bump version to 18.3.17

## 18.3.16

### Patch Changes

- 63c9330: - Fix: a custom property written in camelCase, such as `--fooBar`, was emitted kebab-cased as `--foo-bar` while `var(--fooBar)` in a value was left as written, so the variable never resolved. Custom property names now keep their case.
  - Fix: an at-rule nested inside another at-rule dropped the outer condition, so `@media` wrapping `@supports` compiled to the `@supports` block alone. Both conditions are now kept, and `@supports`, `@layer` and `@scope` are accepted alongside a nested query in the types.
  - Fix: a hex code inside `url()` or a quoted value was replaced with its color name, so `url(#fff)` became `url(white)` and `content: '#fff'` became `content: 'white'`. Those values are now left as written.
  - Update: `navy`, `springgreen`, `powderblue` and `lavenderblush` are normalized like the other named colors.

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

- 69cd071: Bump version to 18.3.9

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

- 79812c2: - Fix: `sort-properties` places `animationFillMode`, `animationComposition`, `animationTimeline`, `animationRange`, `animationRangeStart`, `animationRangeEnd`, `borderBlockColor`, `borderBlockStyle`, `borderBlockWidth`, `borderInlineColor`, `borderInlineStyle`, `borderInlineWidth`, and `whiteSpaceCollapse` in the group they belong to. The order table did not carry them, so `--fix` sorted each one past every property it knows.
  - Fix: `validate-values` accepts `anchor()` only in the inset properties and `anchor-size()` only in the accepted `@position-try` properties. Both were accepted wherever a length is, and both are invalid outside those properties.
  - Fix: `validate-values` compares keywords, global values, and units without regard to case, so `display: 'BLOCK'` and `width: '10PX'` no longer report. CSS keywords are ASCII case-insensitive.
  - Feat: `validate-values` checks the value of `animationRange`, `animationRangeStart`, and `animationRangeEnd` against the named timeline ranges, and reports a numeric `animationTimeline`. None of the four were checked at all.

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

- bffb1cd: - Fix: allow any number as a `linear()` easing stop in `validate-values`, so generated spring and bounce curves that overshoot past 1 or dip below 0 are no longer reported. Leading-dot numbers such as `.5` are now reported in `linear()` and `cubic-bezier()`, as they already were everywhere else.

## 18.2.30

### Patch Changes

- f4ba436: - Fix: accept CSS variables in individual `cubic-bezier()` and `linear()` arguments, and stop `text-decoration-line` from accepting arbitrary tokens in `validate-values`.

## 18.2.29

### Patch Changes

- e87798c: - Fix: support nested CSS variables while rejecting malformed variables and invalid function values in `validate-values`.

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

- 172eeaa: - Update: README.md separates the rules enabled by the recommended config from optional property-policy and border-expansion rules.

## 18.2.15

### Patch Changes

- 050be48: - Feat: `no-order-dependent-overlap` also reports two states written in one style that can match at the same time and set the same property, including two states on one pseudo-element such as `:hover::before` and `:focus::before`. Mutually exclusive states, differing pseudo-elements and pairs already ranked by specificity are left alone. Report only, no suggestion.

## 18.2.14

### Patch Changes

- 6ee1a20: - Fix: ESLint rules now check properties inside function style keys, including unused keys, validation, sorting, formatting, and shorthand expansion.

## 18.2.13

### Patch Changes

- d2f5a82: Bump version to 18.2.13
- 13d5fd7: Bump version to 18.2.13

## 18.2.12

### Patch Changes

- 7c32413: - Fix: `expand-border-shorthands` expands a `var()` or a template-literal expression that stands as one token, assigning it to the component the other tokens leave open; such a value was reported as unsplittable.
  - Fix: the expansion writes `currentColor` for an omitted color instead of `currentcolor`, which `validate-values` rejected, and `validate-values` now lists `currentColor` as a `borderColor` keyword.

## 18.2.11

### Patch Changes

- 79cf605: - Fix: `no-order-dependent-overlap` also reports two conditions in one style where one provably matches a subset of the other and the narrower one is written first. Only a single numeric `min-` or `max-` range on one axis is compared; the swap is offered as a suggestion.
- 65e086a: - Fix: `@plumeria/utils` places a conditional at-rule after every condition that contains it while optimizing, so the narrower condition wins everywhere both apply.
  - Fix: `zss-engine@2.5.0` reads a condition as the interval it matches, so implication is recognized across `min-`/`max-` prefixes, comparison and two-sided forms, and `and` chains, on `width`, `height`, `inline-size` and `block-size`, for `@container` alongside `@media`.

  Note: two conditions that overlap without either containing the other, such as `600px`–`900px` against `700px`–`1000px`, are still decided by source order.

## 18.2.10

### Patch Changes

- 05ec58a: - Feat: `@plumeria/eslint-plugin` adds `expand-border-shorthands`, a fixable rule that expands the eleven border bundles (`border`, `borderTop`, `borderBlock`, …) into their width, style and color declarations, writing each component's initial value where one was omitted. A value that cannot be split, such as `var(--edge)` or `inherit`, is reported without a fix. Not part of `recommended`.

## 18.2.9

### Patch Changes

- cacc782: - Fix: `@plumeria/compiler` sorts the file list it globs, so the stylesheet is emitted in the same order on every machine. The scan pass is sorted as well.
  - Feat: `@plumeria/eslint-plugin` adds `no-physical-properties` and `no-logical-properties`, which keep a project on one spelling of the properties that carry both a logical and a physical name. `{ sizes }`, `false` by default, extends them to `width`, `height`, their `min`/`max` forms, `overflow-x` and `overflow-y`. Neither is part of `recommended`.

## 18.2.8

### Patch Changes

- 3f0f14b: - Feat: `@plumeria/eslint-plugin` adds `no-order-dependent-overlap`, which reports two properties written in one style that overlap while neither one outranks the other: one property under its logical and its physical name, or two shorthands that cross, such as `borderTop` beside `borderBlockWidth`. Suggestions only, no autofix. `warn` in `recommended`.
  - Fix: `zss-engine@2.4.3` registers `corner-shape` and the eight corner longhands it sets, which carried no depth at all, and exports the shorthand graph the rule ranks pairs from.

  Note: the corner longhands now receive one `:not(#\#)` where they received none. Class names are unaffected.

## 18.2.7

### Patch Changes

- ddc0c29: Bump version to 18.2.7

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

- f233fe1: Bump version to 18.1.7

## 18.1.6

### Patch Changes

- 5d03b90: Bump version to 18.1.6

## 18.1.5

### Patch Changes

- 9f7072b: Bump version to 18.1.5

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

- d04bc8a: Bump version to 16.3.0 (core fixed)

## 16.2.12

### Patch Changes

- 8eb82a7: Bump version to 16.2.12 (fix throw an unknown function)

## 16.2.11

### Patch Changes

- 2f08d34: Fix: enable validate-pseudos rule for the plumerialint command

## 16.2.10

### Patch Changes

- 8a93dce: Bump version to 16.2.10 (improve dev mode Incremental generation)

## 16.2.9

### Patch Changes

- e71ab6f: Bump version to 16.2.9 (Update core README.md)

## 16.2.8

### Patch Changes

- 0906bc9: Bump version to 16.2.8 (@rust-gear/glob to 1.1.0)

## 16.2.7

### Patch Changes

- 542859d: Bump version to 16.2.7

## 16.2.6

### Patch Changes

- 0b56e62: Bump version to 16.2.6

## 16.2.5

### Patch Changes

- 5a9f52e: Fix: style-name-requires-imports rule add fix

## 16.2.4

### Patch Changes

- 6172179: Bump version to 16.2.4

## 16.2.3

### Patch Changes

- 9a85e20: Fix: remove warning in plumerialint

## 16.2.2

### Patch Changes

- 8c10355: Bump version to 16.2.2

## 16.2.1

### Patch Changes

- c7a3a47: Feat parallel run oxlint for CLI

## 16.2.0

### Minor Changes

- 1e54d3b: Add validate-pseudos eslint rule

## 16.1.1

### Patch Changes

- 7d73f9c: Bump version to 16.1.1 (inspector OIDC)

## 16.1.0

### Minor Changes

- 901ebf0: Bump version to 16.1.0 (add inspector)

## 16.0.0

### Major Changes

- 08c5be7: Bump version to 16.0.0

## 15.1.3

### Patch Changes

- f175e10: Support computed key in no-unknown-css-properties.ts

## 15.1.2

### Patch Changes

- 0e54f0e: Update dependencies

## 15.1.1

### Patch Changes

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

- 717cf1c: Bump version to 14.1.0

## 14.0.0

### Major Changes

- 9103875: Bump version to 14.0.0

## 13.2.3

### Patch Changes

- f8bd7a0: Bump version to 13.2.3

## 13.2.2

### Patch Changes

- 7e40f03: Update dependencies in v13.2.2

## 13.2.1

### Patch Changes

- f34661f: Bump version to 13.2.1

## 13.2.0

### Minor Changes

- 51c0d47: Bump version to 13.2.0

## 13.1.5

### Patch Changes

- 4401cb4: Fix types and add inline-object for variants to the rules in no-inline-object.ts

## 13.1.4

### Patch Changes

- a1caf4a: Bump version to 13.1.4

## 13.1.3

### Patch Changes

- 3f7305f: Update dependencies

## 13.1.2

### Patch Changes

- da6941d: Bump version to 13.1.2

## 13.1.1

### Patch Changes

- 2f463a7: Bump version to 13.1.1

## 13.1.0

### Minor Changes

- 77d7a5e: Bump version to 13.1.0

## 13.0.2

### Patch Changes

- 37f0541: Bump version to 13.0.2

## 13.0.1

### Patch Changes

- 3afcccd: Bump version to 13.0.1

## 13.0.0

### Major Changes

- 08751c3: Bump version to 13.0.0

## 12.0.8

### Patch Changes

- 51606d5: Bump version to 12.0.8

## 12.0.7

### Patch Changes

- b34c654: Update dependencies

## 12.0.6

### Patch Changes

- d435d9d: Bump version to 12.0.6

## 12.0.5

### Patch Changes

- 4187423: Bump version to 12.0.5

## 12.0.4

### Patch Changes

- 4623785: Bump version to 12.0.4

## 12.0.3

### Patch Changes

- 8eef799: Improve validData.ts

## 12.0.2

### Patch Changes

- 9a3cd2f: Bump version to 12.0.2

## 12.0.1

### Patch Changes

- c8c9f74: Bump version to 12.0.1

## 12.0.0

### Major Changes

- 3aba19c: Support for ESLint 8 has ended

## 11.2.1

### Patch Changes

- 0e9ecfd: Reconfigured as no-invalid-selector

## 11.2.0

### Minor Changes

- 99f5e6f: Bump version to 11.2.0

## 11.1.3

### Patch Changes

- a486adb: Bump version to 11.1.3

## 11.1.2

### Patch Changes

- dfcda01: Bump version to 11.1.2

## 11.1.1

### Patch Changes

- 9999562: Update README.md

## 11.1.0

### Minor Changes

- f58f70a: Add no-invalid-selector-nesting and no-mixed-styling-props

## 11.0.2

### Patch Changes

- 6f8c7da: Bump version to 11.0.2

## 11.0.1

### Patch Changes

- 8426076: Bump version to 11.0.1

## 11.0.0

### Major Changes

- 132dca2: Add unplugin

## 10.5.3

### Patch Changes

- 3284759: Bump version to 10.5.3

## 10.5.2

### Patch Changes

- 4e3de0d: Implementation cache in sort-properties.ts

## 10.5.1

### Patch Changes

- 55676de: Perf unknown-css-properties and validate-values

## 10.5.0

### Minor Changes

- 0b0c8a2: Add no-inline-object-rule and format-properties sort-properties validate-values ​​to limit the scope to plumeria

## 10.4.3

### Patch Changes

- 81ce26f: Improve to exclude objects from the value in validate-values.ts

## 10.4.2

### Patch Changes

- 8504232: Bump version to 10.4.2

## 10.4.1

### Patch Changes

- 4a005a8: Bump version to 10.4.1

## 10.4.0

### Minor Changes

- a8b1341: Add 15 css properties in validate-values.ts

## 10.3.3

### Patch Changes

- afaabb2: Bump version to 10.3.3

## 10.3.2

### Patch Changes

- fc6207f: Bump version to 10.3.2

## 10.3.1

### Patch Changes

- b29e9ce: Bump version to 10.3.1

## 10.3.0

### Minor Changes

- d32898a: Bump version to 10.3.0

## 10.2.3

### Patch Changes

- 897f3db: Bump version to 10.2.3

## 10.2.2

### Patch Changes

- c70029e: Bump version to 10.2.2

## 10.2.1

### Patch Changes

- 298f7c3: Add keyframes and viewTransition in no-unknown-css-properties rule

## 10.2.0

### Minor Changes

- 15a14a3: Add rule no-unknown-css-properties

## 10.1.3

### Patch Changes

- 8575eb7: Bump version to 10.1.3

## 10.1.2

### Patch Changes

- 714e373: Fix borderImage in validate-values.ts

## 10.1.1

### Patch Changes

- bbea0c5: Bump version to 10.1.1

## 10.1.0

### Minor Changes

- 779a5e5: Bump version to 10.1.0

## 10.0.8

### Patch Changes

- 935daf3: Bump version to 10.0.8

## 10.0.7

### Patch Changes

- 704bb2f: Bump version to 10.0.7

## 10.0.6

### Patch Changes

- 4184dc6: Bump version to 10.0.6

## 10.0.5

### Patch Changes

- daa3cb7: feat: bump version 10.0.5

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

- 672f7ec: chore: fix To use styleName you need to import core

## 10.0.0

### Major Changes

- e061d02: feat: add rule style-name-requires-import

## 9.1.2

### Patch Changes

- ca447f0: Update dependencies (zss-engine, @rust-gear/glob)

## 9.1.1

### Patch Changes

- 078f8ed: chore: bump version to 9.1.1

## 9.1.0

### Minor Changes

- 8ae0f82: chore: bump version to 9.1.0

## 9.0.4

### Patch Changes

- 97f8d00: chore: bump version to 9.0.4

## 9.0.3

### Patch Changes

- 5d754b3: chore: bump version to 9.0.3

## 9.0.2

### Patch Changes

- f0a390e: fix: no delete comments case format-properties.ts

## 9.0.1

### Patch Changes

- 91d80e1: chore: bump version to 9.0.1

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

## 0.1.0

## 8.0.0

### Major Changes

- 82b9bbc: fix: fontSizeAdjust support from-font value

## 7.6.1

### Patch Changes

- 48d0e8d: chore: plumerialint add format-properties rule

## 7.6.0

### Minor Changes

- 614dd91: feat: add format-properties rule

## 7.5.5

### Patch Changes

- a3e7271: chore: bump version to 7.5.5

## 7.5.4

### Patch Changes

- 9128428: chore: sort-properties changed from warning about the impact range to warning about only that property

## 7.5.3

### Patch Changes

- 788106f: chore: bump version to 7.5.3

## 7.5.2

### Patch Changes

- f38f719: chore: bump version to 7.5.2

## 7.5.1

### Patch Changes

- 11faa19: chore: bump version to 7.5.1

## 7.5.0

### Minor Changes

- 25003f3: chore: bump version to 7.5.0

## 7.4.2

### Patch Changes

- 749fe8e: chore: bump version to 7.4.2

## 7.4.1

### Patch Changes

- 743e7ca: chore: bump version to 7.4.1

## 7.4.0

### Minor Changes

- 923c2aa: chore: bump version to 7.4.0

## 7.3.8

### Patch Changes

- e3933e1: chore: bump version to 7.3.8

## 7.3.7

### Patch Changes

- 3e2a4ab: chore: bump verion to 7.3.7

## 7.3.6

### Patch Changes

- 5472ffd: chore: bump version to 7.3.6

## 7.3.5

### Patch Changes

- b89a56b: chore: bump version to 7.3.5

## 7.3.4

### Patch Changes

- 0536734: chore: bump version to 7.3.4

## 7.3.3

### Patch Changes

- 73f4cba: chore: bump version to 7.3.3

## 7.3.2

### Patch Changes

- 23f8a93: chore: bump version to 7.3.2

## 7.3.1

### Patch Changes

- 8dbc46b: chore: bump version to 7.3.1

## 7.3.0

### Minor Changes

- cda0816: chore: bump version to 7.3.0

## 7.2.4

### Patch Changes

- b5faa6e: chore: bump verion to 7.2.4

## 7.2.3

### Patch Changes

- dfd2dac: chore: bump version 7.2.3

## 7.2.2

### Patch Changes

- 868d5ab: chore: bump version 7.2.2

## 7.2.1

### Patch Changes

- 3c5776b: chore: bump version to 7.2.1

## 7.2.0

### Minor Changes

- c562899: chore: bump version to 7.2.0

## 7.1.2

### Patch Changes

- 83ecc33: chore: bump version to 7.1.2

## 7.1.1

### Patch Changes

- fb385a8: chore: bump version to 7.1.1

## 7.1.0

### Minor Changes

- 7e4cff1: chore: bump version to 7.1.0

## 7.0.2

### Patch Changes

- b1a1ef0: chore: next security update

## 7.0.1

### Patch Changes

- 1d16d33: chore: readme add no-combinator rule

## 7.0.0

### Major Changes

- 2dc194c: chore: bump version to v7.0.0

## 6.3.2

### Patch Changes

- 59705b6: chore: bump version to 6.3.2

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

- 7318647: chore: support namespace import and named export

## 6.1.1

### Patch Changes

- c8e0d8a: chore: bump version to 6.1.1

## 6.1.0

### Minor Changes

- d52839e: chore: bump version to 6.1.0

## 6.0.2

### Patch Changes

- 44f3bba: chore: bump version to 6.0.2

## 6.0.1

### Patch Changes

- 918302c: chore: fix Patch 6.0.1 conditional style merging

## 6.0.0

### Major Changes

- f1d353d: chore: bump version to v6.0.0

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

- 2c12ea9: chore: bump version to 4.1.2

## 4.1.1

### Patch Changes

- d46b8ee: chore: bump version to v4.1.1

## 4.1.0

### Minor Changes

- df9ee80: chore: bump version to 4.1.0

## 4.0.5

### Patch Changes

- ecbeff7: chore: security dev dependencies update

## 4.0.4

### Patch Changes

- 647c06e: chore: bump version to 4.0.4

## 4.0.3

### Patch Changes

- 9aaef89: chore: bump version to 4.0.3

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

- 3fb4cd5: feat: bump version to 3.1.0

## 3.0.1

### Patch Changes

- 8d36854: chore: refactor bump version to v3.0.1

## 3.0.0

### Major Changes

- 2d7407d: chore: bump version to v3.0.0

## 2.4.2

### Patch Changes

- 5bf878d: fix: bump version to 2.4.2

## 2.4.1

### Patch Changes

- 81be627: chore: bump version v2.4.1

## 2.4.0

### Minor Changes

- e1a8a72: feat: bump version to 2.4.0

## 2.3.0

### Minor Changes

- e3f9a0b: chore bump version to v2.3.0

## 2.2.4

### Patch Changes

- da87281: chore: bump version to 2.2.4

## 2.2.3

### Patch Changes

- be8a7b8: chore bump version to v2.2.3

## 2.2.2

### Patch Changes

- 3af2dee: chore: bump version to v2.2.2

## 2.2.1

### Patch Changes

- 1061552: chore: bump version v2.2.1

## 2.2.0

### Minor Changes

- 509257d: feat: plumerialint command migrate to oxlint

## 2.1.2

### Patch Changes

- e4a9d77: fix: Fixed plumerialint command to ignore directories beginning with a dot

## 2.1.1

### Patch Changes

- 6bd7444: chore: version bump only

## 2.1.0

### Minor Changes

- b12b015: feat: The compiler --type-check argument has been removed and the plumerialint command is now provided by the eslint-plugin.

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

- 84dd781: chore: version bump only

## 2.0.0

### Major Changes

- ad4a53c: feat: update due to API changes

## 1.0.4

### Patch Changes

- e3720a5: chore: release v1.0.4

## 1.0.3

### Patch Changes

- be61359: Security patch: Updated Next.js dependency to address a recently disclosed CVE

## 1.0.2

### Patch Changes

- 862dfb6: chore: version bump

## 1.0.1

### Patch Changes

- 2f2b717: chore: version bump

## 1.0.0

### Major Changes

- b241d7d: chore: release v1.0.0

## 0.29.0

### Minor Changes

- 3ea4d70: fix: Fixed the problem that repeat cannot be used in gridTemplate

## 0.28.2

### Patch Changes

- a173cb2: ci: improve supply chain security via trusted publishing

## 0.28.1

### Patch Changes

- 5404dbc: ci: enable npm provenance

## 0.28.0

### Minor Changes

- ad694e3: feat: version bump only

## 0.27.0

### Minor Changes

- f367fd5: feat: update unusedkey rule for variant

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

- a9868f3: chore: version track only

## 0.24.5

### Patch Changes

- e3f3151: chore: version track only

## 0.24.4

### Patch Changes

- 77444b2: chore: version track only

## 0.24.3

### Patch Changes

- 28bbef3: refactor: update dev dependencies and fix types

## 0.24.2

### Patch Changes

- 913982f: chore: version track only

## 0.24.1

### Patch Changes

- 6c9c3fb: chore: version track only

## 0.24.0

### Minor Changes

- b0ee6e4: chore: version bump only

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

- 02d1641: chore: version bump only

## 0.22.3

### Patch Changes

- aa00efa: chore: version bump only

## 0.22.2

### Patch Changes

- e9cc299: chore: version bump only

## 0.22.1

### Patch Changes

- c1d040c: chore: version bump only

## 0.22.0

### Minor Changes

- 414edcb: feat: version bump only

## 0.21.5

### Patch Changes

- 331722a: fix: improved the property where the fit-content function can be used

## 0.21.4

### Patch Changes

- 4f62e15: chore: version bump only

## 0.21.3

### Patch Changes

- 642bb90: chore: version bump only

## 0.21.2

### Patch Changes

- 2a29782: chore: version bump only

## 0.21.1

### Patch Changes

- c42f4d2: chore: version bump only

## 0.21.0

### Minor Changes

- d109549: fix: validate-values ​​rule has been mini fix

## 0.20.4

### Patch Changes

- fe14613: fix: sort-properties rule exclude first-level keys from lint targets

## 0.20.3

### Patch Changes

- b7d1745: chore: version bump only

## 0.20.2

### Patch Changes

- 8d7f009: chore: version bump only

## 0.20.1

### Patch Changes

- 6fbf775: feat: version bump only

## 0.20.0

### Minor Changes

- f1e481b: feat: version bump only

## 0.19.4

### Patch Changes

- fbf4bda: feat: fix eslint.config.ts works without jiti

## 0.19.3

### Patch Changes

- c59e25b: refactor: the language has changed from JS to TypeScript and default export has been changed to named export

## 0.19.2

### Patch Changes

- 6ab60c8: chore: version bump only

## 0.19.1

### Patch Changes

- f5eb6c7: feat: version bump only

## 0.19.0

### Minor Changes

- 3235957: feat: add viewTransition api binding rule

## 0.18.4

### Patch Changes

- c9f607b: feat: version bump only

## 0.18.3

### Patch Changes

- 2972a8e: feat: version bump only

## 0.18.2

### Patch Changes

- 6711508: feat: version bump only

## 0.18.1

### Patch Changes

- 09e40c8: feat: version bump only

## 0.18.0

### Minor Changes

- 1ce6b9b: fix: exclude global api from lint

## 0.17.1

### Patch Changes

- 4729589: feat: version bump only

## 0.17.0

### Minor Changes

- c22596b: feat: version bump only
- a77e345: feat: version bump only

### Patch Changes

- d92cee8: feat: version bump only

## 0.16.2

### Patch Changes

- b533471: feat: version bump only

## 0.16.1

### Patch Changes

- 6eef17b: feat: version bump only

## 0.16.0

### Minor Changes

- df5b63e: feat: version bump only

## 0.15.7

### Patch Changes

- 82a7b0f: feat: version bump only

## 0.15.6

### Patch Changes

- c803703: feat: update readme.md

## 0.15.5

### Patch Changes

- d86a7c0: feat: version bump only

## 0.15.4

### Patch Changes

- 488a916: feat: version bump only

## 0.15.3

### Patch Changes

- 878c4e0: feat: version bump only

## 0.15.2

### Patch Changes

- 846d542: feat: update no-destructure rule. support next-plugin pnpm

## 0.15.1

### Patch Changes

- 659c4a4: fix(release): version bump only

## 0.2.6

### Patch Changes

- a3e73e4: feat: gradient add conic and radial

## 0.2.5

### Patch Changes

- 5770f07: feat: update as props are compiled

## 0.2.4

### Patch Changes

- eebd506: feat: rule no-unused-keys supports $ accessor

## 0.2.3

### Patch Changes

- 965ae6c: feat: add no-destructure rule

## 0.2.2

### Patch Changes

- 148167c: feat(eslint-plugin): rule no-ineer-call add defineConsts and createComposite

## 0.2.1

### Patch Changes

- 199f27f: feat(eslint-plugin): validation support light-dark function & values
  and package description updated to be the same as core

## 0.2.0

### Minor Changes

- 9515bc7: feat(defineTheme defineVars): Now compatible with @plumeria0.9.x.

## 0.1.1

### Patch Changes

- ee47ce0: fix(prettier): run prettier --fix

### Released

- feat(release): no-inner-call no-unused-keys sort-properties validate-values
