import { checkInitialValue } from '../../src/parser/syntax';
test('syntax rejects invalid identifiers and unbalanced initial values', () => {
  expect(checkInitialValue('<custom-ident>', '-')).toBe('varTypeMismatch');
  expect(checkInitialValue('<custom-ident>', '日本語')).toBeNull();
  expect(checkInitialValue('<custom-ident>', '-_foo2')).toBeNull();
  expect(checkInitialValue('<number>', 'calc(')).toBe('varTypeMismatch');
  expect(checkInitialValue('auto', '')).toBe('varTypeMismatch');
});

test.each([
  ['<length>', 'calc(1px + 2)', 'varTypeMismatch'],
  ['<length>', 'calc(1px - 2)', 'varTypeMismatch'],
  ['<length>', 'calc(1px * 2px)', 'varTypeMismatch'],
  ['<length>', 'calc(1px / 1px)', 'varTypeMismatch'],
  ['<number>', 'calc(1px / 1px)', null],
  ['<number>', 'calc(1s / 500ms)', null],
  ['<length>', 'calc(2px * 3px / 1px)', null],
  ['<length>', 'calc((2px + 4px) / 2)', null],
  ['<length>', 'min(1px, 2px + 3)', 'varTypeMismatch'],
  ['<number>', 'calc(1 + )', 'varTypeMismatch'],
  ['<length>', 'calc(10px * sin(30deg))', null],
  ['<length>', 'calc(clamp(none, 2px, 3px))', null],
  ['<length>', 'round(5px)', 'varTypeMismatch'],
  ['<length-percentage>', 'calc(10% + 1px)', null],
  ['<length>', 'calc(10% + 1px)', 'varTypeMismatch'],
  ['<length>', 'calc(1em + 1px)', 'varTypeDependent'],
  ['<number>', 'sibling-index()', 'varTypeDependent'],
  ['<length>', 'calc(1px * sibling-count())', 'varTypeDependent'],
  ['<color>', 'rgb(sibling-index() 0 0)', 'varTypeDependent'],
  ['<length-percentage>', 'calc((1px * 2px + 10% * 2px) / 2px)', null],
  ['<length-percentage>', 'calc((10% + 2px) * 20% / 1px)', null],
  ['<length-percentage>', 'calc((10% + 2px) * 2px / 20%)', null],
  ['<length-percentage>', 'calc((10% + 2px) * 20%)', 'varTypeMismatch'],
  ['<length>', 'calc(1px+ 2px)', 'varTypeMismatch'],
  ['<length>', 'calc(1px +(2px))', 'varTypeMismatch'],
  ['<length>', 'calc(-1px + 2px)', null],
  ['<length>', 'calc(2px*3/2)', null],
  ['<number>', 'sin(1deg + 10%)', 'varTypeMismatch'],
  ['<number>', 'sin(1deg + 10deg)', null],
  ['<angle>', 'atan2(10%, 1s)', 'varTypeMismatch'],
  ['<angle>', 'atan2(1s, 10%)', 'varTypeMismatch'],
  ['<angle>', 'atan2(500ms, 1s)', null],
])('math type of %s %s', (syntax, value, expected) => {
  expect(checkInitialValue(syntax, value)).toBe(expected);
});

test('custom identifiers require exactly one token', () => {
  expect(checkInitialValue('<custom-ident>', 'foo bar')).toBe(
    'varTypeMismatch',
  );
});
