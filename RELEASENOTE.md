# Release Notes

## 22.22.0 (Dec 30, 2026)

- Feat: Accept the keywords of cssdefs 1.4, such as `grid-lanes`, `chain`, `base-select` and `oblique-only`, in the types and in `validate-values`.

- Fix: Accept valid CSS that `validate-values` rejected, such as `alpha()`, system colors, `flow-start`, `sibling-index()` and `revert-rule`.

- Fix: Report invalid values that `validate-values` missed in `fontFamily`, `animationName`, `transitionProperty`, `positionTryFallbacks`, `maskPosition`, `flex`, `textDecoration`, `textFit` and `imageResolution`.

## 22.21.0 (Dec 25, 2026)

- Feat: Add the `within` prop to `Inspector`, which limits it to the elements that match a CSS selector and those inside them.

- Feat: Show the `@media`, `@container` and `@supports` condition of a rule in the inspector.

- Update: List the rules that match the element's classes first, list a repeated rule once, and use a cyan accent.

- Fix: Keep the inspector's panel off the element when there is room beside it, and inside the top of the window.

- Fix: Close the inspector's panel over an element with `data-plumeria-inspector-ignore`.

## 22.20.0 (Dec 25, 2026)

- Feat: Declare the styling prop for Preact, Qwik 1 and Solid 2 in TypeScript projects, keeping a declaration the project already has.

- Feat: Add the plugin to a config whose callback returns the object, such as `defineConfig(() => { return { plugins: [] } })`.

## 22.19.0 (Dec 24, 2026)

- Feat: Convert styled-components one component at a time instead of leaving the whole file.

- Feat: Read `import { styled } from 'styled-components'`.

- Fix: Hold a styled component that is given a `className` or a prop that is not an HTML attribute.

- Fix: Hold a styled component that a remaining style selects by tag.

- Fix: Follow styled components through workspace package names and renamed re-exports.

- Fix: Hold `!important` and constants imported from another file when writing `styled`.

- Fix: Keep `import 'styled-components'` in files that extend its types.

- Perf: Stop recounting lines and parsing files again on large projects.

## 22.18.0 (Dec 24, 2026)

- Feat: Type the `sx` prop on React elements without a `plumeria.d.ts`, and rename it through `Register`.

- Update: `init` writes `plumeria.d.ts` only when the styling prop is renamed.

- Perf: Scan files with many definitions in linear time instead of copying every earlier definition for each one.

- Perf: Declare the API as functions so TypeScript checks files with many `css.create` calls faster.

## 22.17.0 (Dec 23, 2026)

- Perf: Scan the project once instead of twice for each file transformed in development.

## 22.16.0 (Dec 22, 2026)

- Fix: Use the default of a dynamic style when its argument is omitted or `undefined`, even inside an element that sets the same style.

- Fix: Keep that default beside a written unit such as `${size}px`.

- Fix: Report a dynamic style passed to `css.use()` through a prop when the call relies only on its defaults.

- Fix: Decode escapes in a string passed to a dynamic style.

- Fix: Keep the axis arguments of `rotate3d()` unitless.

- Fix: Write a valid CSS variable for a parameter whose name contains `$`.

- Fix: Apply a custom `styleProp` to `styled` components on every compile and during Vite hot updates.

- Fix: Apply `withoutLogicalProperties` and `withoutPhysicalProperties` to styles written above the import or wrapped in parentheses, `as const` or `satisfies`.

- Perf: Skip the `undefined` check for arithmetic arguments such as `n * 2`.

## 22.15.0 (Dec 20, 2026)

- Update: Update cssdefs to 1.2.2 and zss-engine to 3.6.4.

- Feat: Accept `WebkitTextStroke`.

- Fix: Allow `css.varType` keys inside `css.keyframes`.

- Fix: Allow comma-separated `css.keyframes` selectors such as `'0%, 100%'`.

- Update: Stop reading the `typedcss` export condition for source packages.

## 22.14.0 (Dec 19, 2026)

- Update: Update cssdefs to 1.2.1 and zss-engine to 3.6.3.

- Feat: Validate `textAutospaceSize`, `textDecorationSkipSpaces` and the `links` and `tabs` keywords of `scrollMarkerGroup`.

- Fix: Keep `textAutospaceSize` unitless when it is a JS number.

## 22.13.0 (Dec 19, 2026)

- Feat: Check shorthands, transform functions, shapes and images that contain `var()`, and report only the fixed parts no substitution can fix.

- Fix: Accept `var()` between transform functions and for a shadow layer or offset pair.

- Fix: Report empty font families, `shape()` commands and gradient color stops next to `var()`.

## 22.12.0 (Dec 19, 2026)

- Feat: Validate the `font`, `transition`, `animation`, `listStyle`, `caret` and `positionTry` shorthands.

- Fix: Validate counters, grid placement, `willChange`, `container` and timeline values.

- Fix: Check color, gradient, image and basic shape functions against the spec.

- Fix: Check styles wrapped in `as const` or `satisfies`, computed keys, spreads and namespace `styled` calls.

- Fix: Allow JavaScript numbers for shorthands that become valid CSS once `px` is appended.

- Fix: Accept any four printable ASCII characters as a font feature tag.

- Fix: Keep `hyphenateLimitLines` unitless in the compiler.

## 22.11.0 (Dec 19, 2026)

- Fix: Check the type of CSS math expressions against each property in `validate-values`.

- Fix: Report negative sizes, out-of-range numbers, and non-integer JavaScript numbers where CSS requires an integer.

- Fix: Validate `gridTemplate` and `grid` axes, auto-flow order and named areas.

- Fix: Check `@plumeria/core` calls made before the import, through a `__proto__` alias, or through `styled` bracket keys.

- Fix: Report BigInt, RegExp and non-finite literals, and `;` or `!` in `var()` fallbacks.

- Fix: Accept valid combinations in text, alignment, transform, easing and image orientation properties.

## 22.10.0 (Dec 18, 2026)

- Fix: Accept valid CSS shorthands, relative colors, subgrids, and filters in `validate-values`.

- Fix: Report malformed grid areas and out-of-range CSS values.

- Fix: Check CSS math expressions against the declared syntax in `css.varType()`.

- Fix: Report unmatched parentheses in at-rule conditions.

- Update: Pin the compiler's `@emnapi/core` and `@emnapi/runtime` development dependencies to 1.11.3.

## 22.9.0 (Dec 17, 2026)

- Feat: Add `rsbuild()` to `@plumeria/unplugin`, and keep the stylesheet out of vendor chunks.

- Feat: Detect Rsbuild and write its config in `@plumeria/init`.

- Fix: Rebuild the stylesheet on `finishMake` in webpack, and skip child compilations.

- Update: Require `unplugin` 3.8.

## 22.8.0 (Dec 17, 2026)

- Feat: Raise `no-mutable-binding`, `no-order-dependent-overlap` and `no-unresolved-composition` from `warn` to `error` in `recommended`, `plumerialint` and the config generated by `@plumeria/init`.

- Refactor: Parse CSS values, selectors and at-rules with `@csstools/css-tokenizer` instead of regular expressions.

- Fix: Report values the old patterns accepted by mistake, such as partial `border` keywords, empty values, unbalanced brackets and leading or trailing whitespace.

- Fix: Accept valid values the old patterns rejected, such as nested functions, tab separators, exponents, `oklch()` hue angles and `fit-content()` in `gridTemplateRows`.

- Fix: Require both `cursor` hotspot coordinates and accept `image-set()` in `cursor`.

- Fix: Reject repeated `touch-action` axes and keyframe offsets outside 0–100%.

- Perf: Reduce first-pass validation time for 4,128 CSS values from about 1 s to 24 ms.

## 22.7.7 (Dec 15, 2026)

- Perf: Skip a keyed lookup whose every class equals its fallback, so a relayed style reads one table.

- Perf: Hand a single relayed vars object to the receiver without copying it.

- Perf: Pass an ungated relayed prop's vars straight to `style` as `prop?.vars`.

- Perf: Read a stable relayed key in place instead of through a temporary.

- Update: Link Docs, Blog and the Playground under the intro in the README.

## 22.7.6 (Dec 14, 2026)

- Fix: Accept math functions such as `calc()` as color-mix percentages in validate-values.

- Update: Build and test the Next.js plugin against Next.js 16.5.1.

- Update: Show the banner first in the README and link the Playground under the example.

## 22.7.5 (Dec 10, 2026)

- Fix: Skip build and dist only at the project root, so source files in nested build and dist directories are scanned.

- Fix: Collect the shared stylesheet in Vite and Next.js by the same rule as the scan.

- Fix: Match the scan exclusions against paths inside the project in the TypeScript implementation too.

- Fix: Add a custom exclude to the default exclusions in the Turbopack loader instead of replacing them.

## 22.7.4 (Dec 10, 2026)

- Perf: Pass a style array to a component as one key per element instead of a key for every combination.

- Fix: Read a received style prop and its gate once per use when the prop holds an array.

- Fix: Expose the array slot of a prop entry to scanAll.

- Fix: Invalidate a receiver in Vite when the same key moves to another slot.

- Fix: Scan a project whose path passes through a directory named build, dist or node_modules.

## 22.7.3 (Dec 10, 2026)

- Perf: Build each lookup table once per module instead of on every render.

- Perf: Read the classes of a keyed relay from cached tables instead of choosing among branches.

- Perf: Hold the index of a relay in a module variable instead of an arrow call.

- Fix: Quote a __proto__ key in the table of a keyed relay so the output parses.

## 22.7.2 (Dec 8, 2026)

- Fix: Tell how to override a style without !important in no-important.

## 22.7.1 (Dec 8, 2026)

- Fix: Tell how to resolve composed overlaps in no-order-dependent-overlap.

## 22.7.0 (Dec 8, 2026)

- Feat: Compare styles composed in one css.use() call in no-order-dependent-overlap.

- Feat: Compare styles a component receives through props with its own styles, and two received props passed by one call, in no-order-dependent-overlap.

- Feat: Add includePropStyles to scanAll to return each prop entry's style, call site, guards and key choices.

- Fix: Pass a const alias of a css.create style to a component through the styling prop instead of compiling it to className.

- Fix: Treat border-image as a longhand of border.

- Update: Turn off expand-border-shorthands in the build lint and leave border unexpanded.

- Update: Bump zss-engine to 3.6.1.

## 22.6.1 (Dec 7, 2026)

- Fix: Rename the no-use-important rule to no-important.

- Fix: Enable no-important in the oxlint config shipped with the ESLint plugin and in the one written by @plumeria/init.

## 22.6.0 (Dec 6, 2026)

- Feat: Normalize each declaration through Lightning CSS before naming its atomic class, so equal values share one class.

- Feat: Reject !important at build time.

- Feat: Add the no-use-important rule to the ESLint plugin and enable it as an error in the recommended config.

- Update: Pin lightningcss to 1.33.0 in @plumeria/utils to match the compiler.

- Update: Bump zss-engine to 3.6.0.

## 22.5.2 (Dec 6, 2026)

- Update: Skip sort-properties and format-properties in the build lint; plumeria-lint and the recommended config still report them.

## 22.5.1 (Dec 5, 2026)

- Feat: Sort the corner and corner-shape properties next to border-radius in sort-properties.

## 22.5.0 (Dec 5, 2026)

- Update: Bump cssdefs to 1.2.0, adding the corner shorthands and removing textDecorationSkipSpaces.

- Update: Recognize the corner shorthands and drop textDecorationSkipSpaces in no-unknown-css-properties and validate-values.

- Feat: Order the corner shorthands above border-radius, corner-shape and the side corner shapes in the atomic cascade.

- Fix: Reject negative radii for border-radius, its longhands and the corner shorthands in validate-values.

## 22.4.3 (Dec 4, 2026)

- Perf: Keep sibling sx lookup tables off a known receiver that is never passed the style prop.

- Perf: Skip the native needsCompile call for a source that contains neither @plumeria/ nor the style prop.

## 22.4.2 (Nov 28, 2026)

- Fix: Accept percentages in logical margin and inset properties, blockSize and inlineSize in validate-values.

## 22.4.1 (Nov 28, 2026)

- Perf: Merge complementary branches on a stable condition into one class.

- Perf: Write the style selected by a stable condition directly.

- Perf: Read a module-level const after its declaration as stable.

- Perf: Evaluate the style steps in style when the class reads only stable conditions.

- Perf: Evaluate unused bound tests in a sequence instead of a helper.

- Perf: Read a stable argument in place even when a unit is added.

- Perf: Read a single leading test in place instead of a helper.

- Perf: Drop an overridden className or style written next to sx.

- Perf: Write a style guarded by `&&` on a stable condition directly, without a temporary.

- Perf: Write relayed variables of a stable call into each branch instead of copying a temporary.

- Perf: Fold static classes into a single lookup table so the receiving component joins no class strings at runtime.

- Refactor: Drop the parentheses around an identifier guard of a direct style.

## 22.4.0 (Nov 28, 2026)

- Update: Bump cssdefs to 1.1.0.

- Update: Accept `block`, `block-start` and `block-end` for marginTrim instead of `in-flow` and `all`.

## 22.3.4 (Nov 26, 2026)

- Update: Leave className and style written beside sx in place, so an attribute added after them overrides them, instead of merging them.

- Fix: Write a generated attribute that collides with a written one as a spread with a string key, so the output has no duplicate JSX attributes.

- Update: Let the className and style passed to a styled component win over the generated ones.

- Refactor: Take the style prop of a styled component from the element props that core declares.

- Feat: Report className and style passed to a styled component in no-mixed-styling-props, including one imported from another module.

## 22.3.3 (Nov 25, 2026)

- Perf: Compile dynamic sx arguments with local temporaries and shared helpers, preserving evaluation order.

- Perf: Emit a shared class once when both branches of a condition select it.

- Fix: Resolve marker, extended, and function keys through their import bindings and respect shadowed names.

- Update: Show the current compiled output in the core README.

## 22.3.2 (Nov 24, 2026)

- Feat: Move styled-components to `styled` from @plumeria/react, renaming `.ts` and `.js` stylesheets to `.tsx` and `.jsx`

- Feat: Add `--to sx` to keep writing `css.create` and the styling prop for styled-components

