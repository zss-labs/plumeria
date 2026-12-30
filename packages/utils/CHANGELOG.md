# @plumeria/utils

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

- 00c2f01: Bump version to 22.19.0

## 22.18.0

### Minor Changes

- 67ab8f7: Bump version to 22.18.0

## 22.17.0

### Minor Changes

- acecbe6: - Perf: Scan the project once instead of twice for each file transformed in development.

## 22.16.0

### Minor Changes

- b02bb96: - Fix: Use the default of a dynamic style when its argument is omitted or `undefined`, even inside an element that sets the same style.
  - Fix: Keep that default beside a written unit such as `${size}px`.
  - Fix: Report a dynamic style passed to `css.use()` through a prop when the call relies only on its defaults.
  - Fix: Decode escapes in a string passed to a dynamic style.
  - Fix: Keep the axis arguments of `rotate3d()` unitless.
  - Fix: Write a valid CSS variable for a parameter whose name contains `$`.
  - Fix: Apply a custom `styleProp` to `styled` components on every compile and during Vite hot updates.
  - Fix: Apply `withoutLogicalProperties` and `withoutPhysicalProperties` to styles written above the import or wrapped in parentheses, `as const` or `satisfies`.
  - Perf: Skip the `undefined` check for arithmetic arguments such as `n * 2`.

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

- 067c7ce: Bump version to 22.7.6

## 22.7.5

### Patch Changes

- 927afdd: - Fix: Skip build and dist only at the project root, so source files in nested build and dist directories are scanned.
  - Fix: Collect the shared stylesheet in Vite and Next.js by the same rule as the scan.
  - Fix: Match the scan exclusions against paths inside the project in the TypeScript implementation too.
  - Fix: Add a custom exclude to the default exclusions in the Turbopack loader instead of replacing them.

## 22.7.4

### Patch Changes

- ed96d12: - Perf: Pass a style array to a component as one key per element instead of a key for every combination.
  - Fix: Read a received style prop and its gate once per use when the prop holds an array.
  - Fix: Expose the array slot of a prop entry to scanAll.
  - Fix: Invalidate a receiver in Vite when the same key moves to another slot.
  - Fix: Scan a project whose path passes through a directory named build, dist or node_modules.

## 22.7.3

### Patch Changes

- aa45302: - Perf: Build each lookup table once per module instead of on every render.
  - Perf: Read the classes of a keyed relay from cached tables instead of choosing among branches.
  - Perf: Hold the index of a relay in a module variable instead of an arrow call.
  - Fix: Quote a **proto** key in the table of a keyed relay so the output parses.

## 22.7.2

### Patch Changes

- 9504c48: Bump version to 22.7.2

## 22.7.1

### Patch Changes

- d79fcfa: Bump version to 22.7.1

## 22.7.0

### Minor Changes

- ff9b990: - Feat: Compare styles composed in one css.use() call in no-order-dependent-overlap.
  - Feat: Compare styles a component receives through props with its own styles, and two received props passed by one call, in no-order-dependent-overlap.
  - Feat: Add includePropStyles to scanAll to return each prop entry's style, call site, guards and key choices.
  - Fix: Pass a const alias of a css.create style to a component through the styling prop instead of compiling it to className.
  - Fix: Treat border-image as a longhand of border.
  - Update: Turn off expand-border-shorthands in the build lint and leave border unexpanded.
  - Update: Bump zss-engine to 3.6.1.

## 22.6.1

### Patch Changes

- fb96adc: Bump version to 22.6.1

## 22.6.0

### Minor Changes

- 20afa9c: - Feat: Normalize each declaration through Lightning CSS before naming its atomic class, so equal values share one class.
  - Feat: Reject !important at build time.
  - Feat: Add the no-use-important rule to the ESLint plugin and enable it as an error in the recommended config.
  - Update: Pin lightningcss to 1.33.0 in @plumeria/utils to match the compiler.
  - Update: Bump zss-engine to 3.6.0.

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

- 4c7b121: - Perf: Keep sibling sx lookup tables off a known receiver that is never passed the style prop.
  - Perf: Skip the native needsCompile call for a source that contains neither @plumeria/ nor the style prop.

## 22.4.2

### Patch Changes

- 4efe3f9: Bump version to 22.4.2

## 22.4.1

### Patch Changes

- 2bee8c2: - Perf: Merge complementary branches on a stable condition into one class.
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

## 22.4.0

### Minor Changes

- 49bf156: Bump version to 22.4.0

## 22.3.4

### Patch Changes

- 594b324: - Update: Leave className and style written beside sx in place, so an attribute added after them overrides them, instead of merging them.
  - Fix: Write a generated attribute that collides with a written one as a spread with a string key, so the output has no duplicate JSX attributes.
  - Update: Let the className and style passed to a styled component win over the generated ones.
  - Refactor: Take the style prop of a styled component from the element props that core declares.
  - Feat: Report className and style passed to a styled component in no-mixed-styling-props, including one imported from another module.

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

- cd31419: - Feat: Add styled components from @plumeria/react, compiled to the sx prop
  - Feat: Lint styled objects in eslint-plugin rules
  - Fix: Evaluate each dynamic style argument once in source order
  - Fix: Read each sx element and received style once
  - Fix: Reject a spread or a computed key in a named argument
  - Fix: Cap styled inheritance at 16 levels
  - Fix: Support at-rules and starting-style in eslint-plugin

## 22.2.5

### Patch Changes

- ae33979: Bump version to 22.2.5

## 22.2.4

### Patch Changes

- 2861ec6: - Perf: Resolve conflicting styles with one priority chain per property instead of a table over every combination of conditions.
  - Perf: Omit the null prototype from decision tables whose keys only come from the compiler.
  - Fix: Evaluate each condition once and in argument order when it feeds several chains.
  - Fix: Read the gate of a ternary nested inside `&&` once.
  - Fix: Fall back past unregistered keys such as `constructor` and keep a variant named `__proto__` in lookup tables.

## 22.2.3

### Patch Changes

- db2ffbf: Bump version to 22.2.3

## 22.2.2

### Patch Changes

- cafc969: - Perf: Emit static class names as JSX string attributes.

## 22.2.1

### Patch Changes

- 001350b: Bump version to 22.2.1

## 22.2.0

### Minor Changes

- a53916a: Bump version to 22.2.0

## 22.1.2

### Patch Changes

- 6b661b7: Bump version to 22.1.2

## 22.1.1

### Patch Changes

- f90bec1: - Update: set the author to zss-labs in package.json

## 22.1.0

### Minor Changes

- 32731ff: Bump version to 22.1.0

## 22.0.16

### Patch Changes

- 48f510a: Bump version to 22.0.16

