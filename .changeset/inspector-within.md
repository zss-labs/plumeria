---
'@plumeria/inspector': minor
---

- Feat: Add the `within` prop to `Inspector`, which limits it to the elements that match a CSS selector and those inside them.
- Feat: Show the `@media`, `@container` and `@supports` condition of a rule in the inspector.
- Update: List the rules that match the element's classes first, list a repeated rule once, and use a cyan accent.
- Fix: Keep the inspector's panel off the element when there is room beside it, and inside the top of the window.
- Fix: Close the inspector's panel over an element with `data-plumeria-inspector-ignore`.