- Feat: Hold styled components rendered with `as`, spread from a variable or used as a value, and those with type arguments or a custom element tag

- Update: Say styled components belong in `.tsx` or `.jsx` files in the React README

## 22.3.1 (Nov 24, 2026)

- Update: Say when to use styled in the README

- Update: Drop the @plumeria/core side-effect import from the README examples

- Update: Add styled-components to keywords

## 22.3.0 (Nov 24, 2026)

Release @plumeria/react


## 22.2.5 (Nov 21, 2026)

- Update: README.md

## 22.2.4 (Nov 21, 2026)

- Perf: Resolve conflicting styles with one priority chain per property instead of a table over every combination of conditions.

- Perf: Omit the null prototype from decision tables whose keys only come from the compiler.

- Fix: Evaluate each condition once and in argument order when it feeds several chains.

- Fix: Read the gate of a ternary nested inside `&&` once.

- Fix: Fall back past unregistered keys such as `constructor` and keep a variant named `__proto__` in lookup tables.

## 22.2.3 (Nov 21, 2026)

- Feat: Add the `use-to-prop` codemod to migrate `className={css.use(...)}` to the styling prop.

- Feat: Expose style objects in compiler scan results and detect order-dependent overlaps between styles composed across modules.

## 22.2.2 (Nov 20, 2026)

- Perf: Emit static class names as JSX string attributes.

## 22.2.1 (Nov 20, 2026)

- Feat: Migrate named styles and styled components imported from Emotion and styled-components files. Keep shared definitions intact when consumers re-export them or load them dynamically from a fixed path.

- Update: Skip the side-effect core import when CSS Modules, vanilla-extract, or StyleX consumers use the configured style prop.

- Fix: Remove leftover blank lines when merging vanilla-extract styles and handle CRLF line endings when removing imports.

- Fix: Mark the migrate CLI executable.

## 22.2.0 (Nov 20, 2026)

- Feat: Add `@plumeria/migrate` for CSS Modules, vanilla-extract, Emotion, styled-components, StyleX, and Tailwind CSS. Preview changes with `--dry-run` and review holds for styles that need manual migration.

- Update: Pin core to cssdefs 1.0.2 and generate the ESLint property list from the same definitions.

- Feat: Extend ESLint value validation to every CSSDefs property and suggest corrections for mistyped keywords and kebab-case property names.

- Update: Remove the `migrate-to-typedcss` codemod and its `migrateToTypedCSS` export.

- Refactor: Simplify script setup in `@plumeria/init`.

## 22.1.2 (Nov 19, 2026)

- Update: link the benchmark results and cssdefs in README.md

- Update: remove the rating legend from API Stability in README.md

## 22.1.1 (Nov 19, 2026)

- Update: set the author to zss-labs in package.json

## 22.1.0 (Nov 19, 2026)

- Update: CSS property types now come from the `cssdefs` package, pinned to 1.0.1, instead of a copy generated inside `@plumeria/core`; the accepted properties and values are unchanged

## 22.0.16 (Nov 19, 2026)

- Update: Add the surveyor banner and brand-colored badges to README.md

## 22.0.15 (Nov 18, 2026)

- Update: Describe Plumeria as React styling with predictable overrides in package.json

## 22.0.14 (Nov 17, 2026)

- Fix: serve one shared stylesheet compiled from the project files when it loads in Vite, Rollup, Rolldown, Farm, esbuild and Bun builds, so media queries from different modules are ordered together and the bundler hashes and processes the CSS it ships.

- Fix: point a webpack or rspack production build at one stylesheet rebuilt after every module, and restore each module's CSS from the cached build info so a cached build keeps its styles.

- Fix: stop a build with an error when a module whose styles go into the shared stylesheet is outside the project root, under `node_modules` or `dist`, or has no file on disk, instead of shipping its classes without their CSS.

- Fix: stop forcing `build.cssCodeSplit` off in Vite so the app's own CSS follows Vite's default splitting.

- Fix: read the build mode from the config Farm passes to the compiler hook so a production build is not switched back to development.

- Fix: reject a lone surrogate in a style value string in `@plumeria/compiler` instead of silently dropping the rule, as keys and template strings already were.

- Fix: reject lone surrogate strings in style keys, values and templates in `@plumeria/utils`, with the same error as the compiler.

- Feat: expose `globFiles` from `@plumeria/compiler` to list the project files as absolute paths.

## 22.0.13 (Nov 14, 2026)

- Fix: link the single CSS bundle to entry chunks so the Vite manifest lists it under the entry's `css`. `plumeria.vite()` now returns an array of plugins.

## 22.0.12 (Nov 13, 2026)

Update: keywords in package.json

## 22.0.11 (Nov 13, 2026)

- Update: Regenerate the CSS types and property list from mdn-data, adding fitTolerance, hyphenateLimitLines, whiteSpaceTrim and wrapInside and removing flowTolerance.

## 22.0.10 (Nov 12, 2026)

- Feat: accept vendor-prefixed pseudo-elements for scrollbars and form controls in `validate-pseudos`

## 22.0.9 (Nov 11, 2026)

- Fix: reject inline style objects passed to `sx` or `css.use()` instead of dropping them

- Update: split the Claude Code plugin skill into reference files, so SKILL.md loads 15KB instead of 46KB

## 22.0.8 (Nov 11, 2026)

- Update: stop adding `rimraf .next` before `dev` and `build` on Next.js in init, since a kept `.next` builds safely

- Update: README of core, unplugin, eslint-plugin, inspector, headlessui, codemod and wind

## 22.0.6 (Nov 9, 2026)

Fix: scrollBehavior spelling in propertyGroups.ts

## 22.0.5 (Nov 9, 2026)

Perf: optimize and update OXC

## 22.0.4 (Nov 7, 2026)

Update: readme

## 22.0.3 (Nov 7, 2026)

Update: next version

## 22.0.2 (Nov 7, 2026)

Update: Bump version to 22.0.2

## 22.0.1 (Nov 7, 2026)

Perf: set plumeria-lint thread to 1

## 22.0.0 (Nov 6, 2026)

- Update: the default styling prop is `sx` instead of `classStyle`, in the compiler, the bundler plugins, the ESLint rules, `@plumeria/init` and the codemod transforms; run `npx @plumeria/codemod rename-prop classStyle sx` to move a codebase over, or keep the old name with `styleProp: 'classStyle'`

- Update: replace `@plumeria/core/class-style` with `@plumeria/core/sx` to declare `sx` on React's `HTMLAttributes` and `SVGAttributes`

- Update: remove bidirectional CSS Modules migration and its round-trip checks

- Feat: add a codemod to migrate Plumeria imports and dependencies to TypedCSS

- Fix: preserve marker declarations when merging pseudo selectors

- Fix: use optional mapped keys for nested style namespaces

- Update: exclude system colors from generated CSS color types

## 21.2.7 (Nov 3, 2026)

- Feat: opt-in `no-use-in-jsx` rule that disallows `css.use()` in `.jsx` and `.tsx` files, so the styling prop is the one way to apply styles there

- Feat: init asks whether `.jsx` and `.tsx` files apply styles only through the styling prop, and turns on `no-use-in-jsx` unless told otherwise with `--allow-use`

## 21.2.6 (Nov 3, 2026)

- Fix: resolve and compile component source from packages exposing the plumeria condition

- Fix: full-reload when a prop-driven update reaches a module that cannot accept it

- Fix: keep node_modules out of the lint guard

- Feat: `sourcePackages()` in the compiler lists the packages exposing the plumeria condition, so the bundler plugins share the compiler's discovery instead of scanning dependencies themselves

## 21.2.5 (Nov 3, 2026)

- Fix: a style passed to a component that React's `lazy` loads is handed to the export its `import()` names, as in `lazy(() => import('./Card'))` or `lazy(() => import('./Card').then((m) => ({ default: m.Card })))`, instead of being resolved to a `className` the component never reads

- Fix: only a `lazy` imported from `react`, including `React.lazy` and a renamed import, is read this way, and a loader or pick written as a block is read like one written as an expression

- Fix: the module a lazy component loads is a dependency of the file that loads it, so a change to that module, or the module appearing later, rescans the call site

## 21.2.4 (Nov 2, 2026)

- Fix: a style passed to a default export, or to a component that `memo` or `forwardRef` wraps, is handed to that component and applied

- Fix: the component a call makes is the argument that renders, wherever it sits, so `memo(Component, compare)` and a wrapper that takes options first pass a style on, and a component name the call takes, as in `memo(Inner, compare)`, stands for that component

- Fix: a call with more than one argument that could be the component stops the build with an error when a style is passed to it, instead of guessing which one receives it

- Fix: `no-style-prop-relay` reads the component a call wraps as the compiler does, so it no longer checks a comparator or an options value in place of the component

- Fix: a value read through a call handed a definition, such as `pick(T).w`, is reported as unresolvable instead of being read as the definition

- Fix: a namespace import reads its exports when the file already declares a name such as `t$blue`, and when it sits next to a default import, as in `import def, * as t from './tokens'`

- Fix: the Vite plugin leaves a package that exports only Plumeria source, under a `plumeria` condition with no fallback, out of dependency pre-bundling

- Refactor: namespace reads are resolved on the AST instead of by rewriting the source

## 21.2.3 (Oct 31, 2026)

- Fix: a `css.createStatic` or `css.createTheme` key read by number, such as `blue[500]`, compiles like `blue['500']`, instead of dropping the declaration without an error in a style imported from another file or in `css.keyframes`, and instead of stopping the build in a template literal, a computed key or the module that defines it

- Fix: a key read through a const, such as `blue[k]` after `const k = '500'`, compiles like the quoted key in a style imported from another file and in the module that defines it

- Fix: the lint rules that read a static value, such as `validate-at-rules`, check `[bp[500]]` as they check `[bp['500']]`

## 21.2.2 (Oct 31, 2026)

- Fix: a computed key the build cannot inline, such as `[MOBILE]` read from a plain module, stops the build and points at `css.createStatic` instead of dropping the rule without an error

- Fix: a spread of a function call, such as `...mixin()`, stops the build instead of dropping what it returns without an error

- Fix: a shorthand holding a runtime value, such as `{ margin }`, stops the build like the same property written out instead of dropping the declaration without an error

- Fix: a shorthand holding `css.keyframes`, such as `{ animationName }`, compiles like the same property written out

- Fix: a method or an accessor in a style, such as `get margin() { ... }`, stops the build instead of dropping the declaration without an error

- Fix: `migrate --from plumeria` joins a `classStyle` list member it cannot name, such as a prop, as a class string, instead of exporting the styles and leaving a list that no longer builds

- Update: lead README.md with what decides the winning style

## 21.2.1 (Oct 30, 2026)

- Update: use a namespace import in README.md

## 21.2.0 (Oct 30, 2026)

- Feat: a package can share its Plumeria definitions as source: when its `exports` point a `plumeria` condition at its TypeScript files, as in `"plumeria": "./src/index.ts"`, an app that lists it in its dependencies reads the definitions it exports, such as `css.createStatic` values, `css.create` styles and `css.keyframes` names, as it reads a local module, including subpath and pattern exports and packages linked from a pnpm store

- Feat: `@plumeria/wind` provides the Tailwind CSS v4.3.3 design tokens, such as the color palettes, spacing, type scale, radius, shadows and animations, as `css.createStatic` values; each value is compiled into the styles that read it, so the package adds nothing to the bundle

- Feat: a definition read by name through a namespace import, such as `tokens.blue[500]` after `import * as tokens from './tokens'`, compiles as it does through `import { blue }`; a string key, destructuring, a rest element or the namespace passed as a whole still stops the build and asks for a named import

- Fix: an import whose names are all compiled away, such as a `css.createStatic` import read only inside `css.create`, is removed from the output, so the bundler no longer resolves or loads that module; an import still read at runtime, rendered as a component or re-exported is kept

- Fix: reading a module's exports before the first project scan, as `resolveExport` and `resolveExportValue` can, no longer leaves that module out of the scan

- Fix: `no-combinator` checks only the `css.createStatic` values that start with `:` or `[`, the ones that become a selector when used as a key, so a value with spaces, such as a shadow or a font stack, is no longer reported

- Update: `no-unknown-css-properties` accepts `fit-tolerance`, `min-size` and `max-size`, from the latest MDN and webref data

## 21.1.8 (Oct 28, 2026)

- Update README.md

- Update: Describe Plumeria as a React styling library for reliable interfaces in package.json

## 21.1.7 (Oct 28, 2026)

- Fix: `no-unused-keys` treats any non-literal bracket key, such as `styles[item.kind]`, as dynamic access instead of reporting every key as unused

- Fix: `no-unused-keys` recognizes dynamic access that appears before the `css.create` call, such as inside a hoisted function

## 21.1.6 (Oct 26, 2026)

- Fix: a dynamic style parameter inside a color, filter or scale function, such as `hsl()`, `brightness()` or `scaleX()`, no longer gets a `px` unit

## 21.1.5 (Oct 26, 2026)

- Fix: write `plumeria.d.ts` into `src/` when the project has one, so a tsconfig that includes only `src`, such as the Vite React template, reads the `classStyle` declaration

- Fix: `expand-border-shorthands` writes the longhands in the order `sort-properties` expects, so a single `oxlint --fix` pass settles both rules

- Fix: `sort-properties` keeps the trailing comma and moves each property's comments with it when it reorders an object

## 21.1.4 (Oct 26, 2026)

- Perf: Check the `classStyle` prop against a lighter type and map created styles without a conditional wrapper, so type checking spends about 12% less time on files with many styles

## 21.1.3 (Oct 25, 2026)

- Update: Move repository links to the zss-labs organization

## 21.1.2 (Oct 23, 2026)

- Fix: a received style can be composed onto a component the build never scans, such as a `@plumeria/headlessui` part, with `classStyle={[styles.base, classStyle]}` instead of failing the build

- Fix: passing a received style to a component that declares the style prop fails the build at that attribute, even when the same style is also applied to an element, instead of the style being silently dropped

- Fix: `no-style-prop-relay` reports a received style passed to a component that declares the style prop, the same case the build stops at, including a component imported from another file

