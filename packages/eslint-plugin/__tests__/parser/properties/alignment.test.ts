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

test.each([
  ['alignContent', 'flow-start'],
  ['alignContent', 'unsafe flow-end'],
  ['alignItems', 'flow-start'],
  ['alignItems', 'unsafe flow-end'],
  ['alignSelf', 'flow-start'],
  ['alignSelf', 'unsafe flow-end'],
  ['justifyContent', 'flow-start'],
  ['justifyContent', 'unsafe flow-end'],
  ['justifyItems', 'flow-start'],
  ['justifyItems', 'unsafe flow-end'],
  ['justifySelf', 'flow-start'],
  ['justifySelf', 'unsafe flow-end'],
  ['placeContent', 'safe flow-end unsafe flow-start'],
  ['placeItems', 'flow-start flow-end'],
  ['placeSelf', 'flow-start'],
])('accepts %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(true);
});

test.each([
  ['alignItems', 'flow-center'],
  ['justifySelf', 'flow-start flow-end'],
  ['placeItems', 'safe flow'],
])('rejects %s with %s', (key, value) => {
  expect(isValidValue(key, value)).toBe(false);
});