## 22.0.15

### Patch Changes

- a00ffdb: Bump version to 22.0.15

## 22.0.14

### Patch Changes

- 186f778: - Fix: serve one shared stylesheet compiled from the project files when it loads in Vite, Rollup, Rolldown, Farm, esbuild and Bun builds, so media queries from different modules are ordered together and the bundler hashes and processes the CSS it ships.
  - Fix: point a webpack or rspack production build at one stylesheet rebuilt after every module, and restore each module's CSS from the cached build info so a cached build keeps its styles.
  - Fix: stop a build with an error when a module whose styles go into the shared stylesheet is outside the project root, under `node_modules` or `dist`, or has no file on disk, instead of shipping its classes without their CSS.
  - Fix: stop forcing `build.cssCodeSplit` off in Vite so the app's own CSS follows Vite's default splitting.
  - Fix: read the build mode from the config Farm passes to the compiler hook so a production build is not switched back to development.
  - Fix: reject a lone surrogate in a style value string in `@plumeria/compiler` instead of silently dropping the rule, as keys and template strings already were.
  - Fix: reject lone surrogate strings in style keys, values and templates in `@plumeria/utils`, with the same error as the compiler.
  - Feat: expose `globFiles` from `@plumeria/compiler` to list the project files as absolute paths.

## 22.0.13

### Patch Changes

- 3a51d2a: Bump version to 22.0.13

## 22.0.12

### Patch Changes

- d1f4e7b: Bump version to 22.0.12

## 22.0.11

### Patch Changes

- 624294a: Bump version to 22.0.11

## 22.0.10

### Patch Changes

- b902845: Bump version to 22.0.10

## 22.0.9

### Patch Changes

- 34134e9: - Fix: reject inline style objects passed to `sx` or `css.use()` instead of dropping them
  - Update: split the Claude Code plugin skill into reference files, so SKILL.md loads 15KB instead of 46KB

## 22.0.8

### Patch Changes

- 6f46d7f: Bump version to 22.0.8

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

- a0aebf5: Bump version to 22.0.4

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

- 40fb1e0: - Fix: a style passed to a component that React's `lazy` loads is handed to the export its `import()` names, as in `lazy(() => import('./Card'))` or `lazy(() => import('./Card').then((m) => ({ default: m.Card })))`, instead of being resolved to a `className` the component never reads
  - Fix: only a `lazy` imported from `react`, including `React.lazy` and a renamed import, is read this way, and a loader or pick written as a block is read like one written as an expression
  - Fix: the module a lazy component loads is a dependency of the file that loads it, so a change to that module, or the module appearing later, rescans the call site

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

## 21.2.3

### Patch Changes

- 1f5ad12: - Fix: a `css.createStatic` or `css.createTheme` key read by number, such as `blue[500]`, compiles like `blue['500']`, instead of dropping the declaration without an error in a style imported from another file or in `css.keyframes`, and instead of stopping the build in a template literal, a computed key or the module that defines it
  - Fix: a key read through a const, such as `blue[k]` after `const k = '500'`, compiles like the quoted key in a style imported from another file and in the module that defines it
  - Fix: the lint rules that read a static value, such as `validate-at-rules`, check `[bp[500]]` as they check `[bp['500']]`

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

- fb82771: - Feat: a package can share its Plumeria definitions as source: when its `exports` point a `plumeria` condition at its TypeScript files, as in `"plumeria": "./src/index.ts"`, an app that lists it in its dependencies reads the definitions it exports, such as `css.createStatic` values, `css.create` styles and `css.keyframes` names, as it reads a local module, including subpath and pattern exports and packages linked from a pnpm store
  - Feat: `@plumeria/wind` provides the Tailwind CSS v4.3.3 design tokens, such as the color palettes, spacing, type scale, radius, shadows and animations, as `css.createStatic` values; each value is compiled into the styles that read it, so the package adds nothing to the bundle
  - Feat: a definition read by name through a namespace import, such as `tokens.blue[500]` after `import * as tokens from './tokens'`, compiles as it does through `import { blue }`; a string key, destructuring, a rest element or the namespace passed as a whole still stops the build and asks for a named import
  - Fix: an import whose names are all compiled away, such as a `css.createStatic` import read only inside `css.create`, is removed from the output, so the bundler no longer resolves or loads that module; an import still read at runtime, rendered as a component or re-exported is kept
  - Fix: reading a module's exports before the first project scan, as `resolveExport` and `resolveExportValue` can, no longer leaves that module out of the scan
  - Fix: `no-combinator` checks only the `css.createStatic` values that start with `:` or `[`, the ones that become a selector when used as a key, so a value with spaces, such as a shadow or a font stack, is no longer reported
  - Update: `no-unknown-css-properties` accepts `fit-tolerance`, `min-size` and `max-size`, from the latest MDN and webref data

## 21.1.8

### Patch Changes

- de2791a: Bump version to 21.1.8

## 21.1.7

### Patch Changes

- 0f80855: Bump version to 21.1.7

## 21.1.6

### Patch Changes

- b94dcc8: - Fix: a dynamic style parameter inside a color, filter or scale function, such as `hsl()`, `brightness()` or `scaleX()`, no longer gets a `px` unit

## 21.1.5

### Patch Changes

- 17a242d: Bump version to 21.1.5

## 21.1.4

### Patch Changes

- f26493b: Bump version to 21.1.4

## 21.1.3

### Patch Changes

- 2bf6c80: - Update: Move repository links to the zss-labs organization

## 21.1.2

### Patch Changes

- f8bd21e: - Fix: a received style can be composed onto a component the build never scans, such as a `@plumeria/headlessui` part, with `classStyle={[styles.base, classStyle]}` instead of failing the build
  - Fix: passing a received style to a component that declares the style prop fails the build at that attribute, even when the same style is also applied to an element, instead of the style being silently dropped
  - Fix: `no-style-prop-relay` reports a received style passed to a component that declares the style prop, the same case the build stops at, including a component imported from another file
  - Fix: `no-order-dependent-overlap` no longer reports selectors that cannot match at the same time: the same attribute with different values, `:not([attr])` with `[attr=...]`, `:user-valid` with `:user-invalid`, `:playing` with `:paused`, `:dir(ltr)` with `:dir(rtl)`, and odd with even `:nth-*()`
  - Fix: `no-style-prop-relay` reports a file the editor opens under a path that differs from the real one, such as a different letter case on macOS
  - Update: Next.js in `@plumeria/next-plugin` devDependencies to 16.4.2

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

- df92992: - Fix: `next dev` keeps one more previous generation of rules, so a rule is not dropped when edits arrive before every module has updated
  - Fix: `compileCSS` no longer fails when a file is deleted while the project is being compiled, such as during a branch switch

