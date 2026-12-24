---
'@plumeria/migrate': minor
---

- Feat: Convert styled-components one component at a time instead of leaving the whole file.
- Feat: Read `import { styled } from 'styled-components'`.
- Fix: Hold a styled component that is given a `className` or a prop that is not an HTML attribute.
- Fix: Hold a styled component that a remaining style selects by tag.
- Fix: Follow styled components through workspace package names and renamed re-exports.
- Fix: Hold `!important` and constants imported from another file when writing `styled`.
- Fix: Keep `import 'styled-components'` in files that extend its types.
- Perf: Stop recounting lines and parsing files again on large projects.
