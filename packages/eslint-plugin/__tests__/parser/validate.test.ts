import { getFoldedValues, matchesValidator } from '../../src/parser/validate';
test('folded keywords are cached by property', () => {
  const values = getFoldedValues('display');
  expect(values.has('block')).toBe(true);
  expect(getFoldedValues('display')).toBe(values);
});

test('unknown properties have no validator', () => {
  expect(matchesValidator('unknownProperty', 'auto')).toBe(false);
});