- Fix: `no-order-dependent-overlap` no longer reports selectors that cannot match at the same time: the same attribute with different values, `:not([attr])` with `[attr=...]`, `:user-valid` with `:user-invalid`, `:playing` with `:paused`, `:dir(ltr)` with `:dir(rtl)`, and odd with even `:nth-*()`

- Fix: `no-style-prop-relay` reports a file the editor opens under a path that differs from the real one, such as a different letter case on macOS

- Update: Next.js in `@plumeria/next-plugin` devDependencies to 16.4.2

## 21.1.1 (Oct 22, 2026)

- Fix: the transform scans the project from the bundler root (Jest `rootDir` in swc-jest) instead of the process working directory, so a build started from a monorepo root no longer rescans every workspace on each file

## 21.1.0 (Oct 20, 2026)

- Update: `sort-properties` reads a computed key from `css.createStatic`, such as `[media.desktop]`, as the at-rule it holds and sorts it with the other at-rules, after the pseudo-classes, so it no longer conflicts with `no-order-dependent-overlap`; `plumeria-lint --fix` moves the keys already written

## 21.0.0 (Oct 19, 2026)

- Update: `css.viewTransition` is renamed to `css.viewTransitionClass`, and its rules select the returned class, as in `::view-transition-old(*.vt-…)`, so it can be given to the `default`, `enter`, `exit`, `update` and `share` props of React's `<ViewTransition>` or set with `viewTransitionClass` in `css.create`

- Feat: a `css.viewTransitionClass` is emitted when it is used in one of those `<ViewTransition>` props, including both sides of a condition and the values of a type map, as well as when it is used in `css.create`

- Update: a name from `css.keyframes`, `css.viewTransitionClass`, `css.positionTry` or `css.varType` is written where it is read, and its declaration is dropped as with `css.createTheme`, so no definition is left in the bundle

- Feat: reading a Plumeria definition through a namespace import, by member, string key, destructuring, a rest element or the namespace as a whole, is a compile error that asks for a named import

- Feat: the `rename-api` codemod renames an API across a codebase, as in `npx @plumeria/codemod rename-api viewTransition viewTransitionClass`

- Update: the ESLint rules that read `css.viewTransition` read `css.viewTransitionClass`

## 20.0.0 (Oct 18, 2026)

- Feat: `css.positionTry` defines an `@position-try` rule and returns its dashed name, and emits the rule only when the name is used in a value

- Feat: `@starting-style` is accepted as a key in `css.create`, so an element can transition in from its starting values

- Update: `@layer` and `@scope` are no longer accepted as keys in `css.create` or as a `createTheme` selector, because a layered or scoped style is not decided by composition order; `validate-at-rules` reports them

- Feat: `no-unknown-css-properties` reports properties that `@position-try` does not accept inside `css.positionTry`

- Feat: the rules that read styles in `css.keyframes` and `css.viewTransition` also read `css.positionTry`, and `no-mutable-binding`, `no-destructure` and `no-inner-call` cover it

- Update: `sort-properties` places the anchor positioning properties right after `position`

- Fix: the export codemod writes a lone `classStyle` condition that can be false, such as `open && styles.x`, as `(open && styles.x) || undefined`, since `className` does not take `false`, and the adopt codemod reads it back into `classStyle`

## 19.15.0 (Oct 18, 2026)

- Feat: `css.varType` defines a typed custom property and returns its name, and emits its `@property` only when the name is used in a key or value

- Feat: `css.varType` reports an `@property` the browser cannot parse, such as a quote in `syntax` or an `initialValue` of another type, at its definition instead of breaking the whole stylesheet

- Feat: `validate-values` checks a `css.varType` `initialValue` against its `syntax`, and reports font-relative units, container units and `var()`, which the browser drops

- Feat: `no-mutable-binding`, `no-destructure` and `no-inner-call` cover `css.varType`

## 19.14.4 (Oct 18, 2026)

- Fix: `next dev` no longer fails with Module not found after Plumeria is upgraded or downgraded while `.next` is kept, because the Turbopack loaders receive the installed loader version and discard transforms cached by another version

## 19.14.3 (Oct 15, 2026)

- Fix: `next dev` no longer shows a frame without styles when a client component or a style module it imports is edited, because the edited module carries the stylesheet until the updated one arrives

## 19.14.2 (Oct 14, 2026)

- Fix: `next dev` keeps one more previous generation of rules, so a rule is not dropped when edits arrive before every module has updated

- Fix: `compileCSS` no longer fails when a file is deleted while the project is being compiled, such as during a branch switch

## 19.14.1 (Oct 14, 2026)

- Fix: In a project that lints with oxlint only, `init` adds the plugin and its recommended rules to `.oxlintrc.json` instead of writing an `eslint.config` file, and shows the entries to add by hand when the file has comments

## 19.14.0 (Oct 12, 2026)

- Feat: `no-order-dependent-overlap` reports two media or container queries that cross without either containing the other, such as `600px` to `900px` against `700px` to `1000px`, when both set the same property

- Feat: `no-order-dependent-overlap` resolves keys from `createStatic`, including breakpoints imported from another module

- Feat: `no-mutable-binding` reports a `let` or `var` binding used in `css.create`, `createStatic`, `createTheme`, `keyframes` or `viewTransition`, since the build reads only the value it starts with

- Update: README.md

- Fix: Place attribute selectors before pseudo-classes in compound keys recommended by `no-order-dependent-overlap` so they pass `validate-pseudos`.

## 19.13.0 (Oct 12, 2026)

- Fix: A `next build` that reuses `.next` emits Plumeria's styles, so `.next` no longer has to be removed before each build

- Fix: `next dev` compiles its stylesheet the same way as `next build`, so styles split across modules resolve the same in both

- Fix: Editing a style in `next dev` no longer leaves rules from earlier edits or earlier dev sessions behind, and keeps the previous rules until every module has updated so the page does not flicker

- Fix: A syntax error in an imported style file no longer leaves the importing page broken in `next dev` after the file is fixed

- Fix: A dynamic key written as a string literal, such as `sizeStyles['small']`, compiles to the class name instead of a lookup table

- Fix: The unplugin compiles each module's CSS from the source it transformed, so a file whose name contains glob syntax such as `!` or `[slug]`, and a module with no file on disk, get their styles

- Feat: `compileCSS` takes `sources` to compile a given source in place of the file on disk, and `files` to compile a given list of files without a glob

- Perf: `compileCSS` reuses the CSS of unchanged files between runs

- Refactor: `transformSource` no longer collects stylesheets, and `collectOndemandSheets` and `sheets` are removed; every plugin builds its CSS through `compileCSS`

## 19.12.1 (Oct 10, 2026)

- Fix: `validate-values` accepts math functions nested inside each other, such as `min(100%, calc(50% + 10px))` and `repeat(auto-fill, minmax(min(100%, 200px), 1fr))`

- Fix: `validate-values` accepts `calc()` and other math functions inside transform functions and `flex`, such as `translate(calc(100% - 1px), 0)` and `1 1 calc(50% - 1rem)`

- Fix: `validate-values` accepts the container query units such as `cqi`, the `svb`, `lvi` and `dvb` viewport units, and the lowercase `currentcolor`

- Fix: `validate-values` accepts relative colors such as `oklch(from var(--brand) l c calc(h + 180))`, and `color-mix()` and `light-dark()` nested inside each other

- Fix: `validate-values` accepts `image-set()` in `backgroundImage`, `background` and the other image properties

- Fix: `validate-values` accepts several items in `content`, such as `"(" counter(item) ")"` and `url(a.png) / "alt"`

- Fix: `validate-values` accepts `round()`, `mod()`, `rem()` and `abs()` where lengths are allowed

- Fix: `validate-values` accepts numbers written without the leading zero, such as `.5px`, `-.5rem` and `cubic-bezier(.4, 0, .2, 1)`

- Update: README.md

## 19.12.0 (Oct 9, 2026)

- `no-unknown-css-properties` checks names against MDN data instead of `known-css-properties`, and reports names MDN does not document, such as the speech properties

- The CSS types are generated from MDN data, so newer properties such as `cornerShape` complete and keywords follow each property's syntax

- The CSS types keep the obsolete properties browsers still apply, such as `gridGap` and `fontStretch`, and drop names no browser runs, such as `voiceFamily`

- `MsOverflowStyle` in the CSS types is now `msOverflowStyle`

- A number for `lineClamp`, `WebkitLineClamp`, `readingOrder` and the other unitless properties is written without `px`

- `plumeria-lint` keeps a compile cache, so it starts faster from the second run

## 19.11.0 (Oct 9, 2026)

- Rename the CLI from `plumerialint` to `plumeria-lint`; `plumerialint` prints that it has been renamed and exits with code 1

- `@plumeria/init` writes `plumeria-lint` into the build script and renames an existing `plumerialint`

- The build lint keeps a compile cache in `node_modules/.cache/plumeria-lint`, so oxlint and the rules load faster from the second build

## 19.10.4 (Oct 9, 2026)

- `no-unknown-css-properties` adds the shipped properties missing from known-css-properties to its known list, such as `cornerShape`, `interestDelay`, `viewTransitionScope` and `textDecorationInset`

## 19.10.3 (Oct 8, 2026)

- The build lint and `plumerialint` run oxlint at the lowest CPU priority, so the build keeps the CPU when both compete for it

- The build lint and `plumerialint` run oxlint on 2 threads, and `plumerialint` keeps a `--threads` you pass

## 19.10.2 (Oct 7, 2026)

- The build lint reads the styling prop from `styleProp`, so `no-mixed-styling-props`, `no-inline-object`, `no-style-prop-relay`, `no-unresolved-composition` and `custom-props-require-import` check the prop the compiler transforms instead of `classStyle`

- `plumerialint` takes the styling prop with `--style-prop`, or reads `settings.plumeria.styleProp` from the ESLint config when ESLint is installed

- `@plumeria/init` writes `--style-prop` into the build script it guards with `plumerialint` when the styling prop is renamed

- `@plumeria/init` writes a renamed styling prop into the ESLint config as `settings.plumeria.styleProp`, so the editor checks the same prop the compiler transforms

- `@plumeria/eslint-plugin/guard` exports `lintOverrides` in place of `spellingRules`

## 19.10.1 (Oct 7, 2026)

- `@plumeria/next-plugin` starts the build lint only when the running bin is `next`, not when any path holds a `next` directory

- `@plumeria/eslint-plugin/guard` no longer exports `GUARD_ENV` and `SpellingOptions`

## 19.10.0 (Oct 7, 2026)

- `@plumeria/next-plugin` and `@plumeria/unplugin` run `@plumeria/eslint-plugin` through oxlint alongside a production build and stop it on any error or warning, so no build script is needed

- `@plumeria/unplugin` lints on Vite, webpack, Rspack, Rollup, Rolldown and Farm

- `withoutLogicalProperties` and `withoutPhysicalProperties` turn on the matching lint rule in that lint

- Add the `lint` option to `@plumeria/next-plugin` and `@plumeria/unplugin` to build without the lint

- `expand-border-shorthands` joins the recommended rules as a warning

- `plumerialint` runs the oxlint that `@plumeria/eslint-plugin` depends on, so oxlint needs no separate install

- The lint runs the Plumeria rules only, not oxlint's own default rules, and passes when there is no file to lint

- `@plumeria/eslint-plugin` depends on oxlint 1.87.0

- `@plumeria/init` prefixes the build script with `plumerialint --` only on esbuild and Bun, and no longer installs oxlint or asks about border shorthands

## 19.9.1 (Oct 6, 2026)

- `no-unknown-css-properties` adds a hint to an unknown key that holds an object in `css.create`: nested selectors start with `:`, `[` or `@`

## 19.9.0 (Oct 5, 2026)

- Add `@plumeria/swc-jest`, a Jest transformer that compiles Plumeria styles and hands the result to `@swc/jest`

## 19.8.2 (Oct 5, 2026)

- Remove the `funding` field from package.json

- Move the test-only devDependencies of `@plumeria/compiler` to the workspace root

- Update the `next` devDependency of `@plumeria/next-plugin` to 16.3.8

## 19.8.1 (Oct 4, 2026)

- Read selector names as CSS identifiers when computing specificity, so `of` in `:nth-child()` is read when `.`, `#` or `:` follows it directly (`2 of.a`) and when escaped (`o\66`)

- Count escaped pseudo-class names such as `:\69s()` and `:nth-chil\64()`

- Count type selectors that start with a non-ASCII character

## 19.8.0 (Oct 3, 2026)

- Compute specificity in one pass, and stop counting comments in selector keys

- Read `OF` in `:nth-child()` in any case

- Allow `:not()` inside `:not()`, and stop the build on a key nested deeper than 16 levels or holding a stray quote

- `no-invalid-selector` reports a key nested deeper than 16 levels or holding a stray quote

## 19.7.0 (Sep 30, 2026)

- Reject a functional pseudo-class nested inside one of the same name at any depth, such as `:where(:where(.a), .b)`, and stop the build with a message naming the function and the key

- `no-invalid-selector` reports same-name nesting and flattens it with a fix when the nested call is a whole argument; `:not()` and other shapes are reported without a fix

- Find a style prop attribute that follows a JSX closing tag on the same line after `${`, a spread, or a division

- Count a CSS hex escape such as `\31 ` as part of the name when ordering rules by specificity, instead of as an extra element

## 19.6.2 (Sep 30, 2026)

- Ask "Which spelling should lint enforce?" and rename the `both` answer to `none`

- Remove the `--both` flag

- Add `no-style-prop-relay`, enabled as an error in `recommended` and plumerialint, which reports a style prop that a component only passes on

- Report function keys passed to `css.use()` in `no-unresolved-composition`

## 19.6.1 (Sep 30, 2026)

- Shorten the `no-unresolved-composition` section of the README and place it in alphabetical order

## 19.6.0 (Sep 30, 2026)

- Add `no-unresolved-composition`, enabled as a warning in `recommended` and plumerialint, which reports `css.use()` results that are joined with `+`, a template literal or `.join()`, or passed to a function such as `clsx` or `css.use()` itself, including through local variables, `+=` assignments and object properties

