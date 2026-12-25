[![License: MIT](https://img.shields.io/badge/%20-MIT-294AA6?logo=npm&logoColor=white&labelColor=555)](https://github.com/zss-labs/plumeria/blob/main/LICENSE)
![Atomic CSS](https://img.shields.io/badge/%20-Atomic_CSS-294AA6?logo=npm&logoColor=white&labelColor=555) ![Zero Runtime](https://img.shields.io/badge/%20-Zero_Runtime-294AA6?logo=npm&logoColor=white&labelColor=555)

![A surveyor looking through a telescope, illustrated in blue and off-white](https://raw.githubusercontent.com/zss-labs/plumeria/main/.github/assets/surveyor-banner.webp)

**Plumeria** brings predictable overrides to React styling. When you combine styles in an array, the rightmost style wins for each property, regardless of import or load order. The compiler merges styles at build time, and an overridden property never reaches the element. What ships is class names and CSS. A value the compiler cannot resolve stops the build until it is fixed.

[Docs](https://plumeria.dev/docs) · [Blog](https://plumeria.dev/blog) · [Playground](https://plumeria.dev/playground)

> The compiler is written in Rust with oxc, so builds are fast — see the [benchmark](https://refirst11.github.io/css-compiler-bench/). The CSS types and the property list the linter checks against both come from [cssdefs](https://github.com/zss-labs/cssdefs).

## Installation

```sh
npx @plumeria/init
```

It detects the bundler and the package manager, installs the packages, and writes the configs.

To set up by hand, two pieces are needed:

- `@plumeria/core`, which contains type definitions only. Every import is compiled away, so it is a dev dependency.
- A bundler integration that compiles the styles at build time — [`@plumeria/next-plugin`](https://www.npmjs.com/package/@plumeria/next-plugin) for Next.js, or [`@plumeria/unplugin`](https://www.npmjs.com/package/@plumeria/unplugin) for Vite, Webpack, and others.

React needs no declaration file unless you [rename the styling prop](#declaring-the-styling-prop). Preact, Qwik and Solid [declare it in the project](https://plumeria.dev/docs/installation/frameworks#the-styling-prop).

```sh
pnpm add -D @plumeria/core
```

See the [installation guide](https://plumeria.dev/docs/installation) for full setup, and [`@plumeria/eslint-plugin`](https://www.npmjs.com/package/@plumeria/eslint-plugin) for the linting rules.

## Example

Pass styles to the `sx` prop as an array of static and dynamic styles. At build time, the compiler resolves `sx` into a static `className`; dynamic values are passed as CSS variables through the `style` attribute — no runtime library is involved.

```tsx
import * as css from '@plumeria/core';

const styles = css.create({
  text: {
    fontSize: 12,
    color: 'gray'
  },
  active: {
    color: 'navy'
  },
  scale: (value) => ({
    scale: value
  })
});

export default function App({ active }) {
  const scale = useScale(); // from your own hook
  return (
    <div
      sx={[
        styles.text,
        active && styles.active,
        styles.scale(scale)
      ]}
    />
  );
}
```

[Try it in the Playground](https://plumeria.dev/playground)

**Compiled:**

```tsx
<div
  className={((active) ? "xhrr6ses xhxthtyw xvbwmxqp" : "xhrr6ses xhxthtyw xuifcaas")} style={{ "--xfuma1qq-value": scale }}
/>
```

**Generated CSS:**

```css
.xhrr6ses:not(#\#) {
  font-size: 12px;
}
.xuifcaas {
  color: gray;
}
.xhxthtyw {
  scale: var(--xfuma1qq-value);
}
.xvbwmxqp {
  color: navy;
}
```

`text` and `active` both set `color`, and the element only ever receives one of the two classes: the merge is already decided in the compiled `className`. The `:not(#\#)` on `font-size` ranks a longhand above its shorthand without depending on stylesheet order — see [Specificity](https://plumeria.dev/docs/specificity).

Explore the [documentation](https://plumeria.dev/) for the core principles, full API reference, and integrations.

## Declaring the styling prop

`sx` is typed as soon as your project imports `@plumeria/core`.

The name is a build-time setting — `styleProp` on the bundler plugin. If you change it, register the same name:

```ts
// plumeria.d.ts
import '@plumeria/core';

declare module '@plumeria/core' {
  interface Register {
    styleProp: 'classStyle';
  }
}
```

`classStyle` replaces `sx`, which becomes a type error:

```tsx
<div classStyle={[styles.text, active && styles.active]} />
```

The name you register has to match what the bundler plugin was given — if they disagree the prop type-checks but is never compiled away.

## API Stability

| API                       | Rating | Label  |
| ------------------------- | ------ | ------ |
| `css.create`              | ★★★★★  | Frozen |
| `css.createTheme`         | ★★★★★  | Frozen |
| `css.createStatic`        | ★★★★★  | Frozen |
| `css.keyframes`           | ★★★★★  | Frozen |
| `css.viewTransitionClass` | ★★★★★  | Frozen |
| `css.positionTry`         | ★★★★☆  | Stable |
| `css.varType`             | ★★★★☆  | Stable |
| `css.marker`              | ★★★★☆  | Stable |
| `css.extended`            | ★★★★☆  | Stable |
| `css.use`                 | ★★★★★  | Frozen |

## Contributing

We welcome contributions of all kinds — bug reports, feature ideas, pull requests.

[Contributing Guide](https://github.com/zss-labs/plumeria/blob/main/.github/CONTRIBUTING.md)

## License

Plumeria is [MIT licensed](https://github.com/zss-labs/plumeria/blob/main/LICENSE).
