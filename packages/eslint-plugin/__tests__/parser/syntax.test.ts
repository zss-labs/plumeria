import { checkInitialValue } from '../../src/parser/syntax';
test('syntax rejects invalid identifiers and unbalanced initial values', () => {
  expect(checkInitialValue('<custom-ident>', '-')).toBe('varTypeMismatch');
  expect(checkInitialValue('<custom-ident>', '日本語')).toBe('varTypeMismatch');
  expect(checkInitialValue('<custom-ident>', '-_foo2')).toBeNull();
  expect(checkInitialValue('<number>', 'calc(')).toBe('varTypeMismatch');
  expect(checkInitialValue('auto', '')).toBe('varTypeMismatch');
});

test('custom identifiers require exactly one token', () => {
  expect(checkInitialValue('<custom-ident>', 'foo bar')).toBe(
    'varTypeMismatch',
  );
});
