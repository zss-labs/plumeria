import path from 'node:path';
import { Linter } from 'eslint';
import * as parser from '@typescript-eslint/parser';
import ts from 'typescript';
import { validateValues } from '../../src/rules/validate-values';

const CORE = path.join(__dirname, '..', '..', '..', 'core');
const HEADER = [
  '/// <reference path="./lib/css.d.ts" />',
  "import * as css from '@plumeria/core';",
  'declare const key: `:${string}`;',
];

const reportedByLint = (
  lines: string[],
  mode?: 'normal' | 'strict',
  filename = 'styles.ts',
): string[] => {
  const messages = new Linter().verify(
    [...HEADER, ...lines].join('\n'),
    [
      {
        files: ['**/*.{js,ts,tsx}'],
        languageOptions: { parser },
        plugins: { plumeria: { rules: { values: validateValues } } },
        rules: { 'plumeria/values': mode ? ['warn', { mode }] : 'warn' },
      },
    ],
    filename,
  );
  expect(messages.filter(({ ruleId }) => ruleId === null)).toEqual([]);
  const reported = new Set(messages.map(({ line }) => line));
  return lines.filter((_, i) => reported.has(i + HEADER.length + 1));
};

const reportedByTypes = (lines: string[]): string[] => {
  const file = path.join(CORE, 'validate-values-mode.ts');
  const text = [...HEADER, ...lines].join('\n');
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    skipLibCheck: true,
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, getSourceFile } = host;
  host.fileExists = (name) => name === file || fileExists(name);
  host.getSourceFile = (name, ...rest) =>
    name === file
      ? ts.createSourceFile(name, text, ts.ScriptTarget.ESNext, true)
      : getSourceFile(name, ...rest);
  const program = ts.createProgram([file], options, host);
  const source = program.getSourceFile(file)!;
  const reported = new Set(
    program
      .getSemanticDiagnostics(source)
      .map(({ start }) => source.getLineAndCharacterOfPosition(start!).line),
  );
  return lines.filter((_, i) => reported.has(i + HEADER.length));
};

const styles = (values: [string, string | number][]): string[] =>
  values.map(
    ([property, value]) =>
      `css.create({ s: { ${property}: ${JSON.stringify(value)} } });`,
  );

const typed = [
  ...styles([
    ['color', 'rde'],
    ['padding', '4pxx'],
    ['padding', '4px -4px'],
    ['border', '1px soild red'],
    ['font', 'bogus'],
    ['fontStyle', 'itlic'],
    ['animationDuration', '-1s'],
    ['background', 'rde blue'],
    ['alignItems', 'center center'],
    ['color', 'red ! important x'],
    ['gridAutoRows', '[] 1px []'],
    ['orphans', -1],
    ['columnCount', 1.5],
  ]),
  "css.create({ s: { color: 'rde' as const } });",
  "css.create({ s: { color: 'rde' } as const });",
  "css.create({ s: { color: 'rde' } } as const);",
  "css.create({ s: { ':hover': { color: 'rde' } } });",
  "css.create({ s: { ...{ color: 'rde' } } });",
];

const untyped = [
  ...styles([
    ['width', 'calc(1px + 1s)'],
    ['width', 'calc(1px'],
    ['color', 5],
    ['font', '1001 16px serif'],
    ['font', '-12px Arial'],
    ['font', '16px/-2 Arial'],
    ['background', '0 0 / -1px'],
    ['fontStyle', 'oblique 100deg'],
    ['fontWeight', '1001'],
    ['gridColumn', '0'],
    ['transition', '-1s -2s'],
    ['willChange', 'auto, opacity'],
    ['strokeWidth', '-5%'],
    ['boxShadow', '1px 1px -1px'],
    ['all', 'bogus'],
    ['textCombineUpright', 'digits 5'],
  ]),
  "css.create({ s: (x: string) => ({ color: 'rde' }) });",
  "css.create({ s: { color: 'rde' as string } });",
  "css.create<{ s: { color: string } }>({ s: { color: 'rde' } });",
  "css.keyframes({ from: { color: 'rde' } });",
  "css.viewTransitionClass({ old: { color: 'rde' } });",
  "css.positionTry({ width: '10xp' });",
];

// The rule cannot see the type of a computed key, so both report these.
const shared = ["css.create({ s: { [key]: { color: 'rde' } } });"];

const valid = styles([
  ['color', 'red'],
  ['font', '16px/1.5 Arial'],
  ['background', '-10px 0 / 1px red'],
  ['fontStyle', 'oblique -10deg'],
  ['textCombineUpright', 'digits 4'],
  ['width', 'calc(100% - 1px)'],
]);

describe('validate-values mode', () => {
  const all = [...typed, ...untyped, ...shared, ...valid];

  it('strict reports every invalid value', () => {
    expect(reportedByLint(all, 'strict')).toEqual([
      ...typed,
      ...untyped,
      ...shared,
    ]);
  });

  it('normal leaves out what the types report', () => {
    expect(reportedByLint(typed)).toEqual([]);
    expect(reportedByLint(typed, 'normal')).toEqual([]);
    expect(reportedByLint(untyped)).toEqual(untyped);
  });

  it('normal reports every invalid value outside TypeScript', () => {
    const plain = styles([
      ['color', 'rde'],
      ['border', '1px soild red'],
    ]);
    expect(reportedByLint(plain, 'normal', 'styles.js')).toEqual(plain);
    expect(reportedByLint(plain, 'normal', 'styles.tsx')).toEqual([]);
  });

  it('either normal or the types report what strict reports, not both', () => {
    const types = reportedByTypes(all);
    const normal = reportedByLint(all, 'normal');
    expect(types).toEqual([...typed, ...shared]);
    expect(normal).toEqual([...untyped, ...shared]);
  });
});
