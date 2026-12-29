# @plumeria/eslint-plugin

ESLint plugin for Plumeria.  
Below are the available rules and the recommended configuration.

## Installation

```bash
npm install -D @plumeria/eslint-plugin
# or
pnpm add -D @plumeria/eslint-plugin
```

## Recommended configuration

`plumeria.configs.recommended` enables the following:

- `@plumeria/custom-props-require-import`: **error**
- `@plumeria/no-combinator`: **error**
- `@plumeria/no-destructure`: **error**
- `@plumeria/no-important`: **error**
- `@plumeria/no-inline-object`: **error**
- `@plumeria/no-inner-call`: **error**
- `@plumeria/no-invalid-selector`: **error**
- `@plumeria/no-mixed-styling-props`: **error**
- `@plumeria/no-mutable-binding`: **error**
- `@plumeria/no-order-dependent-overlap`: **error**
- `@plumeria/no-style-prop-relay`: **error**
- `@plumeria/no-unknown-css-properties`: **error**
- `@plumeria/no-unresolved-composition`: **error**
- `@plumeria/no-unused-keys`: **warn**
- `@plumeria/expand-border-shorthands`: **warn**
- `@plumeria/format-properties`: **warn**
- `@plumeria/sort-properties`: **warn**
- `@plumeria/validate-at-rules`: **warn**
- `@plumeria/validate-pseudos`: **warn**
- `@plumeria/validate-values`: **warn**

```js
import plumeria from '@plumeria/eslint-plugin';

export default [plumeria.configs.recommended];
```

## Configuring the styling prop

`custom-props-require-import`, `no-inline-object`, `no-mixed-styling-props`,
`no-style-prop-relay`, `no-unresolved-composition` and `no-use-in-jsx` need to
know which JSX prop carries styles. It is `sx` unless you changed it, so
most projects configure nothing.

If you did rename it — via `styleProp` on `withPlumeria` or on the unplugin
options — tell the plugin the same name. The lint the bundler plugins run in the
build is given that name already. ESLint cannot read it from your bundler
config, so set it once in `settings` and every rule picks it up:

```js
import plumeria from '@plumeria/eslint-plugin';

export default [
  plumeria.configs.recommended,
  {
    settings: {
      plumeria: { styleProp: 'classStyle' },
    },
  },
];
```

A single rule can override that if you need it to:

```js
{
  rules: {
    '@plumeria/no-mixed-styling-props': ['error', { styleProp: 'classStyle' }],
  },
}
```

The name must match whatever `withPlumeria` or unplugin was given. If they disagree,
the lint rules report against a prop the compiler never transforms.

## Recommended rules

