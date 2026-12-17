import * as groups from '../../src/parser/properties/groups';
import { ANY_VALUE_PROPERTIES } from '../../src/parser/properties/misc';
import { matchesValidator } from '../../src/parser/validate';

test('grid item properties belong to the unrestricted value group', () => {
  expect(ANY_VALUE_PROPERTIES).toEqual(
    expect.arrayContaining(groups.gridItemProperties),
  );
});

test('numeric properties include rule insets and intrinsic sizes', () => {
  expect(groups.numberValueProperties).toEqual(
    expect.arrayContaining([
      ...groups.ruleInsetProperties,
      ...groups.containIntrinsicProperties,
    ]),
  );
});

test.each([
  [groups.animationIterationCountProperties, '2'],
  [groups.aspectRatioProperties, '16 / 9'],
  [groups.strokeMiterlimitProperties, '4'],
  [groups.strokeDasharrayProperties, '2, 4'],
  [groups.maskBorderOutsetProperties, '2'],
  [groups.maskBorderSliceProperties, '20%'],
  [groups.maskBorderWidthProperties, '2px'],
  [groups.mathDepthProperties, 'add(1)'],
  [groups.initialLetterProperties, '2'],
  [groups.hyphenateLimitCharsProperties, '6 2 2'],
  [groups.shapeImageThresholdProperties, '0.5'],
  [groups.columnsProperties, '2'],
  [groups.flexProperties, '1 0 auto'],
  [groups.borderImageSlice, '20%'],
] as const)('%s validates %s', (properties, value) => {
  for (const property of properties) {
    expect(matchesValidator(property, value)).toBe(true);
    expect(matchesValidator(property, '???')).toBe(false);
  }
});
