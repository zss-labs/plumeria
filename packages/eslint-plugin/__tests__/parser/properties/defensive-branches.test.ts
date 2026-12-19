import { parseValue } from '../../../src/parser';
import { numericValue } from '../../../src/parser/primitives';
import { gridValidators } from '../../../src/parser/properties/grid';
import { keywordTokenValidators } from '../../../src/parser/properties/keywordTokens';
import {
  numericGroupValidators,
  numericValidators,
} from '../../../src/parser/properties/numeric';
import { grammar } from '../../../src/parser/properties/shared';

jest.mock('../../../src/parser/primitives', () => {
  const actual = jest.requireActual('../../../src/parser/primitives');
  return { ...actual, numericValue: jest.fn(actual.numericValue) };
});

jest.mock('../../../src/parser/properties/shared', () => {
  const actual = jest.requireActual('../../../src/parser/properties/shared');
  return { ...actual, grammar: jest.fn(actual.grammar) };
});

describe('validator defensive branches with inconsistent parser results', () => {
  test.each(['1fr', ''])(
    'rejects grid areas without valid rows: %s',
    (value) => {
      // Simulate an upstream grammar accepting a non-string or empty input.
      jest.mocked(grammar).mockReturnValueOnce(() => true);
      expect(gridValidators.gridTemplateAreas()(parseValue(value))).toBe(false);
    },
  );

  test('uses zero when a resolution token has no numeric value', () => {
    jest.mocked(numericValue).mockReturnValueOnce(null);
    expect(keywordTokenValidators.imageResolution()(parseValue('2x'))).toBe(
      true,
    );
  });

  test('uses zero when a numeric token has no value', () => {
    jest.mocked(numericValue).mockReturnValueOnce(null);
    expect(numericValidators.strokeMiterlimit()(parseValue('2'))).toBe(false);
  });

  test('rejects a font weight when its lower-bound value is missing', () => {
    jest.mocked(numericValue).mockReturnValueOnce(null);
    expect(numericGroupValidators.fontWeight()(parseValue('400'))).toBe(false);
  });

  test('uses zero when the font weight upper-bound value is missing', () => {
    // The real numericValue returns the same value on both calls.
    jest
      .mocked(numericValue)
      .mockReturnValueOnce(400)
      .mockReturnValueOnce(null);
    expect(numericGroupValidators.fontWeight()(parseValue('400'))).toBe(true);
  });
});