## 19.14.1

### Patch Changes

- 28cb676: Bump version to 19.14.1

## 19.14.0

### Minor Changes

- 4ef2f4d: Bump version to 19.14.0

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

- 8b7fc9e: Bump version to 19.12.1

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

- 2dbd3fc: - Read selector names as CSS identifiers when computing specificity, so `of` in `:nth-child()` is read when `.`, `#` or `:` follows it directly (`2 of.a`) and when escaped (`o\66`)
  - Count escaped pseudo-class names such as `:\69s()` and `:nth-chil\64()`
  - Count type selectors that start with a non-ASCII character

## 19.8.0

### Minor Changes

- 2cdf7b8: - Compute specificity in one pass, and stop counting comments in selector keys
  - Read `OF` in `:nth-child()` in any case
  - Allow `:not()` inside `:not()`, and stop the build on a key nested deeper than 16 levels or holding a stray quote
  - `no-invalid-selector` reports a key nested deeper than 16 levels or holding a stray quote

## 19.7.0

### Minor Changes

- 6f4fa61: - Reject a functional pseudo-class nested inside one of the same name at any depth, such as `:where(:where(.a), .b)`, and stop the build with a message naming the function and the key
  - `no-invalid-selector` reports same-name nesting and flattens it with a fix when the nested call is a whole argument; `:not()` and other shapes are reported without a fix
  - Find a style prop attribute that follows a JSX closing tag on the same line after `${`, a spread, or a division
  - Count a CSS hex escape such as `\31 ` as part of the name when ordering rules by specificity, instead of as an extra element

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

- 0f3ea0f: - `@plumeria/compiler` is now written in Rust with napi-rs. One native module scans the project, transforms each file, compiles the production sheet and minifies it with lightningcss, and replaces the TypeScript compiler built on `@swc/core`, `@rust-gear/glob`, `zss-engine`, `postcss` and `lightningcss`. Prebuilt binaries ship for macOS, Linux (glibc, musl and armv7), Windows, Android, FreeBSD and `wasm32-wasi`, and the package requires Node.js 20 or later
  - `@plumeria/turbopack-loader`, `@plumeria/unplugin` and `@plumeria/eslint-plugin` scan, transform and resolve through `@plumeria/compiler` instead of `@plumeria/utils`
  - `@plumeria/compiler` also exports `transformSource`, `scanAll`, `optimizer`, `needsCompile`, `resolvePropertyPolicy`, `resolveImportPath`, `resolveExport`, `resolveExportValue`, `getStyleRecords`, `themeHashOf`, `createTheme` and `DEFAULT_STYLE_PROP`
  - `@plumeria/utils` keeps the TypeScript implementation and adds `compileCSS`, the previous `@plumeria/compiler` entry point

## 19.4.0

### Minor Changes

- f97cb91: - `no-invalid-selector`, `validate-pseudos` and `validate-at-rules` resolve a computed key by following it back to where it is declared instead of asking the TypeScript type checker, so they check the same keys under ESLint and `plumerialint` and no longer need `projectService`. A key resolves when it is a `const` string, a member of a `const` object or a `css.createStatic` object, or an import of one of these; `as const`, `satisfies` and type annotations make no difference
  - `validate-pseudos` and `validate-at-rules` report as warnings, like `validate-values`. `plumerialint` still stops the build on them
  - `@typescript-eslint/utils` is no longer a dependency of `@plumeria/eslint-plugin`
  - `@plumeria/utils` adds `resolveExportValue`, which reads the value an export holds, following re-exports, imports and `createStatic` objects

## 19.3.0

### Minor Changes

- aa5fc25: - Compile a file that writes the styling prop without importing `@plumeria/core`. The scan, the Turbopack and unplugin transforms, and the file condition `withPlumeria` hands to Turbopack used to skip every file that did not mention `@plumeria/core`, so a component handed `classStyle={styles.a}` from such a file received an empty class. They now also compile a file that writes the styling prop as a JSX attribute, and a lightweight reader keeps a mention in a comment, a string or JSX text from pulling a file in
  - `props-require-import` is renamed to `custom-props-require-import` and no longer reports the styling prop. It now reports a file without the `@plumeria/core` import that passes a `css.create` style to a component through any other prop, following the import to the file that defines the style, and its fix adds the import

## 19.2.16

### Patch Changes

- 225551a: - Name the expression behind a build-time resolution error and say how to fix it. Unknown style members, unresolvable identifiers and member expressions, template values, unary operands, unsupported binary operators and unsupported expression types now show the code that failed and what the build can read instead, and the `createTheme` selector error matches the wording the compiler already used
  - Add the file name to the dynamic style errors for a missing object argument and an unset parameter without a default
  - Show the source of a style value that cannot be resolved at build time, such as `t.missing` or `a ? 1 : 2`, instead of its syntax node type
  - Start every build error with `[plumeria]`. The turbopack-loader and unplugin transforms printed `Plumeria:` while the compiler printed `[plumeria]`, so the same error read differently in development and production builds

## 19.2.15

### Patch Changes

- 83fa450: - Reject a style value that cannot be known at build time instead of dropping it. A value the build could not resolve produced no declaration at all: the build succeeded, no warning was printed, and the element came out with an empty class, so the only way to notice was to look at the screen. `css.create`, `css.createStatic`, `css.createTheme`, `css.keyframes` and `css.viewTransition` now compare the keys they were given against the keys they resolved and fail on any that went missing, naming the property, the expression behind it, and the function form of `css.create` as the way to pass a value that is only known at runtime. This covers a call, a method chain, a constructor, a tagged template, a ternary and an array literal, whether written at the call site or behind a local `const`, as well as an identifier or member expression that resolves to nothing. Literals, locally resolvable constants, template literals built from them, spreads, computed keys, `null`, and style functions still compile as they did. A property is left unchecked in one situation only: something later in the same object replaced what it was given, either a second use of its key or a spread that carries that key. A property is only rejected where the style still uses it: a later property or a later spread writing the same key replaces it, and then the value it replaced is never looked at. That holds wherever the value was written — at the call site, behind a local `const`, inside a `const` an object spreads in, or in the object a style function returns, where a value that does not come from the parameter is rejected the same way while `width: w` compiles to a variable as it always did

## 19.2.14

### Patch Changes

