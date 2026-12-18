import { isComma } from '../../src/parser';
import { keyword } from '../../src/parser/primitives';
import {
  comma,
  empty,
  matchesValue,
  punct,
  seq,
  unordered,
  ws,
} from '../../src/parser/grammar';
test('grammar checks balance, punctuation gaps and progress', () => {
  const list = seq(keyword('a'), comma('none', 'any'), keyword('b'));
  expect(matchesValue(list, 'a, b')).toBe(true);
  expect(
    matchesValue(
      seq(keyword('a'), punct(isComma, 'none', 'none'), keyword('b')),
      'a,b',
    ),
  ).toBe(true);
  expect(matchesValue(list, 'a,')).toBe(false);
  expect(matchesValue(list, 'a,\n  b')).toBe(true);
  expect(matchesValue(list, 'a,b')).toBe(false);
  expect(matchesValue(list, 'a, b(')).toBe(false);
  expect(matchesValue(seq(ws(), keyword('a')), ' a', { edges: true })).toBe(
    true,
  );
  expect(matchesValue(unordered([empty], 1, ws()), '')).toBe(false);
});
