---
'@plumeria/compiler': patch
'@plumeria/core': patch
'@plumeria/utils': patch
---

- Perf: Skip a keyed lookup whose every class equals its fallback, so a relayed style reads one table.
- Perf: Hand a single relayed vars object to the receiver without copying it.
- Perf: Pass an ungated relayed prop's vars straight to `style` as `prop?.vars`.
- Perf: Read a stable relayed key in place instead of through a temporary.
- Update: Link Docs, Blog and the Playground under the intro in the README.