- cc34f05: - Order the transform ahead of the framework plugins. The plugin declared `enforce: 'pre'`, which only wins against plugins that do not, so a framework plugin that also enforces pre and was listed first compiled the JSX away before Plumeria ever saw the style prop; the transform hook now declares its own `order: 'pre'`, and the Vite adapter keeps that order when it rewraps the hook. Solid was the visible case — the style prop produced no class and no CSS at all
  - Write the class attribute a non-React renderer reads. The style prop rewrite emitted `className`, which only reaches the DOM on renderers that alias it, so on Solid the class silently never landed and the CSS never applied; the Vite adapter now recognises a Solid build from its resolved plugins and writes `class` instead, under the same name it reads an existing attribute to merge with. Dynamic function keys keep their companion `style` attribute either way, and a React build is unchanged

## 19.2.13

### Patch Changes

- da08650: - Collect a module's imports from its body. Building the alias and import maps ran a full AST walk to reach declarations that can only appear at the top level; the transform now iterates the module body
  - Reuse the source buffer when splicing the replacements. Writing the transformed file encoded the source into a second buffer that the parse step had already built. On a 17 KB module with 26 imports and 240 top-level declarations the two together save about 170 µs, roughly 9% of the SWC parse of the same file; modules the size of the benchmark's fixtures are unchanged

## 19.2.12

### Patch Changes

- 85bb229: - Take a file's own table aliases from the scan's contribution index. Building the keyframes, view transition, create, theme, and static-create alias maps walked every key of the project-wide table and matched it against the file's path, once per table; the scan already records which keys each file contributed, and the transform and the compiler now read that index
  - Hand back the scanned tables that are only read by key as overlays. Every snapshot copied all of them entry by entry; only the tables a caller enumerates are copied now, and the rest sit on a prototype chain over the scanned table
  - Overlay a file's local values on the scanned static table. Resolving a dynamic style's parameters, a member expression's root identifier, and a file's local constants each rebuilt the project-wide static table to add a handful of entries
  - Read a compile pass's tables through one overlay. Each transform took its own copy of the scanned tables before layering the file's entries on top; a compile now layers over a base that is rebuilt only when the scan changes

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

- 5754269: - Scan a file again once an import that resolved to nothing names a real file. Deleting a module a component imports its styles from leaves the importer holding a specifier that resolves nowhere, and restoring the file only scanned the file itself, so the importer was never visited again: a style handed to a child through a prop stayed missing and the child kept rendering `className=""`. A scan that finds files it has not seen now revisits whatever was left holding an unresolved specifier

## 19.2.8

### Patch Changes

- c49a6ae: - Share a file's modification time across one scan while resolving exports. Resolving an export checks the file it names on disk, and a barrel re-exported by every consumer was checked once per consumer. The result now lives for the length of the scan and is dropped when it ends, so a rescan reads each file once: about 5% off a rescan that reparses 201 files, and 2% off a cold scan
  - Match a component's prop entries through a key set rather than a scan of the ones already collected. Every entry was compared against each one already held, serializing both sides' conditions to do it, so the work grew with the square of the call sites a component is used from. A component used from 1600 call sites scans about 6% faster; below a few hundred the difference is not measurable

## 19.2.7

### Patch Changes

- 5015ddf: - Read a file's exports once per scan rather than twice. Each parsed file had its imports and exports walked before the scan and again at the end of the first pass, which also resolved every import specifier a second time. A rescan that reparses 201 files drops about 3%, and 400 needless file system lookups go with it
  - Order the entries a component's prop collects by code unit rather than by locale. Comparing two paths with `localeCompare` builds the collator the first time it runs, which cost about 7 ms inside the first scan of every process; a build that scans from several workers paid it once per worker. Paths are internal keys, and they now sort the way the scanned file list already does

## 19.2.6

### Patch Changes

- 26ef466: - Remove a changed file's entries from the aggregated tables by name. Every invalidated file searched all of those tables for the keys it had written, so a rescan cost the number of changed files times the size of the project: editing a module that 200 others import spent more than half of the rescan inside that search. The keys a file writes are now recorded as it writes them, including the ones it published before it threw, and a rescan of the same edit takes about half as long

## 19.2.5

### Patch Changes

- d06d7e0: - Read a relative import written for `NodeNext` as the file it names. Under `moduleResolution` set to `node16` or `nodenext` a relative specifier has to carry the `.js` extension TypeScript will emit, so `./styles.js` was looked for on disk exactly as written and never reached `styles.ts`: a `create` or a `keyframes` declared there was left out of the sheet and the element lost the class, while the build still passed. A `.js` specifier now falls back to `.ts` and `.tsx`, and `.jsx` to `.tsx`, only where the file it names is not itself written

## 19.2.4

### Patch Changes

- 2fcd158: - Resolve a `paths` alias from the `tsconfig.json` as it is actually written. A config carrying comments or a trailing comma, one saved with a byte order mark, one inheriting `paths` through `extends`, and the scaffolded pair that keeps its real config under `references` were each read as strict JSON from the root file alone, so the alias resolved to nothing without a word: a `keyframes` or a `create` imported under one was left out of the sheet and the element lost the class, while the build still passed. An inherited substitution is anchored to the config that declares it, the way `tsc` anchors it. `baseUrl` stays unread — it is deprecated in TypeScript 6 and stops functioning in 7
  - Match the longest alias prefix rather than the first one written. Where `@/*` and `@/lib/*` are both declared, `@/lib/button` was taken under `@/*`, so a file that happened to sit at that path was compiled in place of the real one

## 19.2.3

### Patch Changes

- 78cdc59: - Read `svb`, `svi`, `lvb`, `lvi`, `dvb` and `dvi` as a unit the declaration writes itself, the way the rest of their family already was. `vb` and `vi` were read, and so were `svw`, `svh`, `svmin` and `svmax`, but the block and inline axes of the small, large and dynamic viewport were missing from the list: ``height: `${h}dvb` `` still compiled to `height: var(--v)dvb` and was dropped as invalid. No other CSS unit is left out

## 19.2.2

### Patch Changes

- 8e49d67: - Move a unit the declaration writes itself into the value the element sets, instead of leaving it after the variable. ``width: `${pct}%` `` compiled to `width: var(--v)%`, and CSS substitutes a variable as tokens rather than text, so the `%` never joined the number: the declaration was invalid, was dropped, and the element fell back to its unstyled width with nothing reported. It now compiles to `width: var(--v)` with `20%` in the variable. The same applies to a unit written inside `calc()`
  - Split the variable when one parameter lands both in a declaration that writes the unit and in one that does not, the way a parameter crossing the unitless rule was already split

## 19.2.1

### Patch Changes

- fae8ab3: Bump version to 19.2.1

## 19.2.0

### Minor Changes

