export const lookupVars = (code: string) => {
  const names = [...new Set(code.match(/__plumeria__\$\$m\d+/g) ?? [])];
  return names.length ? `var ${names.join(', ')}; ` : '';
};

export const inlineLookups = (code: string) =>
  code.replace(
    /\((__plumeria__\$\$m\d+) \|\| \(\1 = (\{[^}]*\})\)\)/g,
    (_, _name, table) => table,
  );
