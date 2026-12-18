import { atRuleName, toWords } from '../../src/parser';
test('word lists require content and treat comments as whitespace', () => {
  expect(toWords('')).toBeNull();
  expect(toWords('foo(')).toBeNull();
  expect(toWords('a ')).toBeNull();
  expect(toWords('a  b')).toHaveLength(2);
  expect(toWords('a\t/*x*/\nb')).toHaveLength(2);
});

test('at-rule names require a leading at-keyword', () => {
  expect(atRuleName('@media (width > 1px)')).toBe('@media');
  expect(atRuleName('')).toBeNull();
  expect(atRuleName('foo()')).toBeNull();
});