- d14254c: - A component can take a style through a prop named the same as the one elements take, which is the spelling the `StyleProps`, `WithoutProperties` and `StaticStyles` references show. The call site is handed the key the component's lookup table is built to resolve, instead of resolving the classes and renaming the attribute to one the component never reads
  - Decide that from the component's own declaration rather than from the call sites that pass to it. A component outside the project is never scanned, so it is absent from the table and keeps the element's reading — which is what one forwarding `className` to its own element needs, and what 19.1.7 got wrong by reading a table the call sites themselves filled
  - Fall back to the element's reading for a call site the scan has no entry for, rather than emitting an attribute nothing resolves

## 19.1.10

### Patch Changes

- 83c79d5: - Restore `classStyle` compilation at component call sites so generated classes reach components such as Next.js `Link` and Fumadocs code blocks

## 19.1.9

### Patch Changes

- 5c7c7f3: Bump version to 19.1.9

## 19.1.8

### Patch Changes

- 9ad8598: Bump version to 19.1.8

## 19.1.7

### Patch Changes

- dea2ce8: - Fix a style handed to a component through a prop named the same as the one elements take. It was resolved to class names at the call site and the attribute was renamed, so the component never received it and the style was dropped with no error. This is the spelling the `StyleProps` reference shows
  - Fix the compiler blaming the file being compiled when a style it cannot read came through a namespace import, instead of naming the file that actually failed and the error it raised
  - Read the export a namespace binding carries from the member that follows it, so a style imported with `import * as` is traced through a file that only re-exports it. Both the compiler and the bundler plugins stopped at the re-exporting file, which is sound, and reported the generic unresolvable-style message

## 19.1.6

### Patch Changes

- 5aec304: - Fix a bracket group losing the other groups' styles when the selected key carries none of the conflicting properties, because the combination table had no cell for that key
  - Split the conflicting-property combination table into connected components, so groups that never override each other no longer multiply into one product

## 19.1.5

### Patch Changes

- 120fa3e: - Update dependencies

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

- 3cf65a7: - Refactor: share one transform between the plugin and the Turbopack loader, so a file compiles through the same implementation instead of two copies that could drift.
  - Fix: hoist a function declaration nested in a block to the enclosing function scope, so a reference to it is no longer collected as a module reference.
  - Refactor: drop the unreachable null paths from `resolveDynamicStyle` and the call sites that guarded them.

## 19.1.0

### Minor Changes

- 5ed2778: Bump version to 19.1.0

## 19.0.0

### Major Changes

- 137fae9: Bump version to 19.0.0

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

- cab3a5e: - Fix: read a renamed style prop only from a renaming pattern, so a plain default value no longer stands in for the prop name.
  - Fix: report a style prop default that is not a defined style, instead of dropping it or emitting a rule nothing can set.
  - Fix: resolve a constant that names another constant, so its value reaches the style.

## 18.5.1

### Patch Changes

- e85b075: - Fix: extract styles from wrapped expressions, nested arrays, scoped aliases, and conditional style props.
  - Fix: extract styles from an array handed to a component prop.
  - Fix: apply an array default when a style prop is omitted, so the compiler and the loader settle on the same class.
  - Fix: accept an omitted optional style prop, whether it is destructured or read off the props object.
  - Fix: report an unsupported at-rule passed to createTheme in the compiler.
  - Fix: honor the compiler working directory for dependency and tsconfig path resolution.
  - Fix: prevent outer constants from overriding dynamic style parameter defaults.
  - Fix: report a spread element in a style array instead of dropping the styles behind it.
  - Fix: read a destructured props parameter the same way in the compiler, the loader, and the plugin.

## 18.5.0

### Minor Changes

- 9fe1a2f: - Fix: resolve static expressions and imported styles consistently and preserve conditional style prop arrays.
  - Fix: distinguish invalid operand types from unsupported binary operators in diagnostics.
  - Fix: clear stale scan contributions and diagnostics after source, dependency, or import configuration changes.
  - Fix: preserve loader bindings and JSX attributes, report unsupported style expressions, and recover from failed CSS generation.
  - Fix: apply the same top-level style declaration checks in unplugin and the Turbopack loader.
  - Fix: avoid evaluating ordinary JSX component prop objects as CSS while retaining strict validation of styling expressions.

## 18.4.2

### Patch Changes

- 128309e: Bump version to 18.4.2

## 18.4.1

### Patch Changes

- 683fef4: - Fix: a dynamic function key handed to a component through a style prop was silently dropped. The key now reaches the element together with the variables the caller computed, so `<Card styleArray={styles.tone(color)} />` renders the class and the custom property that writing the call on the element would.
  - Fix: `css.use()` reports a style prop that carries a dynamic function key instead of dropping it, because such a value has to reach the element as a custom property and a class name string cannot carry one.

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

- cea31e3: - Fix: an error thrown while scanning the file a style is declared in was reported under the name of the file that uses the style. It is now reported under the name of the file it came from, including when the style is reached through a re-export.

## 18.3.14

### Patch Changes

- 0be895c: Bump version to 18.3.14

## 18.3.13

### Patch Changes

- 1b27b59: - Fix: a component exported as the default of its file was keyed by `default` instead of by the name it is declared with, so a named component sharing that file and that prop name could be found in its place and its styles bound to the wrong element. A default export now resolves to the local binding it names.
  - Fix: a style prop on a component the file does not declare at the top level — one wrapped in `memo`, `forwardRef` or any other call — was resolved by taking the first component in the file that takes a prop of that name, which depends on registration order and could bind another component's style or none at all. Every candidate in the file is now collected, and the key the caller passed selects among them at runtime.

## 18.3.12

### Patch Changes

- cf0091d: Fix: a style handed to a component through a prop threw `Dynamic or unresolvable style object` when that component was written as a function declaration or exported as the default. Every form a component can take is now read, and `compileCSS` falls back to the file's other components when the owner holds no entry, as the bundler plugins already did.

  Fix: a constant read through more than one property, such as `theme.colors.primary`, resolved to nothing, so the declaration was dropped from the sheet without an error and an interpolation of it was left empty. The whole path is now walked.

## 18.3.11

### Patch Changes

- dc8fb4d: Fix: `compileCSS` read each globbed file at the path the glob returned, which is relative to `cwd`. Passing a `cwd` other than the process directory threw `ENOENT`. The path is now resolved against `cwd` before it is read.

  Perf: a value that holds none of `kf-`, `vt-` or `cr-` skips the reference marker scan, which the on-demand walk had been running over every string it visits. Every match begins with one of the three, so the set of references found is unchanged.

## 18.3.10

### Patch Changes

- c53466e: Perf: a value that holds no `var(` skips the custom property scan, which the on-demand walk had been running over every string it visits. The gate is implied by the pattern it guards, so the set of variables found is unchanged.

## 18.3.9

### Patch Changes

- 69cd071: Bump version to 18.3.9

## 18.3.8

### Patch Changes

