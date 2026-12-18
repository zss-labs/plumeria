import { isComma, isDelim, isWhitespace, parseValue, type ValueNode } from '.';

export interface Item {
  node: ValueNode;
  gap: string;
}

export interface Input {
  source: string;
  items: Item[];
  leading: string;
  trailing: string;
}

export type Matcher = (input: Input, pos: number) => number[];

export type Gap = 'none' | 'opt' | 'any' | 'one' | 'space';

export function toInput(source: string, nodes: ValueNode[]): Input {
  const items: Item[] = [];
  let gap = '';
  for (const node of nodes) {
    if (isWhitespace(node)) {
      gap += source.slice(node.start, node.end);
      continue;
    }
    items.push({ node, gap });
    gap = '';
  }
  return {
    source,
    items,
    leading: items[0]?.gap ?? '',
    trailing: items.length ? gap : '',
  };
}

const gapOk = (gap: string, kind: Gap): boolean => {
  switch (kind) {
    case 'none':
      return gap === '';
    case 'opt':
      return true;
    case 'any':
      return gap.length > 0;
    case 'one':
      return gap.length === 1;
    case 'space':
      return gap === ' ';
  }
};

const unique = (positions: Iterable<number>): number[] => [
  ...new Set(positions),
];

export const empty: Matcher = (_, pos) => [pos];

export const term =
  (predicate: (node: ValueNode, input: Input) => boolean): Matcher =>
  (input, pos) =>
    pos < input.items.length && predicate(input.items[pos].node, input)
      ? [pos + 1]
      : [];

export const ws =
  (kind: Gap = 'any'): Matcher =>
  (input, pos) =>
    pos < input.items.length && gapOk(input.items[pos].gap, kind) ? [pos] : [];

export const seq =
  (...matchers: Matcher[]): Matcher =>
  (input, pos) => {
    let positions = [pos];
    for (const matcher of matchers) {
      positions = unique(positions.flatMap((p) => matcher(input, p)));
      if (!positions.length) return [];
    }
    return positions;
  };

export const alt =
  (...matchers: Matcher[]): Matcher =>
  (input, pos) =>
    unique(matchers.flatMap((matcher) => matcher(input, pos)));

export const opt = (matcher: Matcher): Matcher => alt(empty, matcher);

export const spaced = (kind: Gap, ...matchers: Matcher[]): Matcher =>
  seq(
    ...matchers.flatMap((matcher, i) => (i ? [ws(kind), matcher] : [matcher])),
  );

export const then = (kind: Gap, matcher: Matcher): Matcher =>
  seq(ws(kind), matcher);

export function rep(
  matcher: Matcher,
  min: number,
  max: number,
  separator: Matcher = ws('any'),
): Matcher {
  return (input, pos) => {
    const results = new Set<number>(min === 0 ? [pos] : []);
    let frontier = [pos];
    const limit = Math.min(max, input.items.length + min + 1);
    for (let count = 1; count <= limit && frontier.length; count++) {
      const next = unique(
        frontier.flatMap((p) =>
          (count === 1 ? [p] : separator(input, p)).flatMap((start) =>
            matcher(input, start),
          ),
        ),
      );
      if (count >= min) next.forEach((end) => results.add(end));
      frontier = next;
    }
    return [...results];
  };
}

export const punct =
  (is: (node: ValueNode) => boolean, before: Gap, after: Gap): Matcher =>
  (input, pos) => {
    const item = input.items[pos];
    if (!item || !gapOk(item.gap, before) || !is(item.node)) return [];
    const next = input.items[pos + 1];
    return next && gapOk(next.gap, after) ? [pos + 1] : [];
  };

export const comma = (before: Gap = 'opt', after: Gap = 'opt'): Matcher =>
  punct(isComma, before, after);

export const slash = (before: Gap = 'opt', after: Gap = 'opt'): Matcher =>
  punct((node) => isDelim(node, '/'), before, after);

export const list = (
  matcher: Matcher,
  separator: Matcher = comma(),
  min = 1,
  max = Infinity,
): Matcher => rep(matcher, min, max, separator);

export function unordered(
  matchers: Matcher[],
  min = 1,
  separator: Matcher = ws('any'),
  required: number[] = [],
): Matcher {
  const mask = required.reduce((bits, index) => bits | (1 << index), 0);
  return (input, pos) => {
    const results = new Set<number>();
    const visit = (p: number, used: number, count: number) => {
      if (count >= min && (used & mask) === mask) results.add(p);
      matchers.forEach((matcher, index) => {
        if (used & (1 << index)) return;
        const starts = count === 0 ? [p] : separator(input, p);
        for (const start of starts) {
          for (const end of matcher(input, start)) {
            if (end > start) visit(end, used | (1 << index), count + 1);
          }
        }
      });
    };
    visit(pos, 0, 0);
    return [...results];
  };
}

export interface MatchOptions {
  edges?: boolean;
}

export const matchesInput = (
  matcher: Matcher,
  input: Input,
  { edges = false }: MatchOptions = {},
): boolean =>
  (edges || (input.leading === '' && input.trailing === '')) &&
  matcher(input, 0).includes(input.items.length);

export const matchesNodes = (
  matcher: Matcher,
  source: string,
  nodes: ValueNode[],
  options?: MatchOptions,
): boolean => matchesInput(matcher, toInput(source, nodes), options);

export function matchesValue(
  matcher: Matcher,
  value: string,
  options?: MatchOptions,
): boolean {
  const parsed = parseValue(value);
  return parsed.balanced && matchesNodes(matcher, value, parsed.nodes, options);
}
