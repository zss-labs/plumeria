---
'@plumeria/compiler': patch
'@plumeria/utils': patch
'@plumeria/unplugin': patch
---

- Perf: Pass a style array to a component as one key per element instead of a key for every combination.
- Fix: Read a received style prop and its gate once per use when the prop holds an array.
- Fix: Expose the array slot of a prop entry to scanAll.
- Fix: Invalidate a receiver in Vite when the same key moves to another slot.
- Fix: Scan a project whose path passes through a directory named build, dist or node_modules.