- 9fc80c2: Update README.md

## 18.3.7

### Patch Changes

- b867ab2: Fix: a theme variable written with a fallback, or nested inside another variable's fallback, was not recognised as used, so its declaration never reached the sheet and the value fell back for want of anything to read. The name is now read up to where the fallback begins, rather than up to a closing parenthesis that may belong to an inner `var()`.

## 18.3.6

### Patch Changes

- 5c48f91: - Fix: a `css.keyframes` or `css.viewTransition` binding read inside a template literal or a concatenation lost the `kf-` / `vt-` prefix its own name carries, so the value named a rule that was never emitted and an `animation` shorthand built that way animated nothing. The binding now reads the same wherever it is read.
  - Fix: a reference sitting in the middle of a value, as an `animation` shorthand holds one, is now found when collecting the rules a sheet needs, instead of only when it is the whole value.

## 18.3.5

### Patch Changes

- eb4fb7e: - Fix: a `css.createTheme` selector written as anything other than a string literal — a template literal, or a name the file declares — was read as an empty selector, which dropped the theme's whole rule and left the styles pointing at custom properties nothing declared. The selector is now resolved the same way a style value is, so a name or a `createStatic` entry works, and two themes that differ only by selector stay apart.
  - Fix: a selector that still cannot be read at build time is now reported where it is written, instead of compiling to no CSS at all.

## 18.3.4

### Patch Changes

- 91c1796: - Fix: editing only the selector passed to `css.createTheme` left the rule under the old selector setting the same custom properties, because their names were hashed from the value alone and never from the selector. The selector is now part of the hash, so the rule left behind declares variables of its own and stops competing with the new one.
  - Fix: `@plumeria/utils` hashes a `createTheme` declaration the same way in the scan pass as in the transform, which had left the selector out of the scan pass alone.

## 18.3.3

### Patch Changes

- 79812c2: Bump version to 18.3.3

## 18.3.2

### Patch Changes

- a524e7a: Bump version to 18.3.2

## 18.3.1

### Patch Changes

- 64c033e: - Update: README.md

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

- 9f53ed0: - Fix: two components declared in one file that receive a style through the same prop name shared one lookup table, so the second rendered with the first one's keys and reached the element with no class at all. Each component now reads the table it owns, in the bundler plugins and in the generated stylesheet alike.
  - Fix: a style function's parameter default was read as neither a default nor a name, so `(c = 'red') => ({ color: c })` produced an empty class even when an argument was passed. A default now compiles to the CSS variable's fallback, so `box()` and `box('blue')` share one class and only the second writes an inline style.
  - Fix: a style function that takes no parameter resolved to nothing when it was called, so `() => ({ color: 'red' })` left the styling prop off the element entirely. It now compiles to the class its static equivalent would.
  - Fix: a style key that is only digits was dropped without a word. `css.create({ 1: { color: 'red' } })` is now reported, the way `@plumeria/no-invalid-selector` already reported it; a quoted `'1'` and a name carrying digits are unaffected.
  - Fix: a style key holding a quote or a backslash was written into the run-time lookup table unescaped, which made the compiled module invalid JavaScript.
  - Fix: `css.use()` with no arguments, and `css.use()` on a style that cannot be resolved, survived into the output after the `@plumeria/core` import had already been removed, leaving a module that throws on load. The first compiles to an empty class and the second is reported.
  - Fix: `css.keyframes()` with no argument aborted the transform with an internal error instead of being skipped, the way `create()` and `viewTransition()` already are.
  - Update: the style prop table is read by the owning component's key rather than scanned, so a project with many components generates its stylesheet faster — 44ms against 83ms on a 400-component benchmark.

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

- 050be48: - Feat: two states that can hold at once, such as `:hover` and `:focus`, now settle their intersection by composition order. The atom from the style written further right in `classStyle` receives one more `:not(#\#)` and becomes a class of its own, so reversing the array reverses the winner and the module the bundler reached first no longer decides. Only a pair that is otherwise indistinguishable is weighted; a differing at-rule, shorthand depth or selector specificity is left alone, and an explicit compound such as `:hover:focus` stays above the weighting.

## 18.2.14

### Patch Changes

- 6ee1a20: Bump version to 18.2.14

## 18.2.13

### Patch Changes

- 13d5fd7: - Fix: a function key on a style imported from another file is compiled instead of silently dropped, in the transform and in the generated CSS alike.
  - Fix: an imported style resolves the constants, `createStatic` and `createTheme` values of the file that declares it; both function keys and static keys lost those declarations before.

- d2f5a82: - Fix: a function key on a style imported from another file is compiled instead of silently dropped, in the transform and in the generated CSS alike.
  - Fix: an imported style resolves the constants, `createStatic` and `createTheme` values of the file that declares it; both function keys and static keys lost those declarations before.

## 18.2.12

### Patch Changes

- 7c32413: Bump version to 18.2.12

## 18.2.11

### Patch Changes

- 65e086a: - Fix: `@plumeria/utils` places a conditional at-rule after every condition that contains it while optimizing, so the narrower condition wins everywhere both apply.
  - Fix: `zss-engine@2.5.0` reads a condition as the interval it matches, so implication is recognized across `min-`/`max-` prefixes, comparison and two-sided forms, and `and` chains, on `width`, `height`, `inline-size` and `block-size`, for `@container` alongside `@media`.

  Note: two conditions that overlap without either containing the other, such as `600px`–`900px` against `700px`–`1000px`, are still decided by source order.

## 18.2.10

### Patch Changes

- 05ec58a: Bump version to 18.2.10

## 18.2.9

### Patch Changes

- cacc782: - Fix: `@plumeria/compiler` sorts the file list it globs, so the stylesheet is emitted in the same order on every machine. The scan pass is sorted as well.
  - Feat: `@plumeria/eslint-plugin` adds `no-physical-properties` and `no-logical-properties`, which keep a project on one spelling of the properties that carry both a logical and a physical name. `{ sizes }`, `false` by default, extends them to `width`, `height`, their `min`/`max` forms, `overflow-x` and `overflow-y`. Neither is part of `recommended`.

## 18.2.8

### Patch Changes

- 3f0f14b: - Feat: `@plumeria/eslint-plugin` adds `no-order-dependent-overlap`, which reports two properties written in one style that overlap while neither one outranks the other: one property under its logical and its physical name, or two shorthands that cross, such as `borderTop` beside `borderBlockWidth`. Suggestions only, no autofix. `warn` in `recommended`.
  - Fix: `zss-engine@2.4.3` registers `corner-shape` and the eight corner longhands it sets, which carried no depth at all, and exports the shorthand graph the rule ranks pairs from.

  Note: an alias pair carries a suggestion for each side and the rule has no autofix. Removing one half of a crossing pair would drop the values the other half never set, and the two spellings of an alias pair are the same property only in a horizontal writing mode, so neither edit is safe to apply in bulk.

  Note: the corner longhands now receive one `:not(#\#)` where they received none. Class names are unaffected.

