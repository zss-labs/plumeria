import { TokenType } from '@csstools/css-tokenizer';
import { tokenizeValue } from '../../src/parser/tokenize';

const idents = (source: string) =>
  tokenizeValue(source)
    .filter((token) => token[0] !== TokenType.EOF)
    .map((token) => [
      token[0],
      token[1],
      token[0] === TokenType.Ident ? token[4].value : null,
    ]);

describe('tokenizeValue', () => {
  it.each([
    ['➡︎', '➡︎'],
    ['a→b', 'a→b'],
    ['-→1', '-→1'],
    ['→1Az_-é', '→1Az_-é'],
    ['\\61→', 'a→'],
    ['→\\62', '→b'],
  ])('reads %s as one identifier', (source, value) => {
    expect(idents(source)).toEqual([[TokenType.Ident, source, value]]);
  });

  it('keeps separate words apart', () => {
    expect(idents('→ a').map((token) => token[1])).toEqual(['→', ' ', 'a']);
  });

  it.each(['→+1', '→1.5', '→+'])(
    'keeps punctuation outside the identifier in %s',
    (source) => {
      expect(idents(source).map((token) => token[1])).toEqual([
        '→',
        source.slice(1),
      ]);
    },
  );

  it('leaves ASCII delimiters alone', () => {
    expect(idents('a+b').map((token) => token[0])).toEqual([
      TokenType.Ident,
      TokenType.Delim,
      TokenType.Ident,
    ]);
  });
});
