---
'@plumeria/compiler': patch
'@plumeria/utils': patch
---

- Perf: Build each lookup table once per module instead of on every render.
- Perf: Read the classes of a keyed relay from cached tables instead of choosing among branches.
- Perf: Hold the index of a relay in a module variable instead of an arrow call.
- Fix: Quote a __proto__ key in the table of a keyed relay so the output parses.
