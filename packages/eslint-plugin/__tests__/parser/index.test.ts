import { atRuleName, toWords } from '../../src/parser';
test('word lists require content and can require single spaces', () => {
  expect(toWords('', true)).toBeNull();
  expect(toWords('foo(', true)).toBeNull();
  expect(toWords('a  b', true)).toBeNull();
  expect(toWords('a ', true)).toBeNull();
  expect(toWords('a  b', false)).toHaveLength(2);
});

test('at-rule names require a leading at-keyword', () => {
  expect(atRuleName('@media (width > 1px)')).toBe('@media');
  expect(atRuleName('')).toBeNull();
  expect(atRuleName('foo()')).toBeNull();
});
