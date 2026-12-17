import { validData } from './validData';

const hasWhitespace = (text: string): boolean =>
  [...text].some((char) => char.trim() === '');

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

export function suggestKeyword(key: string, value: string): string | null {
  const input = value.toLowerCase();
  if (!input || hasWhitespace(input)) return null;
  let best: string | null = null;
  let bestDistance = Infinity;
  let tied = false;
  for (const candidate of new Set(validData[key])) {
    if (hasWhitespace(candidate)) continue;
    const limit = Math.max(1, Math.floor(candidate.length / 3));
    if (Math.abs(input.length - candidate.length) > limit) continue;
    const distance = editDistance(input, candidate.toLowerCase());
    if (distance > limit) continue;
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
      tied = false;
    } else if (distance === bestDistance) {
      tied = true;
    }
  }
  return tied ? null : best;
}
