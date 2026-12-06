import { transformStyleAttribute } from 'lightningcss';
import { createEngine } from 'zss-engine';

const cache = new Map<string, string | undefined>();

const normalize = (cssProp: string, value: string): string | undefined => {
  if (cssProp.startsWith('--')) return undefined;
  const code = `${cssProp}:${value}`;
  if (cache.has(code)) return cache.get(code);
  let normalized: string | undefined;
  try {
    const out = transformStyleAttribute({
      code: Buffer.from(code),
      minify: true,
    }).code.toString();
    if (out.startsWith(cssProp + ':'))
      normalized = out.slice(cssProp.length + 1);
  } catch {
    normalized = undefined;
  }
  cache.set(code, normalized);
  return normalized;
};

export const { applyCssValue, processAtomicProps, transpile, transpileAtomic } =
  createEngine(normalize);
