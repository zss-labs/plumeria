import type { CheckValue, IsValid, Properties } from 'cssdefs/check';

type Invalid<T> = {
  [K in keyof T]: T[K] extends string | number
    ? K extends keyof Properties
      ? IsValid<K, T[K]> extends true
        ? never
        : K
      : never
    : T[K] extends object
      ? Invalid<T[K]>
      : never;
}[keyof T];
type Nested<T> = {
  [K in keyof T]: T[K] extends string | number
    ? K extends keyof Properties
      ? CheckValue<K, T[K]>
      : T[K]
    : T[K] extends object
      ? Nested<T[K]>
      : T[K];
};
type Styles<T> = {
  [
    K in keyof T as string extends K ? never : `${K & (string | number)}`
  ]: Nested<T[K]>;
};
export type CheckCreate<T> = [Invalid<T>] extends [never] ? T : Styles<T>;
