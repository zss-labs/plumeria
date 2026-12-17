import { tokenize, TokenType, type CSSToken } from '@csstools/css-tokenizer';

const isSymbolDelim = (token: CSSToken): boolean =>
  token[0] === TokenType.Delim && token[4].value.codePointAt(0)! >= 0x80;

const isIdentChars = (raw: string): boolean => {
  for (const char of raw) {
    const code = char.codePointAt(0)!;
    const ascii =
      (code >= 0x30 && code <= 0x39) ||
      (code >= 0x41 && code <= 0x5a) ||
      (code >= 0x61 && code <= 0x7a) ||
      char === '_' ||
      char === '-';
    if (!ascii && code < 0x80) return false;
  }
  return true;
};

const isIdentPart = (token: CSSToken): boolean =>
  token[0] === TokenType.Ident ||
  isSymbolDelim(token) ||
  ((token[0] === TokenType.Number ||
    token[0] === TokenType.Dimension ||
    token[0] === TokenType.Delim) &&
    isIdentChars(token[1]));

const decodedText = (token: CSSToken): string =>
  token[0] === TokenType.Ident || token[0] === TokenType.Delim
    ? token[4].value
    : token[1];

export function tokenizeValue(source: string): CSSToken[] {
  const tokens = tokenize({ css: source });
  const merged: CSSToken[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!isSymbolDelim(token)) {
      merged.push(token);
      continue;
    }
    let start = token[2];
    let value = decodedText(token);
    const previous = merged[merged.length - 1];
    if (
      previous &&
      previous[3] + 1 === start &&
      (previous[0] === TokenType.Ident ||
        (previous[0] === TokenType.Delim && previous[1] === '-'))
    ) {
      merged.pop();
      start = previous[2];
      value = decodedText(previous) + value;
    }
    let end = token[3];
    while (
      i + 1 < tokens.length &&
      tokens[i + 1][2] === end + 1 &&
      isIdentPart(tokens[i + 1])
    ) {
      const next = tokens[++i];
      end = next[3];
      value += decodedText(next);
    }
    merged.push([
      TokenType.Ident,
      source.slice(start, end + 1),
      start,
      end,
      { value },
    ]);
  }
  return merged;
}
