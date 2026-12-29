/// <reference path="./sx.d.ts" />

/**
 * Type definitions only. No runtime implementation.\
 * Requires a Plumeria bundler plugin.
 * ```ts
 * type create = <const T extends Record<string, CreateStyleValue>>(rule: CheckCreate<T>) => CreateReturnType<T>;
 * type createTheme = <const T extends CreateTheme>(themeSelector: CreateThemeSelector, rule: T) => CreateThemeReturnType<T>;
 * type createStatic = <const T extends CreateStatic>(rule: T) => T;
 * type keyframes = <const T extends Keyframes>(rule: T) => string;
 * type viewTransitionClass = <const T extends ViewTransition>(rule: T) => string;
 * type positionTry = <const T extends PositionTry>(rule: T) => CSSVariableKey;
 * type varType = <const T extends VarType>(rule: T) => CSSVariableKey;
 * type marker = (id: string, pseudo: string) => Marker;
 * type extended = <I extends string, P extends string>(id: I, pseudo: P) => Extended<I, P>;
 * type use = (...rules: Style[]) => string;
 * ```
 */
declare module '@plumeria/core' {
  import type {
    AtomicClassNameFor,
    AtomicClassStyleFor,
    AtomicStyle,
    AtomicClassStyle,
    Style,
    StyleProps,
    StaticStyles,
    WithoutProperties,
    CSSProperties,
    CreateStyleValue,
    CreateReturnType,
    CreateTheme,
    CreateThemeSelector,
    CreateThemeReturnType,
    CreateStatic,
    Keyframes,
    ViewTransition,
    PositionTry,
    VarType,
    CSSVariableKey,
    Marker,
    Extended,
  } from '#types';
  import type { CheckCreate } from '#typecheck';

  export type {
    AtomicClassNameFor,
    AtomicClassStyleFor,
    AtomicStyle,
    AtomicClassStyle,
    Style,
    StyleProps,
    StaticStyles,
    WithoutProperties,
    CSSProperties,
  };

  export interface Register {}

  export function create<const T extends Record<string, CreateStyleValue>>(
    rule: CheckCreate<T>,
  ): CreateReturnType<T>;
  export type create = typeof create;

  export function createTheme<const T extends CreateTheme>(
    themeSelector: CreateThemeSelector,
    rule: T,
  ): CreateThemeReturnType<T>;
  export type createTheme = typeof createTheme;

  export function createStatic<const T extends CreateStatic>(rule: T): T;
  export type createStatic = typeof createStatic;

  export function keyframes<const T extends Keyframes>(rule: T): string;
  export type keyframes = typeof keyframes;

  export function viewTransitionClass<const T extends ViewTransition>(
    rule: T,
  ): string;
  export type viewTransitionClass = typeof viewTransitionClass;

  export function positionTry<const T extends PositionTry>(
    rule: T,
  ): CSSVariableKey;
  export type positionTry = typeof positionTry;

  export function varType<const T extends VarType>(rule: T): CSSVariableKey;
  export type varType = typeof varType;

  export function marker(id: string, pseudo: string): Marker;
  export type marker = typeof marker;

  export function extended<I extends string, P extends string>(
    id: I,
    pseudo: P,
  ): Extended<I, P>;
  export type extended = typeof extended;

  export function use(...rules: Style[]): string;
  export type use = typeof use;
}
