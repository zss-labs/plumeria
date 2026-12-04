---
'@plumeria/compiler': patch
'@plumeria/swc-jest': patch
'@plumeria/turbopack-loader': patch
'@plumeria/unplugin': patch
'@plumeria/utils': patch
---

- Perf: Keep sibling sx lookup tables off a known receiver that is never passed the style prop.
- Perf: Skip the native needsCompile call for a source that contains neither @plumeria/ nor the style prop.
