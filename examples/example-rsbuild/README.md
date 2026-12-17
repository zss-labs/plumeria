# example-rsbuild

A minimal Plumeria example using Rsbuild, through `@plumeria/unplugin`.

## Run

From the repository root, install once:

```sh
pnpm install
```

Then in this directory:

```sh
pnpm dev
pnpm build
```

## What to look at

- `rsbuild.config.ts` — registers `plumeria.rsbuild()` with the bundler.
- `src/` — the example app; styles are written with `css.create` and applied with the `sx` prop.
- `plumeria.d.ts` — declares the styling prop.

## Docs

- [Rsbuild integration](https://plumeria.dev/docs/installation/rsbuild)
- [Installation](https://plumeria.dev/docs/installation)