## 18.2.7

### Patch Changes

- ddc0c29: - Fix: `@plumeria/core` exposes `overflowInline` instead of `overflowBlockX` — the logical counterpart of `overflow-x` is `overflow-inline`, and CSS has no `overflow-block-x`.
  - Fix: `zss-engine@2.4.2` aligns the shorthand graph with the logical property groups: the physical edges now sit below the axis shorthand that sets them across `margin`, `padding`, `inset`, `scroll-margin`, `scroll-padding` and the `border` axes, `overflow` and `overscroll-behavior` gain their missing logical longhands, and `containIntrinsicSize`, `positionTry`, `marker`, `cue`, `pause` and `rest` are registered as shorthands.

  Note: these depths decide how many `:not(#\#)` selectors an atomic class receives, so the generated stylesheet changes for the properties listed above. Class names are unaffected.

## 18.2.6

### Patch Changes

- 055e0a1: Fix: `@plumeria/utils` gives a nested selector inside a conditional rule both the nested and the condition depth, so `@media { ':hover': ... }` outranks a bare `':hover'` regardless of stylesheet order. Custom properties stay exempt and receive no depth.

  Fix: `@plumeria/utils` moves conditional at-rules (`@media`, `@container`, `@supports`, `@layer`, `@scope`) after base rules while optimizing, so a conditional declaration wins over a base declaration of equal specificity. `@keyframes` is left where it is.

## 18.2.5

### Patch Changes

- fa97e3e: Fix: `@plumeria/utils` preserves shorthand and longhand declarations as independent atoms, and merges identical selectors and at-rules without reordering them during optimization.

  Fix: `@plumeria/turbopack-loader` optimizes its accumulated development virtual stylesheet, so duplicate selectors and at-rules are merged consistently.

  Fix: `zss-engine@2.4.1` removes the override-longhand behavior: a longhand written above a shorthand is no longer crushed by it, and declarations merge the same way regardless of order. No effect under the ESLint `recommended` rules.

  Fix: logical longhand properties receive specificity from their depth in the shorthand graph — `padding-block-start` gets two `:not(#\#)` selectors in base styles and three inside conditional rules.

  Update: base and conditional priority is controlled by specificity instead of moving media queries to the end of the stylesheet, so development and production behave the same.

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

- 9becf0a: Feat: accept functional pseudo-classes in `css.marker` / `css.extended`
  The generated marker variable now carries a hash, so its name changes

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

- 5c34fd1: Fix: register prop styles for member expression JSX tags, `<svg.Logo classStyle={...} />` failed to compile
  Fix: resolve a component tag through the export graph so any chain depth lands on the module its leaf is declared in
  Fix: track namespace imports so `<Icons.Logo />` resolves through `import * as Icons`
  Perf: resolve the component key once per JSX element instead of once per attribute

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

- e0efd1c: fix: identifier replacement now skips non-reference positions
  feat: bracket conditional expressions with dynamic and literal keys
  fix: splitCssRules standalone comment handling
  refactor: remove dead code across compiler, turbopack-loader, and unplugin

## 16.4.2

### Patch Changes

- a994769: Fix: fix error occurring with dynamic props

## 16.4.1

### Patch Changes

- ac13d67: Fix: parser.ts remove dead code and utils/optimizer.ts add orderMediaLast and isMediaRule

## 16.4.0

### Minor Changes

- 9b6ad43: Bump version to 16.4.0 (update inspector)

## 16.3.0

### Minor Changes

- d04bc8a: Bump version to 16.3.0 (core fixed)

## 16.2.12

### Patch Changes

- 8eb82a7: Feat: export getRootIdentifier

## 16.2.11

### Patch Changes

- 2f08d34: Fix: extend overrideLonghand scope to pseudo-selectors

## 16.2.10

### Patch Changes

- 8a93dce: Fix: incremental generation HMR and initial startup in dev mode

## 16.2.9

### Patch Changes

- e71ab6f: Bump version to 16.2.9 (Update core README.md)

## 16.2.8

### Patch Changes

- 0906bc9: Update @rust-gear/glob to v1.1.0

## 16.2.7

### Patch Changes

- 542859d: Perf: update dependencies code

## 16.2.6

### Patch Changes

- 0b56e62: Fix: change index to key hash(classString) in parser.ts

## 16.2.5

### Patch Changes

- 5a9f52e: bump version to 16.2.5

## 16.2.4

### Patch Changes

- 6172179: Bump version to 16.2.4

## 16.2.3

### Patch Changes

- 9a85e20: Fix dependencies graph and re export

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

- 08c5be7: Feat dynamic props parsing and add helper types for component props

## 15.1.3

### Patch Changes

- f175e10: Bump version to 15.1.3

## 15.1.2

### Patch Changes

- 0e54f0e: Update dependencies

## 15.1.1

### Patch Changes

- 87c6f77: Refactor 2 pass comment in parser.ts with tested as parser.test.ts

## 15.1.0

### Minor Changes

- 2a406a5: Added operators for modulo, exponentiation, and bitwise operations, and modified the code to skip operators such as typeof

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

- c0ea263: Fix variants.ts dead code

## 14.1.1

### Patch Changes

- 6fa1869: Bump version to 14.1.1

## 14.1.0

### Minor Changes

- 717cf1c: Support basic arithmetic operations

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

- 4401cb4: Bump version to 13.1.5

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

- 3afcccd: Fix atomize createTheme

## 13.0.0

### Major Changes

- 08751c3: Support new createTheme

## 12.0.8

### Patch Changes

- 51606d5: Fix lightningcss target browser and fix resolver.ts

## 12.0.7

### Patch Changes

- b34c654: Update dependencies

## 12.0.6

### Patch Changes

- d435d9d: Optimize scanAll in parser.ts

## 12.0.5

### Patch Changes

- 4187423: Bump version to 12.0.5

## 12.0.4

### Patch Changes

- 4623785: Bump version to 12.0.4

## 12.0.3

### Patch Changes

- 8eef799: Bump version to 12.0.3

## 12.0.2

### Patch Changes

- 9a3cd2f: Remove dev cache time

## 12.0.1

### Patch Changes

- c8c9f74: Bump version to 12.0.1

## 12.0.0

### Major Changes

- 3aba19c: Update dependencies

## 11.2.1

### Patch Changes

- 0e9ecfd: Bump version to 11.2.1

## 11.2.0

