# Plumeria

Teaches Claude the rules of [Plumeria](https://plumeria.dev), a CSS-in-JS library that compiles styles to static CSS at build time. With the plugin installed, Claude writes, reviews, and fixes Plumeria styles the way the compiler expects: `css.create()` at module top level, styles bound through the `sx` prop, composition with arrays, and the selector rules the compiler enforces.

## What it contains

One skill, `plumeria`, which Claude loads when a task touches Plumeria styles or a project depends on `@plumeria/core`. You can also run it directly as `/plumeria:plumeria`.

The skill is generated from the official [AI.md](https://plumeria.dev/docs/ai) documentation by a script in the Plumeria repository, and CI fails whenever the two drift apart, so the plugin always carries the current rules. The plugin version is set by the same release step that versions `@plumeria/core`, so each plugin version matches the Plumeria release whose rules it carries.

The plugin contains only a text-based skill and reference documents. It includes no hooks, MCP servers, or executable scripts. For Tailwind migrations, the skill instructs Claude to install `@plumeria/wind` with `pnpm i -D @plumeria/wind`. Command execution depends on Claude Code's permission settings.

## Install

```text
/plugin marketplace add zss-labs/plumeria
/plugin install plumeria@plumeria
```

## Icon

The icon is the Plumeria logo, a simple SVG made with Claude Code.

## License

MIT
