---
'@plumeria/compiler': minor
'@plumeria/unplugin': minor
'@plumeria/utils': minor
---

- Fix: Use the default of a dynamic style when its argument is omitted or `undefined`, even inside an element that sets the same style.
- Fix: Keep that default beside a written unit such as `${size}px`.
- Fix: Report a dynamic style passed to `css.use()` through a prop when the call relies only on its defaults.
- Fix: Decode escapes in a string passed to a dynamic style.
- Fix: Keep the axis arguments of `rotate3d()` unitless.
- Fix: Write a valid CSS variable for a parameter whose name contains `$`.
- Fix: Apply a custom `styleProp` to `styled` components on every compile and during Vite hot updates.
- Fix: Apply `withoutLogicalProperties` and `withoutPhysicalProperties` to styles written above the import or wrapped in parentheses, `as const` or `satisfies`.
- Perf: Skip the `undefined` check for arithmetic arguments such as `n * 2`.
