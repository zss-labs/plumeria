---
'@plumeria/unplugin': minor
'@plumeria/init': minor
---

- Feat: Add `rsbuild()` to `@plumeria/unplugin`, and keep the stylesheet out of vendor chunks.
- Feat: Detect Rsbuild and write its config in `@plumeria/init`.
- Fix: Rebuild the stylesheet on `finishMake` in webpack, and skip child compilations.
- Update: Require `unplugin` 3.8.
