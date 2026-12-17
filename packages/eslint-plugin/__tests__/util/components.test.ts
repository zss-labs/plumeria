import { isFunction } from '../../src/util/components';

test('distinguishes a function declaration from its identifier', () => {
  const id = { type: 'Identifier', name: 'Button' } as const;
  expect(isFunction(id)).toBe(false);
  expect(
    isFunction({
      type: 'FunctionDeclaration',
      id,
      params: [],
      body: { type: 'BlockStatement', body: [] },
    }),
  ).toBe(true);
});