- Report separate `css.use()` results with a message to merge them into one call, results passed to a function with a message to pass the styles directly, and external class names with a message that lists them and asks to rewrite them with `css.create()`

## 19.5.2 (Sep 29, 2026)

- Scan a project whose imports go through a module that re-exports many names without slowing down as the project grows. Every import resolved through such a module copied its whole export list, so editing that module, a cold scan and the scan behind each transform cost more than linear time: in a project of 4,000 files around one barrel, a rescan after editing the barrel took about 300 ms and now takes about 55 ms, and a cold scan went from about 390 ms to about 110 ms. The scan now reads only the name it resolves

- Read the files a scan has to parse again in parallel once there are 512 or more of them, as the scan already does for their timestamps

## 19.5.1 (Sep 28, 2026)

- Compile a project that sits inside another Git repository whose `.gitignore` ignores it. The file walk behind `compileCSS` and the project scan applied every `.gitignore` from the repository root down, so a parent `.gitignore` such as `*` in a home directory hid every source file: development styles appeared, but the production stylesheet came out empty. When a parent `.gitignore` ignores the project directory itself, the walk now leaves out every `.gitignore` above the project and still honors the ones inside it. A repository `.gitignore` keeps applying to an app inside a monorepo. `@plumeria/utils` 19.4 and earlier behaved the same way

- `@plumeria/turbopack-loader` and `@plumeria/unplugin` run the optimizer only where its result is used, and call the synchronous compiler functions without `await`. The output does not change

## 19.5.0 (Sep 28, 2026)

- `@plumeria/compiler` is now written in Rust with napi-rs. One native module scans the project, transforms each file, compiles the production sheet and minifies it with lightningcss, and replaces the TypeScript compiler built on `@swc/core`, `@rust-gear/glob`, `zss-engine`, `postcss` and `lightningcss`. Prebuilt binaries ship for macOS, Linux (glibc, musl and armv7), Windows, Android, FreeBSD and `wasm32-wasi`, and the package requires Node.js 20 or later

- `@plumeria/turbopack-loader`, `@plumeria/unplugin` and `@plumeria/eslint-plugin` scan, transform and resolve through `@plumeria/compiler` instead of `@plumeria/utils`

- `@plumeria/compiler` also exports `transformSource`, `scanAll`, `optimizer`, `needsCompile`, `resolvePropertyPolicy`, `resolveImportPath`, `resolveExport`, `resolveExportValue`, `getStyleRecords`, `themeHashOf`, `createTheme` and `DEFAULT_STYLE_PROP`

- `@plumeria/utils` keeps the TypeScript implementation and adds `compileCSS`, the previous `@plumeria/compiler` entry point

## 19.4.0 (Sep 27, 2026)

- `no-invalid-selector`, `validate-pseudos` and `validate-at-rules` resolve a computed key by following it back to where it is declared instead of asking the TypeScript type checker, so they check the same keys under ESLint and `plumerialint` and no longer need `projectService`. A key resolves when it is a `const` string, a member of a `const` object or a `css.createStatic` object, or an import of one of these; `as const`, `satisfies` and type annotations make no difference

- `validate-pseudos` and `validate-at-rules` report as warnings, like `validate-values`. `plumerialint` still stops the build on them

- `@typescript-eslint/utils` is no longer a dependency of `@plumeria/eslint-plugin`

- `@plumeria/utils` adds `resolveExportValue`, which reads the value an export holds, following re-exports, imports and `createStatic` objects

## 19.3.0 (Sep 27, 2026)

- Compile a file that writes the styling prop without importing `@plumeria/core`. The scan, the Turbopack and unplugin transforms, and the file condition `withPlumeria` hands to Turbopack used to skip every file that did not mention `@plumeria/core`, so a component handed `classStyle={styles.a}` from such a file received an empty class. They now also compile a file that writes the styling prop as a JSX attribute, and a lightweight reader keeps a mention in a comment, a string or JSX text from pulling a file in

- `props-require-import` is renamed to `custom-props-require-import` and no longer reports the styling prop. It now reports a file without the `@plumeria/core` import that passes a `css.create` style to a component through any other prop, following the import to the file that defines the style, and its fix adds the import

## 19.2.16 (Sep 27, 2026)

- Name the expression behind a build-time resolution error and say how to fix it. Unknown style members, unresolvable identifiers and member expressions, template values, unary operands, unsupported binary operators and unsupported expression types now show the code that failed and what the build can read instead, and the `createTheme` selector error matches the wording the compiler already used

- Add the file name to the dynamic style errors for a missing object argument and an unset parameter without a default

- Show the source of a style value that cannot be resolved at build time, such as `t.missing` or `a ? 1 : 2`, instead of its syntax node type

- Start every build error with `[plumeria]`. The turbopack-loader and unplugin transforms printed `Plumeria:` while the compiler printed `[plumeria]`, so the same error read differently in development and production builds

## 19.2.15 (Sep 23, 2026)

- Reject a style value that cannot be known at build time instead of dropping it. A value the build could not resolve produced no declaration at all: the build succeeded, no warning was printed, and the element came out with an empty class, so the only way to notice was to look at the screen. `css.create`, `css.createStatic`, `css.createTheme`, `css.keyframes` and `css.viewTransition` now compare the keys they were given against the keys they resolved and fail on any that went missing, naming the property, the expression behind it, and the function form of `css.create` as the way to pass a value that is only known at runtime. This covers a call, a method chain, a constructor, a tagged template, a ternary and an array literal, whether written at the call site or behind a local `const`, as well as an identifier or member expression that resolves to nothing. Literals, locally resolvable constants, template literals built from them, spreads, computed keys, `null`, and style functions still compile as they did. A property is left unchecked in one situation only: something later in the same object replaced what it was given, either a second use of its key or a spread that carries that key. A property is only rejected where the style still uses it: a later property or a later spread writing the same key replaces it, and then the value it replaced is never looked at. That holds wherever the value was written — at the call site, behind a local `const`, inside a `const` an object spreads in, or in the object a style function returns, where a value that does not come from the parameter is rejected the same way while `width: w` compiles to a variable as it always did

## 19.2.14 (Sep 22, 2026)

- Order the transform ahead of the framework plugins. The plugin declared `enforce: 'pre'`, which only wins against plugins that do not, so a framework plugin that also enforces pre and was listed first compiled the JSX away before Plumeria ever saw the style prop; the transform hook now declares its own `order: 'pre'`, and the Vite adapter keeps that order when it rewraps the hook. Solid was the visible case — the style prop produced no class and no CSS at all

- Write the class attribute a non-React renderer reads. The style prop rewrite emitted `className`, which only reaches the DOM on renderers that alias it, so on Solid the class silently never landed and the CSS never applied; the Vite adapter now recognises a Solid build from its resolved plugins and writes `class` instead, under the same name it reads an existing attribute to merge with. Dynamic function keys keep their companion `style` attribute either way, and a React build is unchanged

## 19.2.13 (Sep 22, 2026)

- Collect a module's imports from its body. Building the alias and import maps ran a full AST walk to reach declarations that can only appear at the top level; the transform now iterates the module body

- Reuse the source buffer when splicing the replacements. Writing the transformed file encoded the source into a second buffer that the parse step had already built. On a 17 KB module with 26 imports and 240 top-level declarations the two together save about 170 µs, roughly 9% of the SWC parse of the same file; modules the size of the benchmark's fixtures are unchanged

## 19.2.12 (Sep 22, 2026)

- Take a file's own table aliases from the scan's contribution index. Building the keyframes, view transition, create, theme, and static-create alias maps walked every key of the project-wide table and matched it against the file's path, once per table; the scan already records which keys each file contributed, and the transform and the compiler now read that index

- Hand back the scanned tables that are only read by key as overlays. Every snapshot copied all of them entry by entry; only the tables a caller enumerates are copied now, and the rest sit on a prototype chain over the scanned table

- Overlay a file's local values on the scanned static table. Resolving a dynamic style's parameters, a member expression's root identifier, and a file's local constants each rebuilt the project-wide static table to add a handful of entries

- Read a compile pass's tables through one overlay. Each transform took its own copy of the scanned tables before layering the file's entries on top; a compile now layers over a base that is rebuilt only when the scan changes

## 19.2.11 (Sep 21, 2026)

- Index a JSX attribute by its owning element. Resolving the component behind an attribute walked every opening element in the file and re-filtered its attribute list, twice per attribute; the opening-element pass now records each attribute directly

- Index a component's prop entries by call site. Every style expression filtered the project-wide entry list for the component and prop; the entries belonging to the current file are now bucketed by position once per list

- Order the replacements once before resolving deferred sources. Each deferred expression copied and re-sorted the whole replacement list, and the final splice sorted it again

- Overlay the file-local aliases on the scanned tables. Transforming one file copied every keyframes, view transition, create, theme, and static-create entry in the project before adding its own aliases; the aliases now sit on top of the scanned table instead

## 19.2.10 (Sep 21, 2026)

- Read a misordered property's reported position from the index `sort-properties` already builds. The rule mapped every property to its sorted position to decide what was out of order, then scanned the sorted list again once per report

- Collect a file's extracted stylesheets in a set. Every sheet was matched against the growing array, and the on-demand pass rebuilt its own lookup from that array on each call; both now write through one insertion-ordered set, and `extractOndemandStyles` takes the collector rather than the array

## 19.2.9 (Sep 18, 2026)

- Scan a file again once an import that resolved to nothing names a real file. Deleting a module a component imports its styles from leaves the importer holding a specifier that resolves nowhere, and restoring the file only scanned the file itself, so the importer was never visited again: a style handed to a child through a prop stayed missing and the child kept rendering `className=""`. A scan that finds files it has not seen now revisits whatever was left holding an unresolved specifier

## 19.2.8 (Sep 18, 2026)

- Share a file's modification time across one scan while resolving exports. Resolving an export checks the file it names on disk, and a barrel re-exported by every consumer was checked once per consumer. The result now lives for the length of the scan and is dropped when it ends, so a rescan reads each file once: about 5% off a rescan that reparses 201 files, and 2% off a cold scan

- Match a component's prop entries through a key set rather than a scan of the ones already collected. Every entry was compared against each one already held, serializing both sides' conditions to do it, so the work grew with the square of the call sites a component is used from. A component used from 1600 call sites scans about 6% faster; below a few hundred the difference is not measurable

## 19.2.7 (Sep 18, 2026)

- Read a file's exports once per scan rather than twice. Each parsed file had its imports and exports walked before the scan and again at the end of the first pass, which also resolved every import specifier a second time. A rescan that reparses 201 files drops about 3%, and 400 needless file system lookups go with it

- Order the entries a component's prop collects by code unit rather than by locale. Comparing two paths with `localeCompare` builds the collator the first time it runs, which cost about 7 ms inside the first scan of every process; a build that scans from several workers paid it once per worker. Paths are internal keys, and they now sort the way the scanned file list already does

## 19.2.6 (Sep 18, 2026)

- Remove a changed file's entries from the aggregated tables by name. Every invalidated file searched all of those tables for the keys it had written, so a rescan cost the number of changed files times the size of the project: editing a module that 200 others import spent more than half of the rescan inside that search. The keys a file writes are now recorded as it writes them, including the ones it published before it threw, and a rescan of the same edit takes about half as long

## 19.2.5 (Sep 18, 2026)

- Read a relative import written for `NodeNext` as the file it names. Under `moduleResolution` set to `node16` or `nodenext` a relative specifier has to carry the `.js` extension TypeScript will emit, so `./styles.js` was looked for on disk exactly as written and never reached `styles.ts`: a `create` or a `keyframes` declared there was left out of the sheet and the element lost the class, while the build still passed. A `.js` specifier now falls back to `.ts` and `.tsx`, and `.jsx` to `.tsx`, only where the file it names is not itself written

## 19.2.4 (Sep 18, 2026)

- Resolve a `paths` alias from the `tsconfig.json` as it is actually written. A config carrying comments or a trailing comma, one saved with a byte order mark, one inheriting `paths` through `extends`, and the scaffolded pair that keeps its real config under `references` were each read as strict JSON from the root file alone, so the alias resolved to nothing without a word: a `keyframes` or a `create` imported under one was left out of the sheet and the element lost the class, while the build still passed. An inherited substitution is anchored to the config that declares it, the way `tsc` anchors it. `baseUrl` stays unread — it is deprecated in TypeScript 6 and stops functioning in 7

- Match the longest alias prefix rather than the first one written. Where `@/*` and `@/lib/*` are both declared, `@/lib/button` was taken under `@/*`, so a file that happened to sit at that path was compiled in place of the real one

## 19.2.3 (Sep 17, 2026)

- Read `svb`, `svi`, `lvb`, `lvi`, `dvb` and `dvi` as a unit the declaration writes itself, the way the rest of their family already was. `vb` and `vi` were read, and so were `svw`, `svh`, `svmin` and `svmax`, but the block and inline axes of the small, large and dynamic viewport were missing from the list: ``height: `${h}dvb` `` still compiled to `height: var(--v)dvb` and was dropped as invalid. No other CSS unit is left out

## 19.2.2 (Sep 17, 2026)

- Move a unit the declaration writes itself into the value the element sets, instead of leaving it after the variable. ``width: `${pct}%` `` compiled to `width: var(--v)%`, and CSS substitutes a variable as tokens rather than text, so the `%` never joined the number: the declaration was invalid, was dropped, and the element fell back to its unstyled width with nothing reported. It now compiles to `width: var(--v)` with `20%` in the variable. The same applies to a unit written inside `calc()`

- Split the variable when one parameter lands both in a declaration that writes the unit and in one that does not, the way a parameter crossing the unitless rule was already split

## 19.2.1 (Sep 16, 2026)

- Depend on the internal packages by exact version rather than by caret range. `@plumeria/utils` carries the scan tables between the plugins and is not a stable surface; a caret range let an installed plugin float onto a later `utils` whose tables no longer had the shape that plugin reads

- `@plumeria/unplugin` below 18.5.3 reads `variantsHashTable` off the scan result, and 18.5.3 dropped that table. Any of those versions installed today resolves `@plumeria/utils` to 18.5.4 and throws on a table that is no longer there

## 19.2.0 (Sep 15, 2026)

