## Toolchain Notes

**Setup.** Do not write the configuration by hand. `npx @plumeria/init` detects the package manager and the bundler, installs the packages, writes `plumeria.d.ts` and the bundler config, extends the ESLint flat config, and on esbuild and Bun puts `plumeria-lint --` in front of the `build` script. The other bundler plugins lint the build themselves. It shows the plan before it writes, `--dry-run` stops at the plan, and `--yes` takes every default without asking, which is what makes it usable without a TTY. A project that is already set up reads as done and nothing is written.

**Compiler expectations.** The compiler statically extracts `css.create()` calls, which is why they MUST sit at module top level. Prefer direct, clearly defined references — indirect variable references may be unanalyzable.

**ESLint guarantees.** `@plumeria/eslint-plugin` enforces Plumeria's rules. Treat its errors as blocking, and its warnings (such as `no-order-dependent-overlap`) as defects to resolve rather than noise. It checks:

- **CSS property value validation** — invalid values are caught at lint time.
- **Unused style detection** — unused styles are flagged automatically.
- **Property order and formatting** — `sort-properties` and `format-properties` set one canonical order and one property per line. The build lint skips these two rules only, so property order and line layout need no care while writing; `plumeria-lint --fix` settles them before committing. Every other warning, `no-order-dependent-overlap` included, still stops the build.

Follow the plugin's rules as documented in its `README.md`.

**Border shorthands.** Never write `border`, `borderBlock`, `borderInline`, `borderTop`, `borderRight`, `borderBottom`, `borderLeft`, `borderBlockStart`, `borderBlockEnd`, `borderInlineStart` or `borderInlineEnd`. A border shorthand always sets a width, a style and a color at once, even when the value names only one of them, and `expand-border-shorthands` rejects it. Write the three declarations it stands for instead — `borderColor`, `borderStyle`, `borderWidth`, or the per-side forms such as `borderTopColor`, `borderTopStyle`, `borderTopWidth`. For example, `border: 'none'` becomes:

```ts
borderColor: 'currentColor',
borderStyle: 'none',
borderWidth: 'medium',
```

The per-side forms expand into their own three longhands, and the axis forms (`borderBlock`, `borderInline`) expand the same way into `borderBlockColor`, `borderBlockStyle`, `borderBlockWidth` and their `borderInline` counterparts. For example, `borderTop: '1px solid #d1d5db'` becomes:

```ts
borderTopColor: '#d1d5db',
borderTopStyle: 'solid',
borderTopWidth: '1px',
```

A component the value does not name takes its initial value — width `medium`, style `none`, color `currentColor` — and is still written out, so `borderInlineStart: '2px dashed'` becomes:

```ts
borderInlineStartColor: 'currentColor',
borderInlineStartStyle: 'dashed',
borderInlineStartWidth: '2px',
```
