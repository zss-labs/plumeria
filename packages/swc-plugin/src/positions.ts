import type { SourceEdit } from './utils/transform';

interface Segment {
  from: number;
  to: number;
  start: number;
  end: number;
  kept: boolean;
}

const segmentsOf = (source: string, edits: SourceEdit[]): Segment[] => {
  const bytes = Buffer.from(source, 'utf-8');
  const segments: Segment[] = [];
  let byte = 0;
  let original = 0;
  let output = 0;
  const push = (originalLength: number, length: number, kept: boolean) => {
    segments.push({
      from: output,
      to: output + length,
      start: original,
      end: original + originalLength,
      kept,
    });
    original += originalLength;
    output += length;
  };
  const lengthOf = (start: number, end: number) =>
    bytes.subarray(start, end).toString('utf-8').length;
  for (const { start, end, content } of edits) {
    const kept = lengthOf(byte, start);
    push(kept, kept, true);
    push(lengthOf(start, end), content.length, false);
    byte = end;
  }
  const rest = lengthOf(byte, bytes.length);
  push(rest, rest, true);
  return segments;
};

export function restorePositions(
  nodes: unknown,
  source: string,
  edits: SourceEdit[],
): void {
  const segments = segmentsOf(source, edits);

  const restore = (position: number, side: 'start' | 'end'): number => {
    let low = 0;
    let high = segments.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      const { to } = segments[middle];
      if (side === 'start' ? to > position : to >= position) high = middle;
      else low = middle + 1;
    }
    const segment = segments[low];
    return segment.kept
      ? segment.start + position - segment.from
      : segment[side];
  };

  const walk = (value: any): void => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (typeof value.type !== 'string') return;
    value.start = restore(value.start, 'start');
    value.end = restore(value.end, 'end');
    for (const key in value) walk(value[key]);
  };

  walk(nodes);
}