- A component can take a style through a prop named the same as the one elements take, which is the spelling the `StyleProps`, `WithoutProperties` and `StaticStyles` references show. The call site is handed the key the component's lookup table is built to resolve, instead of resolving the classes and renaming the attribute to one the component never reads

- Decide that from the component's own declaration rather than from the call sites that pass to it. A component outside the project is never scanned, so it is absent from the table and keeps the element's reading — which is what one forwarding `className` to its own element needs, and what 19.1.7 got wrong by reading a table the call sites themselves filled

- Fall back to the element's reading for a call site the scan has no entry for, rather than emitting an attribute nothing resolves

## 19.1.10 (Sep 15, 2026)

- Restore `classStyle` compilation at component call sites so generated classes reach components such as Next.js `Link` and Fumadocs code blocks

## 19.1.9 (Sep 15, 2026)

- Accept a length for `outlineWidth` in `validate-values`. The property was grouped with the border widths for its keywords but left out of the length group, so `thin`, `medium` and `thick` passed while `2px`, `calc()` and every other length was reported as invalid

## 19.1.8 (Sep 15, 2026)

- Refuse a `css.create`, `css.createTheme` or `css.createStatic` call that is not assigned to a named top-level variable, instead of skipping the declaration and emitting nothing for it. A default-exported or destructured call used to leave its styles out of the sheet with no diagnostic

- Refuse a dynamic function key handed to `css.use()`. A called key used to emit a rule reading a custom property that only an element can set, so nothing on the page ever defined it; an uncalled key emitted nothing at all

- Report a call that is only a statement as one that has to be assigned, ahead of anything wrong with the selector it was given, which is the order the bundler plugins already used

## 19.1.7 (Sep 15, 2026)

- Fix: a style handed to a component through a prop named the same as the one elements take. It was resolved to class names at the call site and the attribute was renamed, so the component never received it and the style was dropped with no error. This is the spelling the `StyleProps` reference shows

- Fix: the compiler blaming the file being compiled when a style it cannot read came through a namespace import, instead of naming the file that actually failed and the error it raised

- Read the export a namespace binding carries from the member that follows it, so a style imported with `import * as` is traced through a file that only re-exports it. Both the compiler and the bundler plugins stopped at the re-exporting file, which is sound, and reported the generic unresolvable-style message

## 19.1.6 (Sep 15, 2026)

- Fix: a bracket group losing the other groups' styles when the selected key carries none of the conflicting properties, because the combination table had no cell for that key

- Split the conflicting-property combination table into connected components, so groups that never override each other no longer multiply into one product

## 19.1.5 (Sep 14, 2026)

- Update dependencies

## 19.1.4 (Sep 13, 2026)

- Fix: created style type definitions so editor hovers show their atomic class names, and rename `AtomicDynamicStyle` to `AtomicClassStyle`

## 19.1.3 (Sep 12, 2026)

- Fix: keep the query when the Vite plugin resolves a virtual CSS id, so Vite's `?direct` stylesheet request answers with CSS instead of the module wrapper. A `<link rel="stylesheet">` rendered by an RSC framework used to load JavaScript, and the styles of every server component were dropped.

- Fix: invalidate the virtual CSS module in the client environment when the owning module was transformed in a server environment, and push a `css-update` so the rendered link refetches. A server component's styles used to stay at the value they held when the dev server started, even across a full reload.

- Fix: record the last pushed CSS per environment, so the client transform still reloads its own CSS module after a server environment has already seen the same edit. A client component's styles used to stop updating once the `rsc` environment ran first.

- Fix: emit the app's atomic CSS as one sheet in an RSC build, instead of letting it follow the chunks. The per-file CSS import is not written in the first place, rather than written and then stripped back out. `build.cssCodeSplit` is no longer forced off for the whole app, which used to leave the client references without CSS and strip every client component of its styles in production. The sheet is emitted once from the `rsc` environment, and every chunk of that environment resolves to that same file, so whichever server module renders the browser fetches the one sheet. Code-split CSS repeats a shared declaration once per chunk it reaches, which is the one thing atomic CSS exists to avoid.

- Refactor: the host decides what a module's CSS import says, through one formatter on the plugin's internal surface, rather than the core writing a statement that three bundler adapters then rewrite with a regex. Those rewrites depended on the exact spelling the core happened to produce, and a change to it would have gone unnoticed until the wrong stylesheet loaded; the disk-emitting form is now written once and shared by Vite and Farm instead of living twice.

## 19.1.2 (Sep 12, 2026)

- Feat: add `@plumeria/init`, one command that sets Plumeria up in an existing project. It is run with `npx @plumeria/init`, and installed it is `plumeria-init`, alongside `plumeria-codemod` and `plumerialint`. It detects the package manager and the bundler, installs the packages that are missing, writes `plumeria.d.ts` and the bundler config, extends the ESLint flat config, and puts `plumerialint --` in front of the `build` script.

- Feat: ask which spelling of a two-named property the project writes and set both levels from the one answer — `withoutLogicalProperties` or `withoutPhysicalProperties` on the bundler plugin, and `no-logical-properties` or `no-physical-properties` in ESLint — so their directions cannot disagree.

- Feat: ask whether to turn on `expand-border-shorthands`, and which JSX prop carries styles, writing a renamed prop into the plugin and into `plumeria.d.ts` at once.

- Feat: patch an existing config rather than replace it, and extend only the `plugins` array the config object owns, so a nested one such as Vitest's `test.plugins` is never written into. Where the plugin cannot be placed safely, print the snippet and touch nothing.

- Feat: treat a config as set up only once the plugin is called, not merely imported — a bare property read, and a call inside a comment, a string or a regex literal, all read as not set up — so an import nothing calls is completed rather than skipped, and call the binding the file already named. An import spanning several lines is read as one statement, so it is never duplicated.

- Feat: on Next.js add `rimraf .next` before `dev` and before `build`, so a version change is not read as a compile error. A `pre` script is added only for a script the project has, and one it already wrote is left alone.

- Feat: look for `packageManager` and the lockfile upwards from the directory init runs in, so a package inside a workspace is installed with the manager the workspace root uses.

- Feat: mark each planned action by kind — install, write, patch, manual, skip — with `node:util`'s `styleText`, which leaves the text alone when the output is not a terminal.

- Feat: refuse a styling prop that is not an identifier, or that React already handles, from `--style-prop` as well as from the prompt.

## 19.1.1 (Sep 11, 2026)

- Refactor: share one transform between the plugin and the Turbopack loader, so a file compiles through the same implementation instead of two copies that could drift.

- Fix: hoist a function declaration nested in a block to the enclosing function scope, so a reference to it is no longer collected as a module reference.

- Refactor: drop the unreachable null paths from `resolveDynamicStyle` and the call sites that guarded them.

## 19.1.0 (Sep 11, 2026)

- Fix: a style type accepts only a namespace `css.create` returned, so the object that holds the styles, and an object that came from anywhere else, are type errors.

- Fix: key `Marker` by the pseudo class it emits, so a style built from `css.marker()` passes a constrained style prop type.

- Fix: accept an at-rule prelude that follows the keyword without a space, both in the type and in `validate-at-rules`.

- Feat: add `AtomicStyle` and `AtomicDynamicStyle`, which name one created style by the rule object it was created from, so a prop can require a property and pin its value.

- Fix: a declaration file can name the type of an exported style through those exports, instead of failing on the symbol that tags it.

- Fix: the export reports a reference to `AtomicStyle` or `AtomicDynamicStyle` as well, instead of migrating a module that still needs the import.

## 19.0.0 (Sep 9, 2026)

- Feat: add `StyleProps` and `WithoutProperties` for constraining the properties a style prop accepts.

- Feat: add `StaticStyles`, which rejects a dynamic style and narrows properties when given a type argument.

- Feat: add the `validate-at-rules` lint rule, which reports an unrecognised at-rule inside `css.create()`.

- Feat: the export reports a reference to a Plumeria style type and leaves that module in place, instead of removing the import the reference still needs.

- Fix: `css.use()` declared a rest parameter that was not an array type.

- Fix: the `classStyle` global augmentation was missing its `declare` modifier.

- Break: `Style` accepts only styles created by `css.create`; an inline object is a type error.

## 18.5.4 (Sep 9, 2026)

- Fix: carry a preserved inline style object one property at a time, so a trailing comma or a line comment no longer breaks the merged style attribute.

## 18.5.3 (Sep 8, 2026)

- Fix: align style transformation, scope checks, preserved JSX references, and compilation errors with the Turbopack loader.

- Refactor: remove the legacy css.variants tables, which the bracket notation on css.create replaces.

- Fix: stop applying legacy css.variants checks in no-inline-object, no-combinator, no-inner-call, and no-destructure while preserving current API diagnostics.

## 18.5.2 (Sep 8, 2026)

- Fix: read a renamed style prop only from a renaming pattern, so a plain default value no longer stands in for the prop name.

- Fix: report a style prop default that is not a defined style, instead of dropping it or emitting a rule nothing can set.

- Fix: resolve a constant that names another constant, so its value reaches the style.

## 18.5.1 (Sep 7, 2026)

- Fix: extract styles from wrapped expressions, nested arrays, scoped aliases, and conditional style props.

- Fix: extract styles from an array handed to a component prop.

- Fix: apply an array default when a style prop is omitted, so the compiler and the loader settle on the same class.

- Fix: accept an omitted optional style prop, whether it is destructured or read off the props object.

- Fix: report an unsupported at-rule passed to createTheme in the compiler.

- Fix: honor the compiler working directory for dependency and tsconfig path resolution.

- Fix: prevent outer constants from overriding dynamic style parameter defaults.

- Fix: report a spread element in a style array instead of dropping the styles behind it.

- Fix: read a destructured props parameter the same way in the compiler, the loader, and the plugin.

## 18.5.0 (Sep 6, 2026)

- Fix: resolve static expressions and imported styles consistently and preserve conditional style prop arrays.

- Fix: distinguish invalid operand types from unsupported binary operators in diagnostics.

- Fix: clear stale scan contributions and diagnostics after source, dependency, or import configuration changes.

- Fix: preserve loader bindings and JSX attributes, report unsupported style expressions, and recover from failed CSS generation.

- Fix: apply the same top-level style declaration checks in unplugin and the Turbopack loader.

- Fix: avoid evaluating ordinary JSX component prop objects as CSS while retaining strict validation of styling expressions.

## 18.4.2 (Sep 5, 2026)

- Fix: skip false, null and undefined style entries while preserving adjacent styles and existing class names.

- Fix: resolve renamed destructured style props by their original prop names.

## 18.4.1 (Sep 5, 2026)

- Fix: a dynamic function key handed to a component through a style prop was silently dropped. The key now reaches the element together with the variables the caller computed, so `<Card styleArray={styles.tone(color)} />` renders the class and the custom property that writing the call on the element would.

- Fix: `css.use()` reports a style prop that carries a dynamic function key instead of dropping it, because such a value has to reach the element as a custom property and a class name string cannot carry one.

## 18.4.0 (Sep 4, 2026)

- Add `withoutLogicalProperties` and `withoutPhysicalProperties` to the compiler, unplugin and turbopack-loader options. Either one rejects one spelling of a property that carries both a logical and a physical name, so the pair specificity cannot rank never reaches the stylesheet. Both take `{ sizes: true }` to extend the check from the edges to the twelve axis pairs, enabling both is a configuration error, and neither rewrites anything.

- Fix: `no-unknown-css-properties` reported the `ms`-prefixed properties such as `msOverflowStyle` as unknown. It now shares the case conversion the compiler uses, and reports the obsolete `Khtml`- and `O`-prefixed forms instead.

## 18.3.18 (Sep 4, 2026)

- Fix: a style function parameter used in declarations with different unit rules shared one variable, so `(n: number) => ({ padding: n, zIndex: n })` set it to `4px` and left `z-index` invalid. Such a parameter now gets one variable per unit rule, and a parameter whose declarations agree keeps the single variable it had.

## 18.3.17 (Sep 4, 2026)

- Fix: a style function parameter with a default overwrote the whole declaration value with its variable, so ``background: `linear-gradient(${c}, #000)` `` compiled to `background: var(--hash-c, teal)` and the text around the variable was dropped. The fallback is now written into the variable reference.

- Fix: the default only reached the first declaration the parameter landed in, so `(c = 'red') => ({ color: c, borderColor: c })` left `border-color` without a fallback. Every declaration now gets one, with the unit decided per declaration.

## 18.3.16 (Sep 4, 2026)

- Update: zss-engine@2.7.0

- Fix: a custom property written in camelCase, such as `--fooBar`, was emitted kebab-cased as `--foo-bar` while `var(--fooBar)` in a value was left as written, so the variable never resolved. Custom property names now keep their case.

- Fix: an at-rule nested inside another at-rule dropped the outer condition, so `@media` wrapping `@supports` compiled to the `@supports` block alone. Both conditions are now kept, and `@supports`, `@layer` and `@scope` are accepted alongside a nested query in the types.

- Fix: a hex code inside `url()` or a quoted value was replaced with its color name, so `url(#fff)` became `url(white)` and `content: '#fff'` became `content: 'white'`. Those values are now left as written.

- Update: `navy`, `springgreen`, `powderblue` and `lavenderblush` are normalized like the other named colors.

## 18.3.15 (Sep 3, 2026)

- Fix: an error thrown while scanning the file a style is declared in was reported under the name of the file that uses the style. It is now reported under the name of the file it came from, including when the style is reached through a re-export.

## 18.3.14 (Sep 1, 2026)

- Fix: a component held by a call — `memo`, `forwardRef` or any other wrapper — was not read as a component, so a style reached through its non-destructured parameter threw `Dynamic or unresolvable style object`, and the styles handed to it were found by scanning the file rather than by name. The function a call wraps is now read as the component it is.

- Change: a wrapped component is now held to the same rule as every other one, so a style prop it never applies to an element is reported where it is received. Passing that style on to another component already failed the build, but the error was raised in the component that received it next.

## 18.3.13 (Sep 1, 2026)

- Fix: a component exported as the default of its file was keyed by `default` instead of by the name it is declared with, so a named component sharing that file and that prop name could be found in its place and its styles bound to the wrong element. A default export now resolves to the local binding it names.

