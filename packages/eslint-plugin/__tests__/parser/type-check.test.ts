import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { typeGrammar } from '../../src/parser/data/typeGrammar';
import { typeGrammarSource, typesAccept } from '../../src/parser/typeCheck';

const CORE = path.join(__dirname, '..', '..', '..', 'core');
const check = path.join(
  path.dirname(
    createRequire(path.join(CORE, 'package.json')).resolve(
      'cssdefs/package.json',
    ),
  ),
  'check.d.ts',
);

type Case = [property: string, value: string | number];

const acceptedByTypes = (cases: Case[]): boolean[] => {
  const file = path.join(CORE, 'type-check.ts');
  const text = [
    "import type { IsValid } from 'cssdefs/check';",
    ...cases.map(
      ([property, value], i) =>
        `export const a${i}: IsValid<'${property}', ${JSON.stringify(value)}> = true;`,
    ),
  ].join('\n');
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    lib: ['lib.es2022.d.ts'],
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
  const diagnostics = program.getSemanticDiagnostics(source);
  expect(
    diagnostics.filter(({ code }) => code !== 2322).map((d) => d.messageText),
  ).toEqual([]);
  const rejected = new Set(
    diagnostics.map(
      ({ start }) => source.getLineAndCharacterOfPosition(start!).line - 1,
    ),
  );
  return cases.map((_, i) => !rejected.has(i));
};

const grammar = JSON.parse(typeGrammar);

const sample = (words: string[]): string[] =>
  words.flatMap((word) =>
    word.startsWith('&')
      ? sample(grammar.shared[word.slice(1)]).slice(0, 2)
      : [word.replace('${n}', '1.5').replace('${s}', 'name')],
  );

const grammarCases: Case[] = Object.entries<[string, string[]]>(
  grammar.properties,
).flatMap(([property, [, alone]], i) => {
  const [first = 'none', second = '1px', third = 'red'] = sample(alone);
  const values: (string | number)[] = [
    `${first} ${second}`,
    `${third} ${first} ${second} 2px`,
    `${second},${first}`,
    `${first} / ${third}`,
    `${first}x`,
    `inherit ${first}`,
    `${first} !important`,
    '-1px 0',
    '2',
    -1,
    1.5,
  ];
  return values
    .filter((_, n) => (n + i) % 2 === 0)
    .map((value): Case => [property, value]);
});

const cases: Case[] = [
  ...grammarCases,
  ['padding', '4px 8px 1rem 0'],
  ['padding', '4px 4px 4px 4px 4px'],
  ['padding', '4px -4px'],
  ['padding', ''],
  ['padding', ' '],
  ['border', '1px soild red'],
  ['border', 'red 1px solid'],
  ['border', '1px\tsolid\tred'],
  ['border', '1px\tsoild\tred'],
  ['border', '1px solid #fff\n'],
  ['color', '#FFF'],
  ['color', '#ffff0'],
  ['color', '#ggg'],
  ['color', '/*#fff#fff'],
  ['color', 'rgb(1 2)'],
  ['color', 'rbg(1 2 3)'],
  ['color', 'var(--x)'],
  ['color', ' UNSET '],
  ['color', 'inherit\r'],
  ['color', '\f unset '],
  ['color', '\u00a0inherit'],
  ['containerName', 'カード'],
  ['containerName', '\n  カード\n  見出し\n'],
  ['containerName', 'カード\t!important'],
  ['containerName', 'カード 12px'],
  ['containerName', 'カード\t12px'],
  ['containerName', '\t12px'],
  ['containerName', '-→1'],
  ['gridRowEnd', '1\t-πA'],
  ['animation', 'フェード 1s ease, 回転 2s'],
  ['fontFamily', '游ゴシック, sans-serif'],
  ['border', '1px 実線 red'],
  ['width', '１px'],
  ['width', '1\n'],
  ['width', '0x1px'],
  ['width', 'Infinitypx'],
  ['color', 'inherit !important'],
  ['color', 'red ! important x'],
  ['width', 'calc(2 * (1px + 1s))'],
  ['width', 'calc(1px + mni(1px, 2px))'],
  ['width', 'CLAMP(1px, 2px, 3px)'],
  ['width', '-webkit-fill-available'],
  ['width', '1e3px'],
  ['width', '1.px'],
  ['width', '1px/* comment */'],
  ['width', '\\31 px'],
  ['background', 'url(a(b).png) no-repeat'],
  ['background', '0 0 / -1px'],
  ['background', 'rde blue'],
  ['background', 'none, red'],
  ['transition', '\n  color 1s,\n  opacity 2s\n'],
  ['transition', '\n\t\tcolor 1s,\n\t\topacity 2s\n\t'],
  ['transition', '\n\t\tcolor 1s,\n\t\topacity 2sx\n\t'],
  ['transition', 'opacity 200m ease-in'],
  ['animation', 'spin 1s eaes-in infinite'],
  ['animation', '9zz 1s'],
  ['animationName', 'spin, inherit'],
  ['font', 'italic bold 16px/1.5 Inter, sans-serif'],
  ['font', '1001 16px serif'],
  ['fontFamily', 'Arial,\nserif'],
  ['fontFamily', 'Arial,,serif'],
  ['fontFamily', '"Inter", serif'],
  ['fontFamily', 'ainherit'],
  ['gridTemplateColumns', '[full-start] 1fr [full-end]'],
  ['gridTemplateColumns', '[] 1fr ['],
  ['gridArea', '1 / 2 / 3 / 4'],
  ['gridArea', '1 / 2 / 3 / 4 / 5'],
  ['boxShadow', 'inset 0 1px 2px red, 0 0 1px blue'],
  ['boxShadow', 'inset inset 1px 1px'],
  ['zIndex', '1.5'],
  ['textCombineUpright', 'digits 5'],
];

test('the grammar comes from the installed cssdefs', () => {
  expect(typeGrammarSource()).toBe(
    createHash('sha256')
      .update(fs.readFileSync(check, 'utf8'))
      .digest('hex')
      .slice(0, 16),
  );
});

test('accepts exactly the values that the types accept', () => {
  const expected = acceptedByTypes(cases);
  const count = expected.filter(Boolean).length;
  expect(count).toBeGreaterThan(cases.length / 5);
  expect(count).toBeLessThan((cases.length * 4) / 5);
  expect(
    cases
      .filter(([property, value], i) => {
        return typesAccept(property, value) !== expected[i];
      })
      .map(([property, value]) => `${property}: ${JSON.stringify(value)}`),
  ).toEqual([]);
});

test('leaves a property that the types do not know to the rule', () => {
  expect(typesAccept('all', 'bogus')).toBe(true);
});
