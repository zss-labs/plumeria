---
'@plumeria/compiler': patch
'@plumeria/utils': patch
'@plumeria/unplugin': patch
'@plumeria/turbopack-loader': patch
---

- Fix: Skip build and dist only at the project root, so source files in nested build and dist directories are scanned.
- Fix: Collect the shared stylesheet in Vite and Next.js by the same rule as the scan.
- Fix: Match the scan exclusions against paths inside the project in the TypeScript implementation too.
- Fix: Add a custom exclude to the default exclusions in the Turbopack loader instead of replacing them.
