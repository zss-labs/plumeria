import { isValidValue, matchesValidator } from '../../../src/parser/validate';

test.each([['justifyTracks', 'start']])('accepts %s with %s', (key, value) => {
  expect(matchesValidator(key, value)).toBe(true);
});

test.each([
  ['justifyItems', 'center'],
  ['justifyItems', 'safe center'],
  ['justifyItems', 'legacy center'],
  ['justifySelf', 'auto'],
  ['justifySelf', 'safe center'],
  ['justifyContent', 'space-between'],
  ['justifyContent', 'safe center'],
  ['placeSelf', 'center'],
  ['placeSelf', 'start end'],
  ['placeItems', 'center'],
  ['placeItems', 'start end'],
  ['placeContent', 'center'],
  ['placeContent', 'space-between'],
  ['alignItems', 'safe center'],
  ['alignItems', 'first baseline'],
  ['alignSelf', 'safe center'],
  ['alignContent', 'safe center'],
  ['alignContent', 'first baseline'],
  ['touchAction', 'pan-x'],
  ['touchAction', 'pan-y pinch-zoom'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});