- Fix: a style prop on a component the file does not declare at the top level — one wrapped in `memo`, `forwardRef` or any other call — was resolved by taking the first component in the file that takes a prop of that name, which depends on registration order and could bind another component's style or none at all. Every candidate in the file is now collected, and the key the caller passed selects among them at runtime.

## 18.3.12 (Sep 1, 2026)

- Fix: a style handed to a component through a prop threw `Dynamic or unresolvable style object` when that component was written as a function declaration or exported as the default. Every form a component can take is now read, and `compileCSS` falls back to the file's other components when the owner holds no entry, as the bundler plugins already did.

- Fix: a constant read through more than one property, such as `theme.colors.primary`, resolved to nothing, so the declaration was dropped from the sheet without an error and an interpolation of it was left empty. The whole path is now walked.

## 18.3.11 (Aug 31, 2026)

- Fix: `compileCSS` read each globbed file at the path the glob returned, which is relative to `cwd`. Passing a `cwd` other than the process directory threw `ENOENT`. The path is now resolved against `cwd` before it is read.

- Perf: a value that holds none of `kf-`, `vt-` or `cr-` skips the reference marker scan, which the on-demand walk had been running over every string it visits. Every match begins with one of the three, so the set of references found is unchanged.

## 18.3.10 (Aug 30, 2026)

- Perf: a value that holds no `var(` skips the custom property scan, which the on-demand walk had been running over every string it visits. The gate is implied by the pattern it guards, so the set of variables found is unchanged.

## 18.3.9 (Aug 30, 2026)

- Update README.md

## 18.3.8 (Aug 29, 2026)

- Update README.md

## 18.3.7 (Aug 29, 2026)

- Fix: a theme variable written with a fallback, or nested inside another variable's fallback, was not recognised as used, so its declaration never reached the sheet and the value fell back for want of anything to read. The name is now read up to where the fallback begins, rather than up to a closing parenthesis that may belong to an inner `var()`.

## 18.3.6 (Aug 29, 2026)

- Fix: a `css.keyframes` or `css.viewTransition` binding read inside a template literal or a concatenation lost the `kf-` / `vt-` prefix its own name carries, so the value named a rule that was never emitted and an `animation` shorthand built that way animated nothing. The binding now reads the same wherever it is read.

- Fix: a reference sitting in the middle of a value, as an `animation` shorthand holds one, is now found when collecting the rules a sheet needs, instead of only when it is the whole value.

## 18.3.5 (Aug 29, 2026)

- Fix: a `css.createTheme` selector written as anything other than a string literal — a template literal, or a name the file declares — was read as an empty selector, which dropped the theme's whole rule and left the styles pointing at custom properties nothing declared. The selector is now resolved the same way a style value is, so a name or a `createStatic` entry works, and two themes that differ only by selector stay apart.

- Fix: a selector that still cannot be read at build time is now reported where it is written, instead of compiling to no CSS at all.

## 18.3.4 (Aug 29, 2026)

- Fix: editing only the selector passed to `css.createTheme` left the rule under the old selector setting the same custom properties, because their names were hashed from the value alone and never from the selector. The selector is now part of the hash, so the rule left behind declares variables of its own and stops competing with the new one.

- Fix: `@plumeria/utils` hashes a `createTheme` declaration the same way in the scan pass as in the transform, which had left the selector out of the scan pass alone.

## 18.3.3 (Aug 28, 2026)

- Fix: `sort-properties` places `animationFillMode`, `animationComposition`, `animationTimeline`, `animationRange`, `animationRangeStart`, `animationRangeEnd`, `borderBlockColor`, `borderBlockStyle`, `borderBlockWidth`, `borderInlineColor`, `borderInlineStyle`, `borderInlineWidth`, and `whiteSpaceCollapse` in the group they belong to. The order table did not carry them, so `--fix` sorted each one past every property it knows.

- Fix: `validate-values` accepts `anchor()` only in the inset properties and `anchor-size()` only in the accepted `@position-try` properties. Both were accepted wherever a length is, and both are invalid outside those properties.

- Fix: `validate-values` compares keywords, global values, and units without regard to case, so `display: 'BLOCK'` and `width: '10PX'` no longer report. CSS keywords are ASCII case-insensitive.

- Feat: `validate-values` checks the value of `animationRange`, `animationRangeStart`, and `animationRangeEnd` against the named timeline ranges, and reports a numeric `animationTimeline`. None of the four were checked at all.

## 18.3.2 (Aug 27, 2026)

- Fix: `migrate --from plumeria` writes a `css.keyframes` into the CSS Module that reads it rather than into the global stylesheet. A CSS Module renames the value of `animation-name` the way it renames a class, so a global `@keyframes` never matched the renamed reference. One a `css.viewTransition` names is written globally as well, since a `::view-transition-*` rule is not scoped.

- Fix: the global stylesheet is looked for at `app/global.css` and `src/app/global.css`, under either the `global.css` or `globals.css` spelling, before a new `styles/global.css` is created. An App Router project imports the former from its root layout, and nothing imported the file the migration used to write.

- Fix: only the definitions an exported style reaches are written out. A `css.keyframes`, `css.viewTransition`, or `css.createTheme` that nothing reads, or that only a file the migration held back reads, stays in the TypeScript file that declares it.

- Feat: `migrate --from css-modules` reads a stylesheet's `@keyframes` back into a `css.keyframes` binding, and splits an `animation` shorthand naming one into its longhands. A keyframe step no longer reports as an unsupported selector.

## 18.3.1 (Aug 27, 2026)

- Update: README.md

## 18.3.0 (Aug 26, 2026)

- Feat: add the `@plumeria/unplugin/factory` subpath, which hands back the transform as a plain function, so a test compiles a source string and reads the class names and the stylesheet out of it with no bundler in between. The bundler entries reach `unplugin` itself, which is ESM and cannot be required from a CommonJS runner; the factory carries only a type import of it, and loads under Jest as it stands.

- Update: `@plumeria/turbopack-loader` declares `exports` rather than leaning on `main`. The entry and `zero-virtual.css` are named — the two `@plumeria/next-plugin` resolves, and the two a test driving the loader directly reaches — where nothing else under `dist/` was ever referenced.

## 18.2.34 (Aug 25, 2026)

- Fix: a style function with a destructured parameter called with no argument — `styles.box()` against `({ tone = 'navy' }) => ...` — aborted the build with an internal `TypeError` instead of compiling. The same call already worked under `@plumeria/turbopack-loader`, and a parameter left without a default is now reported the way a named call with a missing key already was.

## 18.2.33 (Aug 25, 2026)

- Feat: `@plumeria/headlessui` adds `Label`, `Separator`, `Avatar`, `Progress` and `VisuallyHidden`, bringing the exported set to twenty-five component groups.

## 18.2.32 (Aug 25, 2026)

- Fix: resolve `@plumeria/headlessui` under Node's ESM loader by emitting relative exports with file extensions, and drop the redundant `classStyle` declarations on the six `Arrow` components. `@plumeria/inspector` no longer depends on `@plumeria/headlessui`, which it never imported.

## 18.2.31 (Aug 24, 2026)

- Fix: allow any number as a `linear()` easing stop in `validate-values`, so generated spring and bounce curves that overshoot past 1 or dip below 0 are no longer reported. Leading-dot numbers such as `.5` are now reported in `linear()` and `cubic-bezier()`, as they already were everywhere else.

## 18.2.30 (Aug 24, 2026)

- Fix: accept CSS variables in individual `cubic-bezier()` and `linear()` arguments, and stop `text-decoration-line` from accepting arbitrary tokens in `validate-values`.

## 18.2.29 (Aug 23, 2026)

- Fix: support nested CSS variables while rejecting malformed variables and invalid function values in `validate-values`.

## 18.2.28 (Aug 22, 2026)

- Update: the package now says on npm what it does. `migrate --from css-modules` is the reason most people reach for it, and neither the description nor the keywords named CSS Modules at all.

## 18.2.27 (Aug 22, 2026)

- Update: `migrate --from css-modules` converts several selector shapes it used to report. A compound class rides on the class written last, a chain of three or more classes becomes one marker per level with each gated by the one above it, a bare tag under a class takes a key of its own that the consumer rewrite attaches to the markup it can see — a child combinator taking a different key from a descendant one, and reaching one level rather than any — and an attribute selector or a `:global` ancestor becomes an `:is()` selector key.

- Update: the styling prop is written in stylesheet order rather than in the order the class list carried, a `composes` expansion included, because a class list has no order of its own in CSS. Reads of two stylesheets keep the slots they were given, since which of them the bundler puts first is not a fact one file holds.

- Fix: the migration no longer writes a call site it cannot answer for. A class a rule was refused for, and a pair whose order Plumeria's rank settles against the one CSS gives it — a declaration under an at-rule, or further down the shorthand graph, outranks one written after it — are reported and the stylesheet is held whole: nothing written and no consumer moved, so a later run converts it once the rule named in the report is dealt with.

## 18.2.26 (Aug 21, 2026)

- Fix: two components declared in one file that receive a style through the same prop name shared one lookup table, so the second rendered with the first one's keys and reached the element with no class at all. Each component now reads the table it owns, in the bundler plugins and in the generated stylesheet alike.

- Fix: a style function's parameter default was read as neither a default nor a name, so `(c = 'red') => ({ color: c })` produced an empty class even when an argument was passed. A default now compiles to the CSS variable's fallback, so `box()` and `box('blue')` share one class and only the second writes an inline style.

- Fix: a style function that takes no parameter resolved to nothing when it was called, so `() => ({ color: 'red' })` left the styling prop off the element entirely. It now compiles to the class its static equivalent would.

- Fix: a style key that is only digits was dropped without a word. `css.create({ 1: { color: 'red' } })` is now reported, the way `@plumeria/no-invalid-selector` already reported it; a quoted `'1'` and a name carrying digits are unaffected.

- Fix: a style key holding a quote or a backslash was written into the run-time lookup table unescaped, which made the compiled module invalid JavaScript.

- Fix: `css.use()` with no arguments, and `css.use()` on a style that cannot be resolved, survived into the output after the `@plumeria/core` import had already been removed, leaving a module that throws on load. The first compiles to an empty class and the second is reported.

- Fix: `css.keyframes()` with no argument aborted the transform with an internal error instead of being skipped, the way `create()` and `viewTransition()` already are.

- Update: the style prop table is read by the owning component's key rather than scanned, so a project with many components generates its stylesheet faster — 44ms against 83ms on a 400-component benchmark.

## 18.2.25 (Aug 19, 2026)

Update dependencies

## 18.2.24 (Aug 18, 2026)

- Fix: `migrate --from css-modules` overwrote a `*.styles.ts` that was already there without reporting it. A stylesheet whose target exists is now reported as `target-exists` and left alone, the way the export already treats an existing `*.module.css`, and its consumers keep the import they had rather than being pointed at a file that was never written.

- Fix: `migrate --from css-modules` left a style read with a run-time key spelling the stylesheet import it had just renamed, so `s[name]` survived as an unbound identifier. The read now carries the generated binding.

- Fix: `migrate --from plumeria` folded a style key named by a constant only inside a composition array, so `classStyle={styles[VARIANT]}` kept the constant while the import that carried it was retired. A lone call site folds the same way.

## 18.2.23 (Aug 18, 2026)

- Fix: `migrate --from css-modules` drops the pixel guard the export put around a function style argument, so `styles.box(width)` comes back as it was written rather than carrying a `typeof` test the custom property no longer needs. Left in, it was wrapped in another guard the next time the project was exported and the file stopped compiling, so a project with a function style in it could be adopted back but never exported again.

- The round trip closes: a project exports, adopts back, and exports again, with each direction reaching a fixed point on its second pass.

## 18.2.22 (Aug 18, 2026)

- Fix: `migrate --from plumeria` reproduces the rank a declaration is given in Plumeria — one step per shorthand covering the property, one more under an at-rule — which settles the pair rather than the order it was written in. It orders the rules and the declarations inside them, so a base longhand still outranks a shorthand set under a media query.

- Fix: `migrate --from plumeria` recognises two properties that only partly overlap — `borderColor` against `borderTop` — as sharing ground, so the order the call site composes them in is carried into the stylesheet instead of being read as unrelated. A pair that both covers and partly overlaps keeps both answers, through a class that carries only the crossing declarations.

- Fix: `migrate --from plumeria` writes a narrower condition after the one it implies, so a `@media (min-width: 900px)` rule still wins where a `@media (min-width: 600px)` rule also matches.

- Fix: `migrate --from plumeria` folds a composition whose members come from separate modules into a single class in the first of them. Two stylesheets have no order that reaches both, and a fold puts the members back under one that does.

- Fix: `migrate --from plumeria` carries the unit Plumeria would have added into an argument reaching a function style through a custom property, so `styles.box(100)` is still `100px` after the export.

- Fix: `migrate --from css-modules` finds a module the same way wherever it looks, so a style read as a value and a function style call are both restored in a file whose stylesheet sits beside it.

## 18.2.21 (Aug 18, 2026)

- Feat: `migrate --from plumeria` resolves a style read with a key named by a constant — `styles[size]` where `size` is a `const` holding a string, in the same file or imported from another — to the class it names instead of reporting it, and removes a constant left naming nothing with it.

- Fix: `migrate --from css-modules` writes a restored read with the name the import carries, so a composed array, a `css.use` call, and a local holding a style survive a file whose module was renamed on the way back.

## 18.2.20 (Aug 18, 2026)

- Fix: `migrate --from plumeria` reproduces the order a `classStyle` array composes in, by ordering the generated rules to satisfy every call site, collapsing an unconditional array into one class that `composes` its members, and giving a call site that still disagrees an override class carrying only the disputed declarations.

- Fix: `migrate --from plumeria` leaves a file the plan cannot export in Plumeria together with every file it reads definitions from, so a partial migration no longer leaves source that does not compile.

- Fix: `migrate --from plumeria` converts negative values, `css.use`, a token read outside a style, a style arriving through a prop, and a `classStyle` on an element that already carries `className`, instead of reporting them or rewriting them by halves.