The following rules are enabled by `plumeria.configs.recommended` with the
severity shown in [Recommended configuration](#recommended-configuration).

### custom-props-require-import

Require the `@plumeria/core` import in a file that passes a `css.create` style to a
component through a prop other than the styling prop. The compiler cannot tell that
such a prop carries a style, so it compiles the file only when the file imports
`@plumeria/core`. A file that writes the styling prop itself is compiled without
the import.

Accepts `{ styleProp }`; see [Configuring the styling prop](#configuring-the-styling-prop).

### expand-border-shorthands

Expands a border shorthand that bundles a width, a style and a color —
`borderBlock`, `borderInline`, and the eight edge forms — into the three
declarations it stands for. Those bundles cross an axis shorthand without
either containing the other, so expanding them turns those unrankable pairs
into ordinary shorthand-to-longhand ones. `border` contains every other border
shorthand, so it ranks against all of them and is left as written. The build
lint skips this rule; `no-order-dependent-overlap` still reports a crossing
the bundles actually form.

Fixable. A value it cannot split, such as `var(--edge)` or `inherit`, is
reported without a fix: leaving it silent would let the expanded declarations
elsewhere outrank it.

```js
borderTop: '1px solid red'
// becomes
borderTopColor: 'red', borderTopStyle: 'solid', borderTopWidth: '1px'
```

A shorthand resets what it omits, so `borderBlock: 'solid'` expands with
`medium` and `currentcolor` written out.

### no-combinator

Disallow combinators `>`, `+`, `~` and descendant combinator (space) unless inside functional pseudo-classes. A `css.createStatic` value is checked only when it starts with `:` or `[`, the ones that become a selector when used as a key.

### no-destructure

Disallow destructuring an API off the `@plumeria/core` namespace, as in `const { create } = css`. Write `css.create()` with dot notation instead.

### no-important

Disallow `!important` in style values passed to the Plumeria API. The compiler rejects it at build time; this rule reports it in the editor.

### no-inline-object

Disallow passing an inline object to the styling prop and `css.use()`. Only compiled styles from `css.create()` are allowed.

### no-inner-call

Disallow calling `css.create`, `css.createStatic`, `css.createTheme`, `css.keyframes`, `css.viewTransitionClass`, `css.positionTry` and `css.varType` inside a function. Styles are compiled at build time, so define them at the top level of a module.

### no-invalid-selector

Disallow a selector or nesting order the compiler cannot place, inside `css.create()`, `css.keyframes()` and `css.viewTransitionClass()`. In `css.create()`, a query cannot nest inside a pseudo-selector or another query, and a pseudo-selector cannot nest inside another pseudo-selector.

Also reports a functional pseudo-class nested inside one of the same name, such as `:where(:where(.a), .b)`, and flattens it with a fix when the nested call is a whole argument. `:not()` may nest inside `:not()`. Reports a key nested deeper than 16 levels or holding a stray quote.

### no-mixed-styling-props

Disallow mixing the styling prop with `className` or `style`. The styling prop compiles to both, so it replaces them.

Accepts `{ styleProp }`; see [Configuring the styling prop](#configuring-the-styling-prop).

### no-mutable-binding

Reports a style definition that reads a binding declared with `let` or `var`. The build reads only the value the binding starts with, so a later assignment never reaches the stylesheet. Declare it with `const`.

### no-order-dependent-overlap

Reports two properties in one style that overlap when neither outranks the other,
so the one written last wins. It covers one property under its logical and its
physical name, and two shorthands that cross without either containing the
other. A shorthand and its longhand are ranked by specificity and never
reported.

It also reports two conditions in one style where one provably matches a subset
of the other — `(min-width: 900px)` inside `(min-width: 600px)`, or two queries
naming the same container — and the narrower one is written first. The optimizer
places the narrower one last whatever the source says, so the declarations read
the wrong way round. The swap is offered as a suggestion rather than a fix.

Styles composed in one styling prop, such as `sx={[shared.edge, styles.box]}`,
or in one `css.use()` call are compared with each other too, including styles
imported from another module. A style a component receives through a prop, as
in `sx={[styles.base, sx]}`, is compared too. When two received props are
composed, the styles one call passes together are checked, except two the
caller keeps apart: `active && a` against `!active && b`, or `left[k]` against
`right[k]`, where a stable `k` selects the same property name on both sides. Two
names of one property, two shorthands that cross, and two conditions that cross
are reported at the array or the call: split across styles, the order the
bundler emits them decides, not the order they are written. The styles are read
from the files on disk, so an unsaved edit is checked once it is saved.

Accepts `{ styleProp }`; see [Configuring the styling prop](#configuring-the-styling-prop).

A pair of spellings is one property in a horizontal writing mode and two
properties in a vertical one, which is per element and cannot be read from the
source. The rule reads them as one property; disable the line where an element
is known to be vertical.

### no-style-prop-relay

Reports a style prop that a component receives but only passes on, and a received style passed through the styling prop to a component that declares it. Apply it to the styling prop or `css.use()` on an element the component renders.

Accepts `{ styleProp }`; see [Configuring the styling prop](#configuring-the-styling-prop).

### no-unknown-css-properties

Disallow unknown CSS properties in camelCase within `css.create`, `css.keyframes`, `css.viewTransitionClass`, and `css.positionTry`. Inside `css.positionTry`, it also reports properties that `@position-try` does not accept.

In `css.create`, a key that holds an object is reported with a hint that nested selectors start with `:`, `[` or `@`.

### no-unresolved-composition

A safety net for `css.use()`. Reports an error when its result is combined with other class names or passed to another function, or when a function key is passed to it. Pass every style to one `css.use()` call, and apply function keys to the styling prop.

Accepts `{ styleProp }`; see [Configuring the styling prop](#configuring-the-styling-prop).

### no-unused-keys

Warns when object keys are defined but not used, mainly in component files.

### sort-properties

Automatically sorts CSS properties in the recommended order for consistency and maintainability. A computed key from `css.createStatic` is read as the at-rule it holds and sorted with the other at-rules, after the pseudo-classes.

### format-properties

Formats a style object so that each property sits on its own line, with no empty lines between properties. Fixable.

### validate-values

Validates CSS property values. A property is checked when its key is a plain identifier naming a standard CSS property and its value is a literal; a computed or quoted key is skipped.

In TypeScript files, the types of `css.create` and this rule share the work. The types check the words and their order; the rule checks what is inside them and how large they are:

- **Types**: misspelled keywords, unknown units, and the number and order of words.
- **This rule**: the contents of functions and quotes, numeric ranges, and numbers without a unit.

Names you choose, such as a font or an animation, are not judged by either. The rule checks every value where the types do not reach: `css.keyframes`, function styles and JavaScript files.

The default `mode`, `normal`, relies on type checking in your editor or with `tsc`. If you lint without it, set `mode` to `strict` to report every invalid value in TypeScript files too. `plumeria-lint` and the lint that the bundler plugins run in the build use `strict`.

```js
'@plumeria/validate-values': ['warn', { mode: 'strict' }]
```

### validate-pseudos

Validates CSS pseudo-classes and pseudo-elements inside `css.create()`, checking for typos and malformed structure. A computed key is followed back to where it is declared and validated the same way.

### validate-at-rules

Validates at-rules inside `css.create()`. It accepts `@media`, `@container`, and `@supports`, each with a prelude, whether or not a space separates it from the keyword, and `@starting-style` on its own. A computed key is followed back to where it is declared and validated the same way.

## Optional rules

These rules are not enabled by `plumeria.configs.recommended`. Enable the
ones that fit the project:

```js
export default [
  plumeria.configs.recommended,
  {
    rules: {
      '@plumeria/no-logical-properties': 'warn',
    },
  },
];
```

### no-physical-properties / no-logical-properties

Disallow one of the two names a property can carry, so a project writes edges
under one spelling only. `no-physical-properties` reports `paddingLeft` and
suggests `paddingInlineStart`; `no-logical-properties` reports the reverse.
Accepts `{ sizes }`, which adds `width`, `height`, their `min`/`max` forms,
`overflow-x` and `overflow-y` to the properties covered. It is `false` by
default: a size is one property under either spelling, while an edge is what a
direction reverses.

Turning both rules on is contradictory. Reach for one when you want the pairs
`no-order-dependent-overlap` reports to be impossible to write: a property that
appears under one spelling only can never meet its other spelling on an element.
A shorthand with no single counterpart, such as `borderBlockWidth`, is outside
either rule and stays reported.

The bundler plugins turn the matching rule on in the build lint as well:
`withoutPhysicalProperties` runs `no-physical-properties`, and
`withoutLogicalProperties` runs `no-logical-properties`, `{ sizes }` included.

### no-use-in-jsx

Disallow `css.use()` in `.jsx` and `.tsx` files, so the styling prop is the one
way to apply styles there. It reports every call of `use` imported from
`@plumeria/core` in those files, wherever it is written:

```jsx
<div className={css.use(styles.base)} />

const className = css.use(styles.base);
```

Other files keep `css.use()`, as Vue, Svelte and Astro templates need it, and a
result imported from one of them is left alone. The rule is off
by default because `css.use()` is the only way to style a third-party component
whose props have no `Style` type, or one that takes a class name under another
prop, such as `overlayClassName`. Turn it on when the project renders no such
component.

Accepts `{ styleProp }`; see [Configuring the styling prop](#configuring-the-styling-prop).

## CLI (plumeria-lint)

This package provides a CLI command, `plumeria-lint`, as a convenient way
to run Plumeria's custom ESLint rules.

It runs `oxlint`, which this package depends on, for fast linting with code
snippets in output, so oxlint needs no separate install.

### Usage

```bash
plumeria-lint
```

The process exits with a non-zero status code if any errors or warnings are found,
making it suitable for use in CI and build pipelines.

### Styling prop

If the styling prop is renamed, pass the name with `--style-prop`. Without the
flag, `plumeria-lint` asks ESLint for `settings.plumeria.styleProp` when ESLint
and a flat config are installed, and uses `sx` otherwise:

```bash
plumeria-lint --style-prop classStyle
```

### Aborting Builds on Lint Errors (Parallel Pipeline)

You can run `plumeria-lint` in parallel with your build command (e.g. `next build` or `vite build`) using the `--` separator:

```json
{
  "scripts": {
    "build": "plumeria-lint -- next build"
  }
}
```

If `plumeria-lint` detects any styling errors or warnings, it will print the diagnostics, kill the build process immediately, and exit with a non-zero code. This avoids compiling when styling validation fails.

With `@plumeria/next-plugin` and `@plumeria/unplugin` (except on esbuild and Bun), this lint is integrated into the build by default, so it needs no setup. Pass `lint: false` to the plugin to build without it.
