const PREFIX = '__plumeria__$$';

export const lookupChain = (
  key: string,
  entries: Array<[string, string]>,
  fallback = '',
  temp = `${PREFIX}a0`,
) => {
  const chain = entries.reduceRight(
    (rest, [option, value], index) =>
      `${temp} === ${JSON.stringify(option)} ? ${JSON.stringify(value)} : ${index === entries.length - 1 ? rest : `(${rest})`}`,
    JSON.stringify(fallback),
  );
  return `(${temp} = (${key}), typeof ${temp} === "symbol" || (${temp} = \`\${${temp}}\`), ${chain})`;
};