- Fix: `migrate --from plumeria` writes the generated import with the other imports rather than where the `css.create` stood, and replaces the block appended to `global.css` on a re-run instead of appending it again.

- Fix: `migrate --from css-modules` points a consumer at where the module actually landed, restores a composed array, a `css.use` call, and a function style call, and keeps one name per module when a file reads several.

- Fix: `migrate --from plumeria` reports a style read with a computed key rather than exporting it, because the class it names is not known until it runs.

## 18.2.19 (Aug 17, 2026)

- Feat: `npx @plumeria/codemod migrate --from plumeria` exports `css.create` definitions to CSS Modules, writes global styles (`createTheme`, `keyframes`, `viewTransition`) to `src/styles/global.css`, and rewrites consumers to use `className`.

- Fix: import specifiers are resolved through `tsconfig.json` `paths`, directory `index` files, and filenames that carry a dot, so a definition reached under an alias is found instead of reported as dynamic.

- Feat: `css.createStatic` values imported from another file are inlined into the generated CSS, and the import is removed only when nothing outside the exported styles still reads it.

- Feat: `css.marker` and `css.extended` are expanded into the custom property and the `@container style()` rule they compile to.

- Feat: several `css.create` calls in one file are written to one stylesheet, renaming a key an earlier call already claimed and repointing its usages.

- Feat: a file that only defines styles is left untouched and its consumers are pointed at the generated `*.module.css`, matching how `--from css-modules` leaves the original stylesheet in place.

## 18.2.18 (Aug 16, 2026)

- Update: groundwork for `npx @plumeria/codemod migrate --from plumeria`.
Note: the command is usable from 18.2.19.

## 18.2.17 (Aug 16, 2026)

- Update: README.md and documentation describe using `--dry-run` to preview a CSS Modules migration without writing files.

## 18.2.16 (Aug 16, 2026)

- Update: README.md separates the rules enabled by the recommended config from optional property-policy and border-expansion rules.

## 18.2.15 (Aug 16, 2026)

- Feat: two states that can hold at once, such as `:hover` and `:focus`, now settle their intersection by composition order. The atom from the style written further right in `classStyle` receives one more `:not(#\#)` and becomes a class of its own, so reversing the array reverses the winner and the module the bundler reached first no longer decides. Only a pair that is otherwise indistinguishable is weighted; a differing at-rule, shorthand depth or selector specificity is left alone, and an explicit compound such as `:hover:focus` stays above the weighting.

- Feat: `no-order-dependent-overlap` also reports two states written in one style that can match at the same time and set the same property, including two states on one pseudo-element such as `:hover::before` and `:focus::before`. Mutually exclusive states, differing pseudo-elements and pairs already ranked by specificity are left alone. Report only, no suggestion.

## 18.2.14 (Aug 15, 2026)

- Fix: ESLint rules now check properties inside function style keys, including unused keys, validation, sorting, formatting, and shorthand expansion.

## 18.2.13 (Aug 15, 2026)

- Fix: a function key on a style imported from another file is compiled instead of silently dropped, in the transform and in the generated CSS alike.

- Fix: an imported style resolves the constants, `createStatic` and `createTheme` values of the file that declares it; both function keys and static keys lost those declarations before.

## 18.2.12 (Aug 14, 2026)

- Fix: `expand-border-shorthands` expands a `var()` or a template-literal expression that stands as one token, assigning it to the component the other tokens leave open; such a value was reported as unsplittable.

- Fix: the expansion writes `currentColor` for an omitted color instead of `currentcolor`, which `validate-values` rejected, and `validate-values` now lists `currentColor` as a `borderColor` keyword.

## 18.2.11 (Aug 13, 2026)

- Fix: `no-order-dependent-overlap` also reports two conditions in one style where one provably matches a subset of the other and the narrower one is written first. Only a single numeric `min-` or `max-` range on one axis is compared; the swap is offered as a suggestion.

- Fix: `@plumeria/utils` places a conditional at-rule after every condition that contains it while optimizing, so the narrower condition wins everywhere both apply.

- Fix: `zss-engine@2.5.0` reads a condition as the interval it matches, so implication is recognized across `min-`/`max-` prefixes, comparison and two-sided forms, and `and` chains, on `width`, `height`, `inline-size` and `block-size`, for `@container` alongside `@media`.

Note: two conditions that overlap without either containing the other, such as `600px`–`900px` against `700px`–`1000px`, are still decided by source order.

## 18.2.10 (Aug 13, 2026)

- Feat: `@plumeria/eslint-plugin` adds `expand-border-shorthands`, a fixable rule that expands the eleven border bundles (`border`, `borderTop`, `borderBlock`, …) into their width, style and color declarations, writing each component's initial value where one was omitted. A value that cannot be split, such as `var(--edge)` or `inherit`, is reported without a fix. Not part of `recommended`.

## 18.2.9 (Aug 13, 2026)

- Fix: `@plumeria/compiler` sorts the file list it globs, so the stylesheet is emitted in the same order on every machine. The scan pass is sorted as well.

- Feat: `@plumeria/eslint-plugin` adds `no-physical-properties` and `no-logical-properties`, which keep a project on one spelling of the properties that carry both a logical and a physical name. `{ sizes }`, `false` by default, extends them to `width`, `height`, their `min`/`max` forms, `overflow-x` and `overflow-y`. Neither is part of `recommended`.

## 18.2.8 (Aug 13, 2026)

- Feat: `@plumeria/eslint-plugin` adds `no-order-dependent-overlap`, which reports two properties written in one style that overlap while neither one outranks the other: one property under its logical and its physical name, or two shorthands that cross, such as `borderTop` beside `borderBlockWidth`. Suggestions only, no autofix. `warn` in `recommended`.

- Fix: `zss-engine@2.4.3` registers `corner-shape` and the eight corner longhands it sets, which carried no depth at all, and exports the shorthand graph the rule ranks pairs from.

Note: the corner longhands now receive one `:not(#\#)` where they received none. Class names are unaffected.

## 18.2.7 (Aug 12, 2026)

- Fix: `@plumeria/core` exposes `overflowInline` instead of `overflowBlockX` — the logical counterpart of `overflow-x` is `overflow-inline`, and CSS has no `overflow-block-x`.

- Fix: `zss-engine@2.4.2` aligns the shorthand graph with the logical property groups: the physical edges now sit below the axis shorthand that sets them across `margin`, `padding`, `inset`, `scroll-margin`, `scroll-padding` and the `border` axes, `overflow` and `overscroll-behavior` gain their missing logical longhands, and `containIntrinsicSize`, `positionTry`, `marker`, `cue`, `pause` and `rest` are registered as shorthands.

Note: these depths decide how many `:not(#\#)` selectors an atomic class receives, so the generated stylesheet changes for the properties listed above. Class names are unaffected.

## 18.2.6 (Aug 12, 2026)

- Fix: `@plumeria/utils` gives a nested selector inside a conditional rule both the nested and the condition depth, so `@media { ':hover': ... }` outranks a bare `':hover'` regardless of stylesheet order. Custom properties stay exempt and receive no depth.

- Fix: `@plumeria/utils` moves conditional at-rules (`@media`, `@container`, `@supports`, `@layer`, `@scope`) after base rules while optimizing, so a conditional declaration wins over a base declaration of equal specificity. `@keyframes` is left where it is.

## 18.2.5 (Aug 12, 2026)

- Fix: `@plumeria/utils` preserves shorthand and longhand declarations as independent atoms, and merges identical selectors and at-rules without reordering them during optimization.

- Fix: `@plumeria/turbopack-loader` optimizes its accumulated development virtual stylesheet, so duplicate selectors and at-rules are merged consistently.

- Fix: `zss-engine@2.4.1` removes the override-longhand behavior: a longhand written above a shorthand is no longer crushed by it, and declarations merge the same way regardless of order. No effect under the ESLint `recommended` rules.

- Fix: logical longhand properties receive specificity from their depth in the shorthand graph — `padding-block-start` gets two `:not(#\#)` selectors in base styles and three inside conditional rules.

- Update: base and conditional priority is controlled by specificity instead of moving media queries to the end of the stylesheet, so development and production behave the same.

## 18.2.4 (Aug 11, 2026)

- Fix: drop the asterisk wildcard from style prop attribution. A prop now counts as applied only inside the component that received it, so a component that merely forwards a same-named prop fails the never-applied check instead of slipping past it.

## 18.2.3 (Aug 11, 2026)

- Fix: a style prop that is never applied fails the build instead of silently dropping the style. `classStyle={[styles.base, cond && styleArray]}` and `classStyle={cond ? styleArray : styles.base}` now compile: the styles a prop's call sites pass are carried through the condition, and a closed gate leaves the surrounding styles in place.

## 18.2.2 (Aug 9, 2026)

- Update: dependencies
- Update: README.md

## 18.2.1 (Aug 7, 2026)

- Feat: migrate a CSS Modules stylesheet with `migrate --from css-modules`

## 18.2.0 (Aug 7, 2026)

- Feat: accept functional pseudo-classes in `css.marker` / `css.extended`
- The generated marker variable now carries a hash, so its name changes

## 18.1.9 (Aug 7, 2026)

- Keep a literal argument to a dynamic function key off the px fallback on a unitless property

## 18.1.8 (Aug 5, 2026)

- Update dependencies (postcss 8.5.25, GHSA-r28c-9q8g-f849)

## 18.1.7 (Aug 5, 2026)

- Update: README.md

## 18.1.6 (Aug 4, 2026)

- Update README.md
- Update: nextjs
- Fix: name the css variable of a dynamic function key after the declaration it resolves to, so two keys that share a parameter name no longer overwrite each other on one element
- Fix: set the variable for a parameter that only appears under a nested selector or an at-rule
- Fix: resolve a dynamic function key written inside a condition, instead of dropping the branch it belongs to
- Fix: read the named parameters of a destructured signature, and fold such an argument into the rule only when its value is written out in full
- Fix: report a dynamic function key that cannot reach the element, instead of emitting a call that throws at runtime


## 18.1.5 (Aug 3, 2026)

- Update README.md

## 18.1.4 (Aug 2, 2026)

- Fix: keep the virtual css id relative so a bundler cannot print the author's directories into the stylesheet it ships
- Fix: strip the annotation naming the virtual css from the emitted stylesheet on esbuild and Bun

## 18.1.3 (Aug 2, 2026)

- Update dependencies

## 18.1.2 (Aug 2, 2026)

- Fix: tell two bracket groups apart when one condition folds both into a lookup, a key both objects carry no longer answers with the later group's style
- Fix: number a bracket dimension's keys in a compound lookup, a key holding the `__` the compound key is joined with no longer blurs where one dimension ends

## 18.1.1 (Jul 31, 2026)

- Fix: merge the sources of a styling prop in the order they are written, an unconditional style placed after a condition no longer loses to it
- Fix: a condition placed after a bracket group is no longer overridden by that group

## 18.1.0 (Jul 30, 2026)

- Feat: accept a non-literal bracket key inside a condition, `enabled ? styles[variant] : styles.disabled` no longer fails to compile
- Feat: fold an argument's mutually exclusive branches into one lookup, so nesting no longer doubles the generated table per level
- Fix: emit CSS for a bracket group reached through a condition, `enabled && styles[variant]` produced no rules at all

## 18.0.1 (Jul 30, 2026)

- Fix: register prop styles for member expression JSX tags, `<svg.Logo classStyle={...} />` failed to compile
- Fix: resolve a component tag through the export graph so any chain depth lands on the module its leaf is declared in
- Fix: track namespace imports so `<Icons.Logo />` resolves through `import * as Icons`
- Perf: resolve the component key once per JSX element instead of once per attribute

## 18.0.0 (Jul 29, 2026)

- feat: add @plumeria/codemod for renaming the styling prop across a codebase
- fix: read styleProp in no-inline-object, it matched styleName only
- fix: name the configured prop in the css.use() dynamic style error
- break: rename the default styling prop from styleName to classStyle
- break: rename the @plumeria/core/style-name subpath to @plumeria/core/class-style
- break: rename the styleName prop on @plumeria/headlessui components to classStyle
- break: rename the no-inline-object messageId to noInlineObjectInStyleProp

## 17.0.1 (Jul 28, 2026)

- Fix: add contain autocomplete keywords size inline-size layout style paint in csstypes.d.ts
- Fix: fix contain include multiple keywords and single keyword in validate-values.ts

## 17.0.0 (Jul 28, 2026)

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

## 16.5.0 (Jul 26, 2026)

- fix: identifier replacement now skips non-reference positions
- feat: bracket conditional expressions with dynamic and literal keys
- fix: splitCssRules standalone comment handling
- refactor: remove dead code across compiler, turbopack-loader, and unplugin

## 16.4.2 (Jul 24, 2026)

- Fix: fix error occurring with dynamic props

## 16.4.1 (Jul 24, 2026)

- Fix: add orderMdeiaLast for development mode
- Fix: parser.ts remove dead code and utils/optimizer.ts add orderMediaLast and isMediaRule

## 16.4.0 (Jul 21, 2026)

- Fix: inspector to subpath architecture and remove production argument

## 16.3.0 (Jul 21, 2026)

- Fix: add StyleName to SVG Attributes in css.d.ts

## 16.2.12 (Jul 20, 2026)

- Feat: export getRootIdentifier
- Fix: throw an unknown function

## 16.2.11 (Jul 20, 2026)

- Fix: extend overrideLonghand scope to pseudo-selectors
- Fix: enable validate-pseudos rule for the plumerialint command

## 16.2.10 (Jul 18, 2026)

- Refactor: improve acquireLock (turbopack-loader)
- Fix: incremental generation HMR and initial startup in dev mode

## 16.2.9 (Jul 17, 2026)

- Update npm core README.md

## 16.2.8 (Jul 17, 2026)

- Update @rust-gear/glob to v1.1.0

## 16.2.7 (Jul 16, 2026)

- Perf: update dependencies code

## 16.2.6 (Jul 16, 2026)

- Fix: change index to key hash(classString) in parser.ts
- Fix: change x.index and entry.index to x.key and entry.key in compiler
- Fix: change the reverse edge to a safe implementation and switched the key from index to key also output the CSS prop on the parent side
- Fix: fix use function and export CSSProperties