### Minor Changes

- 99f5e6f: Bump version to 11.2.0

## 11.1.3

### Patch Changes

- a486adb: Prevent theme conflicts and stabilize HMR

## 11.1.2

### Patch Changes

- dfcda01: Support shorthand syntax for key functions

## 11.1.1

### Patch Changes

- 9999562: Bump version to 11.1.1

## 11.1.0

### Minor Changes

- f58f70a: Bump version to 11.1.0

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

- 4e3de0d: Bump version to 10.5.2

## 10.5.1

### Patch Changes

- 55676de: Bump version to 10.5.1

## 10.5.0

### Minor Changes

- 0b0c8a2: Refactor and update test covered

## 10.4.3

### Patch Changes

- 81ce26f: Bump version to 10.4.3

## 10.4.2

### Patch Changes

- 8504232: Bump version to 10.4.2

## 10.4.1

### Patch Changes

- 4a005a8: Bump version to 10.4.1

## 10.4.0

### Minor Changes

- a8b1341: Bump version to 10.4.0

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

- 897f3db: Update dependencies

## 10.2.2

### Patch Changes

- c70029e: Update dependencies

## 10.2.1

### Patch Changes

- 298f7c3: Bump version to 10.2.1

## 10.2.0

### Minor Changes

- 15a14a3: Bump version to 10.2.0

## 10.1.3

### Patch Changes

- 8575eb7: Bump version to 10.1.3

## 10.1.2

### Patch Changes

- 714e373: Bump version to 10.1.2

## 10.1.1

### Patch Changes

- bbea0c5: Bump version to 10.1.1

## 10.1.0

### Minor Changes

- 779a5e5: Bump version to 10.1.0

## 10.0.8

### Patch Changes

- 935daf3: Implementation on-demand structure

## 10.0.7

### Patch Changes

- 704bb2f: Refactor types definition

## 10.0.6

### Patch Changes

- 4184dc6: Update dependencies

## 10.0.5

### Patch Changes

- daa3cb7: feat: bump version 10.0.5

## 10.0.4

### Patch Changes

- c5c044b: Update dependencies

## 10.0.3

### Patch Changes

- 4eaf65a: chore: core package.json keywords revival

## 10.0.2

### Patch Changes

- 182bf79: chore: remove syntax error throw

## 10.0.1

### Patch Changes

- 672f7ec: fix: parser.ts error handling

## 10.0.0

### Major Changes

- e061d02: feat: bump major v10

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

- f0a390e: chore: bump version to 9.0.2

## 9.0.1

### Patch Changes

- 91d80e1: chore: bump version to 9.0.1

## 9.0.0

### Major Changes

- cc0312e: feat: css.props to css.use (breaking change)

## 8.0.3

### Patch Changes

- a436d6d: perf: migrate file scanning from fs.globSync to @rust-gear/glob and implement short-duration caching for scanAll

## 8.0.2

### Patch Changes

- 0379e3d: chore bump version 8.0.2

## 8.0.1

### Patch Changes

- bd72f31: chore: bump version to 8.0.1

## 8.0.0

### Major Changes

- 82b9bbc: chore: bump version to 8.0.0

## 7.6.1

### Patch Changes

- 48d0e8d: chore: bupm version to 7.6.1

## 7.6.0

### Minor Changes

- 614dd91: chore: bump version to 7.6.0

## 7.5.5

### Patch Changes

- a3e7271: chore: bump version to 7.5.5

## 7.5.4

### Patch Changes

- 9128428: chore: bump version to 7.5.4

## 7.5.3

### Patch Changes

- 788106f: chore: bump version to 7.5.3

## 7.5.2

### Patch Changes

- f38f719: refactor: improved memory and disk performance

## 7.5.1

### Patch Changes

- 11faa19: chore: bump version to 7.5.1

## 7.5.0

### Minor Changes

- 25003f3: fix: optimizer minify for production only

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

- 8dbc46b: fix: marker selector merge use deepMerge

## 7.3.0

### Minor Changes

- cda0816: fix: createTheme style gen has been ondemand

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

- c562899: refactor: update scanAll and variants

## 7.1.2

### Patch Changes

- 83ecc33: chore: bump version to 7.1.2

## 7.1.1

### Patch Changes

- fb385a8: chore: zss-engine v2.2.4 update

## 7.1.0

### Minor Changes

- 7e4cff1: feat: variant.ts processVariants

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

- 59705b6: chore: bump version to 6.3.2

## 6.3.1

### Patch Changes

- 0fdf28f: fix: Fixed issue where keyframes were not inlined in edge cases such as cross-files

## 6.3.0

### Minor Changes

- de2046a: fix: fix createTheme export HMR logic and compiling

## 6.2.1

### Patch Changes

- b14bc9d: fix: createStatic and createTheme expand even with export

## 6.2.0

### Minor Changes

- 19b0e55: feat: treat pseudos as atomic, combinators are semantic

## 6.1.2

### Patch Changes

- 7318647: chore: bump version to v6.1.2

## 6.1.1

### Patch Changes

- c8e0d8a: chore: The timing of local tables and import tables is handled in the same process with scanAll

## 6.1.0

### Minor Changes

- d52839e: feat: support namespace import

## 6.0.2

### Patch Changes

- 44f3bba: chore: bump version to 6.0.2

## 6.0.1

### Patch Changes

- 918302c: chore: fix Patch 6.0.1 conditional style merging

## 6.0.0

### Major Changes

- f1d353d: feat: added variants and create tables, the loader will completely wipe them when collected and extracted.

## 5.0.1

### Patch Changes

- 9e60b5b: fix: fixed HMR restoring from the cache table failed.

## 5.0.0

### Major Changes

- a64bc0c: perf: The core is now ESM-only, and no longer supports cjs syntax calls.

## 4.2.1

### Patch Changes

- 27431e6: fix: parser and compiler and plugin resolving exported value

## 4.2.0

### Minor Changes

- 73a6ec7: perf: scan for incremental loading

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

- df9ee80: feat: Add deepMerge function and use it in loader and plugin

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

- 3fb4cd5: feat: Add type t.isConditionalExpression

## 3.0.1

### Patch Changes

- 8d36854: chore: refactor bump version to v3.0.1

## 3.0.0

### Major Changes

- 2d7407d: feat: The API handling has been replaced by this and each bundler plugin.

## 2.4.2

### Patch Changes

- 5bf878d: fix: bump version to 2.4.2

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

- 1061552: chore: Removed unnecessary object check in transform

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

- 862dfb6: chore: version bump

## 1.0.1

### Patch Changes

- 2f2b717: chore: version bump

## 1.0.0

### Major Changes

- b241d7d: chore: release v1.0.0
