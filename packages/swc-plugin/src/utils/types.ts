import { CSSProperties } from 'zss-engine';
import type { ObjectExpression, Expression } from '@swc/types';

// Basic primitives (types handled by the implementation)
type CSSPrimitive = string | number | boolean;

// Nestable CSS value types for recursive structures
export type CSSValue = CSSPrimitive | CSSObject;
export type CSSObject = {
  [key: string]: CSSValue;
};

// Table types for various CSS constructs
export type StaticTable = Record<string, CSSValue>; // varName -> object
export type KeyframesHashTable = Record<string, string>; // varName -> hash
export type KeyframesObjectTable = Record<string, CSSObject>; // hashKey: { string: { string: string | number }, ... }
export type ViewTransitionHashTable = Record<string, string>; // varName -> hash
export type VarTypeHashTable = Record<string, string>; // varName -> hash
export type PositionTryHashTable = Record<string, string>; // varName -> hash
export type ViewTransitionObjectTable = Record<string, CSSObject>; // hashKey: { new: { string: string| number }, old: { string: string| number } }
export type CreateThemeObjectTable = Record<string, CSSObject>; // { string: { varName: { varName: value }, ... } }
export type CreateHashTable = Record<string, string>; // varName -> hash
export type CreateObjectTable = Record<string, CSSObject>; // hash -> { sx: { prop: value }, ... }
export type CreateFunctionTable = Record<string, ObjectExpression>; // varName -> create argument holding function keys
export type CreateAtomicMapTable = Record<
  string,
  Record<string, Record<string, string>>
>;
export type CreateStaticHashTable = Record<string, string>; // varName -> hash
export type CreateStaticObjectTable = Record<string, CSSObject>;
export type CreateThemeHashTable = Record<string, string>; // varName -> hash
export type CreateThemeSelectorTable = Record<string, string>; // hash -> CSS selector

export interface Condition {
  test: Expression;
  truthy: boolean;
  keyed?: { options: string[]; option: number | null };
}

export interface TableEntry {
  key: string;
  styleObj: CSSObject;
  classString: string;
  spanStart: number;
  filePath: string;
  hasVars?: boolean;
  conditions?: Condition[];
  dynamicCalls?: Expression[];
  slot?: number;
}

export interface Tables {
  staticTable: StaticTable;
  keyframesHashTable: KeyframesHashTable;
  keyframesObjectTable: KeyframesObjectTable;
  viewTransitionHashTable: ViewTransitionHashTable;
  viewTransitionObjectTable: ViewTransitionObjectTable;
  varTypeHashTable?: VarTypeHashTable;
  varTypeObjectTable?: Record<string, CSSObject>;
  positionTryHashTable?: PositionTryHashTable;
  positionTryObjectTable?: Record<string, CSSObject>;
  createThemeHashTable: CreateThemeHashTable;
  createThemeSelectorTable: CreateThemeSelectorTable;
  createThemeObjectTable: CreateThemeObjectTable;
  createHashTable: CreateHashTable;
  createObjectTable: CreateObjectTable;
  createFunctionTable: CreateFunctionTable;
  createAtomicMapTable: CreateAtomicMapTable;
  createStaticHashTable: CreateStaticHashTable;
  createStaticObjectTable: CreateStaticObjectTable;
  componentPropsTable?: Record<string, Record<string, TableEntry[]>>;
  styleReceiverTable?: Record<string, string[]>;
}

export type CreateTheme = {
  [key: string]: {
    default: string;
    theme: string;
  };
};

export type ViewTransition = {
  group?: CSSProperties;
  imagePair?: CSSProperties;
  new?: CSSProperties;
  old?: CSSProperties;
};

export type SheetSink = (sheet: string) => void;