## 16.2.5 (Jul 15, 2026)

- Fix: style-name-requires-imports rule add fix

## 16.2.4 (Jul 14, 2026)

- Fix bracket expansion

## 16.2.3 (Jul 14, 2026)

- Fix: add resolveExport
- Fix: add getFileDependencies and resolveExport
- Bump version 16.2.3
- Fix dependencies graph and re export
- Fix: remove warning in plumerialint

## 16.2.2 (Jul 13, 2026)

- Fix other css supported

## 16.2.1 (Jul 12, 2026)

- Feat parallel run oxlint for CLI

## 16.2.0 (Jul 12, 2026)

- Bump version 16.2.0 (add validate-pseudos eslint rule)
- Add validate-pseudos eslint rule

## 16.1.1 (Jul 12, 2026)
- inspector enable OIDC

## 16.1.0 (Jul 12, 2026)
- Add inspector package (Development Visualization Support Tool)

## 16.0.0 (Jul 12, 2026)

- Add support for dynamic props and update variants API to use optimized bracket syntax
- Feat dynamic props parsing and add helper types for component props
- Remove variants API and update StyleName types and export AtomicClassNameFor
- Add support for dynamic props compilation

## 15.1.3 (Jul 10, 2026)

- Support computed key in no-unknown-css-properties.ts

## 15.1.2 (Jul 10, 2026)

- Update dependencies
- turbopack-loader: Fix edge case in style recovery resolution
- turbopack-loader: Fix merging the className with a ternary expression

## 15.1.1 (Jul 10, 2026)

- unplugin: Fix edge case merging the className with a ternary expression


## 15.1.0 (Jul 6, 2026)

- Added operators for modulo, exponentiation, and bitwise operations, and modified the code to skip operators such as typeof

## 15.0.0 (Jul 5, 2026)

- Add 14 headless components and updates to switch them from a flat structure to a chained component format

## 14.2.1 (Jun 30, 2026)

- headlessui: refactor export in index.ts and sideEffects false in package.json

## 14.2.0 (Jun 28, 2026)

- Add headlessui package

## 14.1.2 (Jun 27, 2026)

- Fix type assertion
- Fix variants.ts dead code

## 14.1.1 (Jun 27, 2026)

- Added logic to check for and delete the lock file, restricted to the development environment
- Fix parallel write conflicts by serializing the operations

## 14.1.0 (Jun 26, 2026)

- turbopack-loader: outputs minimal atoms
- next-plugin: resets CSS during development startup
- Fix default and theme properties of createTheme to be string type
- Support basic arithmetic operations

## 14.0.0 (Jun 20, 2026)

- Enhance error handling for edge cases
- core: update README.md


## 13.2.3 (Jun 20, 2026)

- unplugin: Align the hash logic of createTheme with turbopack-loader

## 13.2.2 (Jun 19, 2026)

- compiler: Align the hash logic of createTheme with turbopack-loader
- Update dependencies in v13.2.2
- Remove regular expression logic

## 13.2.1 (Jun 15, 2026)

- Update keywords in package.json

## 13.2.0 (Jun 15, 2026)

- Fix type definitions and update
- Fix dynamic className and style attributes and cleanStaleThemeRules regex edge cases

## 13.1.5 (Jun 6, 2026)

- Fix types and add inline-object for variants to the rules in no-inline-object.ts

## 13.1.4 (Jun 6, 2026)

- Add funding and homepage in package.json

## 13.1.3 (Jun 6, 2026)

- Update dependencies
- Fix export in types.d.ts
- Move rollup plugin utils to dependencies

## 13.1.1 (Jun 3, 2026)

- Add ident type to the return function of variants

## 13.1.0 (Jun 2, 2026)

- Implementation type definition for IDE hover
- Fix HMR bug

## 13.0.2 (Jun 2, 2026)

- Fix add ReadonlyTheme in types.d.ts

## 13.0.1 (Jun 2, 2026)

- Fix add a colon to the regular expression
- Fix atomize createTheme

## 13.0.0 (Jun 2, 2026)

- Support new createTheme
- The createTheme API has been revamped
- Disabled in dev mode
- Support new createTheme and robust error handling

## 12.0.8 (May 30, 2026)

- Fix lightningcss target browser and fix resolver.ts

## 12.0.7 (May 30, 2026)

- Update dependencies
- Update package.json

## 12.0.6 (May 26, 2026)

- Update keywords in package.json
- Fix a bug in the ternary operator for function keys
- Optimize scanAll in parser.ts

## 12.0.5 (May 23, 2026)

- Fix path resolution and refactoring

## 12.0.3 (May 21, 2026)

- Improve csstypes.d.ts
- Improve validData.ts

## 12.0.2 (May 19, 2026)

- Register createStatic for value
- Fix correct identifier resolution
- Remove dev cache time

## 12.0.0 (May 18, 2026)

- Support for ESLint 8 has ended
- Update dependencies

## 11.2.1 (May 15, 2026)

- Reconfigured as no-invalid-selector

## 11.2.0 (May 15, 2026)

- Remove css.js
- Implementation to remove import statements

## 11.1.3 (May 10, 2026)

- Prevent theme conflicts and stabilize HMR

## 11.1.2 (May 9, 2026)

- Support shorthand syntax for key functions

## 11.1.0 (May 6, 2026)

- Add no-invalid-selector-nesting and no-mixed-styling-props
- Refactor and pass tests

## 11.0.2 (May 4, 2026)

- Feat implementation dynamic key multi arguments
- Feat function keys can now take multiple arguments

## 11.0.1 (May 4, 2026)

- Update package.json field
- Update import path ocne pack

## 11.0.0 (May 3, 2026)

- Add unplugin

## 10.5.3 (Apr 30, 2026)

- Fix windows path

## 10.5.2 (Apr 29, 2026)

- Implementation cache in sort-properties.ts

## 10.5.1 (Apr 28, 2026)

- Perf unknown-css-properties and validate-values

## 10.5.0 (Apr 27, 2026)

- Add no-inline-object-rule and format-properties sort-properties validate-values ​​to limit the scope to plumeria
- Fix corrected the writing logic to enable HMR for exported createTheme
- Refactor and update test covered

## 10.4.3 (Apr 26, 2026)

- Improve type-safety in csstypes.d.ts
- Improve to exclude objects from the value in validate-values.ts

## 10.4.2 (Apr 25, 2026)

- Perf StableString in csstypes.d.ts

## 10.4.1 (Apr 24, 2026)

- Update package.json and README.md

## 10.4.0 (Apr 23, 2026)

- Improve autocomplete in csstypes.d.ts
- Add 15 css properties in validate-values.ts

## 10.3.1 (Apr 20, 2026)

- Add keywords stylex

## 10.3.0 (Apr 18, 2026)

- Improve CSS type system with strictString and global values

## 10.2.3 (Apr 15, 2026)

- Update dependencies

## 10.2.2 (Apr 13, 2026)

- Update dependencies
- Refactor in types.d.ts and csstypes.d.ts

## 10.2.1 (Apr 11, 2026)

- Improve CSS property type definitions
- Add keyframes and viewTransition in no-unknown-css-properties rule

## 10.2.0 (Apr 10, 2026)

- Add rule no-unknown-css-properties

## 10.1.3 (Apr 8, 2026)

- Export type StyleName in css.d.ts

## 10.1.2 (Apr 7, 2026)

- Improve background type in csstype.d.ts
- Fix borderImage in validate-values.ts

## 10.1.1 (Apr 6, 2026)

- Add copyright attribution for Meta's StyleX to csstype.d.ts

## 10.1.0 (Apr 5, 2026)

- Fix: the speed of type definition completion

## 10.0.8 (Apr 5, 2026)

- Implementation on-demand structure

## 10.0.7 (Apr 4, 2026)

- Refactor types definition

## 10.0.6 (Apr 3, 2026)

- Update dependencies
- Refactoring and remove CreateStyle
- Remove unnecessary init process

## 10.0.4 (Apr 1, 2026)

- Update dependencies

## 10.0.2 (Mar 31, 2026)

- Css.use() only compiles static styles
- Static use() error handling
- Remove syntax error throw

## 10.0.1 (Mar 29, 2026)

- Patch bump
- Remove import css properties type
- Fix To use styleName you need to import core
- Parser.ts error handling

## 10.0.0 (Mar 27, 2026)

- StyleName prop has been implemented
- Added new type StyleName
- Add rule style-name-requires-import
- Bump major v10

## 9.1.2 (Mar 23, 2026)

- Update dependencies (zss-engine, @rust-gear/glob)

## 9.1.1 (Mar 22, 2026)

- Update nextjs dev dependencies

## 9.1.0 (Mar 21, 2026)

- The naming has been corrected to avoid conflicts with TS built-in types, specifically CreateReturnType
- Infinite loading, HMR unresponsive
- AppendFileSync has been migrated to writeFileSync while maintaining HMR smoothly

## 9.0.4 (Mar 18, 2026)

- Plugin quality improvement issue (#371)

## 9.0.3 (Mar 16, 2026)

- Filenames under lib changed to style

## 9.0.2 (Mar 15, 2026)

- No delete comments case format-properties.ts

## 9.0.0 (Mar 10, 2026)

- css.props to css.use (breaking change)

## 8.0.3 (Mar 9, 2026)

- @rust-gear/glob for file scanning and optimize scanAll caching and invocation frequency
- Migrate file scanning from fs.globSync to @rust-gear/glob and implement short-duration caching for scanAll

## 8.0.2 (Mar 7, 2026)

- Fix first line comment out error

## 8.0.1 (Mar 4, 2026)

- Reset timing is now consolidated to when the server is shut down normally
- Fix: css reset overworking in edge cases eg: when opened in a separate tab

## 8.0.0 (Mar 4, 2026)

- Vendor prefix values ​​have been removed from types
- FontSizeAdjust support from-font value

## 7.6.1 (Feb 28, 2026)

- Plumerialint add format-properties rule

## 7.6.0 (Feb 28, 2026)

- Add format-properties rule

## 7.5.5 (Feb 27, 2026)

- Hmr stabilization

## 7.5.4 (Feb 25, 2026)

- Sort-properties changed from warning about the impact range to warning about only that property

## 7.5.3 (Feb 25, 2026)

- New system color keyword has been excluded

## 7.5.2 (Feb 22, 2026)

- Improved memory and disk performance

## 7.5.1 (Feb 19, 2026)

- Removed core files end line

## 7.5.0 (Feb 18, 2026)

- Fix accumulation in development mode
- Optimizer minify for production only

## 7.4.2 (Feb 11, 2026)

- Description readme headling update

## 7.4.1 (Feb 11, 2026)

- Package description and css.d.ts update

## 7.4.0 (Feb 10, 2026)

- Exporting internal types is no longer supported

## 7.3.8 (Feb 6, 2026)

- Add sideEffect false

## 7.3.7 (Feb 6, 2026)

- Bump verion to 7.3.7
- Empty entry file add empty export

## 7.3.6 (Feb 6, 2026)

- Fix entry points and keyword

## 7.3.4 (Feb 4, 2026)

- Package.json files types/

## 7.3.3 (Feb 2, 2026)

- Add main module types file. support react-router and vite-vue and vite-svelte etc.

## 7.3.2 (Feb 2, 2026)

- Removed ContainerStyleQuery type

## 7.3.1 (Feb 1, 2026)

- Improved marker and extended types
- Marker selector merge use deepMerge

## 7.3.0 (Jan 31, 2026)

- There was a change in types: function was refactored to const and type.
- CreateTheme style gen has been ondemand

## 7.2.4 (Jan 29, 2026)

- Bump verion to 7.2.4

## 7.2.3 (Jan 29, 2026)

- Exposed api types and fixed type bugs

## 7.2.2 (Jan 29, 2026)

- Rollback 7.2.0

## 7.2.1 (Jan 29, 2026)

- Function changed to constant

## 7.2.0 (Jan 28, 2026)

- Impact scanAll argument
- Support default export and export api type and enable type module
- Use turbopack-loader in webpack mode
- Unused create sheets is removed
- Update scanAll and variants

## 7.1.2 (Jan 27, 2026)

- Fix variants optional revival

## 7.1.1 (Jan 26, 2026)

- Zss-engine v2.2.4 update

## 7.1.0 (Jan 26, 2026)

- Deep nesting support and optimized
- Update error function and all static
- Variants performance o(n^k) to o(n)
- Variant.ts processVariants

## 7.0.1 (Jan 20, 2026)

- Readme add no-combinator rule

## 7.0.0 (Jan 19, 2026)

- Minor refactoring for major changes
- New api marker and extended

## 6.3.2 (Jan 18, 2026)

- Variants changed arguments from optional to required
- Bit expression changed to sum of products

## 6.3.1 (Jan 16, 2026)

- Variants objects now disappear
- Fix: issue where keyframes were not inlined in edge cases such as cross-files

## 6.3.0 (Jan 14, 2026)

- Fix createTheme export HMR logic and compiling

## 6.2.1 (Jan 12, 2026)

- CreateStatic and createTheme expand even with export

## 6.2.0 (Jan 11, 2026)

- Fix: missing hashMap value for styles
- Treat pseudos as atomic, combinators are semantic

## 6.1.2 (Jan 10, 2026)

- Support namespace import and named export

## 6.1.1 (Jan 10, 2026)

- The timing of local tables and import tables is handled in the same process with scanAll

## 6.1.0 (Jan 9, 2026)

- Support namespace import
- Removed x api, I'll use React inline style from now on

## 6.0.2 (Jan 9, 2026)

- Hmr and atom output improvements

## 6.0.1 (Jan 9, 2026)

- Fix Patch 6.0.1 conditional style merging

## 6.0.0 (Jan 8, 2026)

- By creating an intermediate table, the create hash map has completely disappeared.
- With the implementation of the variant API, static "create" and "props" no longer work at runtime.
- This makes compiling build-only
- Added variants and create tables, the loader will completely wipe them when collected and extracted.

## 5.0.1 (Jan 6, 2026)

- Fix: HMR restoring from the cache table failed.

## 5.0.0 (Jan 6, 2026)

- The core is now ESM-only, and no longer supports cjs syntax calls.
