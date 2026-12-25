import fs from 'node:fs';
import path from 'node:path';
import { JSX_MODULES, defaultConfigName, installed } from './detect';
import {
  addImport,
  appendAtArray,
  appendInside,
  appendToConfigList,
  callsFunction,
  callsMethod,
  closerOf,
  declaresMember,
  importedFrom,
  moduleKindOf,
  pluginsArrayOf,
  readsMember,
  wrapDefaultExport,
} from './source';
import type { ModuleKind } from './source';
import type { Bundler, Detected, JsxFramework, PackageManager } from './detect';

export type Spelling = 'logical' | 'physical' | 'none';

export interface Answers {
  spelling: Spelling;
  sizes: boolean;
  styleProp: string;
  stylePropOnly: boolean;
  eslint: boolean;
  install: boolean;
}

export type Action =
  | {
      kind: 'install';
      label: string;
      note: string;
      command: string;
      packages: string[];
    }
  | {
      kind: 'write';
      label: string;
      note: string;
      file: string;
      contents: string;
    }
  | {
      kind: 'patch';
      label: string;
      note: string;
      file: string;
      contents: string;
    }
  | {
      kind: 'manual';
      label: string;
      note: string;
      file: string;
      snippet: string;
    }
  | { kind: 'skip'; label: string; note: string; file: string };

export const DEFAULT_STYLE_PROP = 'sx';

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

const RESERVED = new Set(['className', 'key', 'ref', 'children', 'style']);

export const assertStyleProp = (value: string): string => {
  if (!IDENTIFIER.test(value))
    throw new Error(`"${value}" is not a valid identifier`);
  if (RESERVED.has(value))
    throw new Error(`"${value}" is already used by React`);
  return value;
};

export const DEFAULT_ANSWERS: Answers = {
  spelling: 'none',
  sizes: false,
  styleProp: DEFAULT_STYLE_PROP,
  stylePropOnly: true,
  eslint: true,
  install: true,
};

const UNPLUGIN_METHOD: Record<Bundler, string> = {
  next: 'next',
  vite: 'vite',
  astro: 'vite',
  webpack: 'webpack',
  rsbuild: 'rsbuild',
  rspack: 'rspack',
  rollup: 'rollup',
  rolldown: 'rolldown',
  esbuild: 'esbuild',
  farm: 'farm',
  bun: 'bun',
};

const INSTALL: Record<PackageManager, string> = {
  npm: 'npm i -D',
  pnpm: 'pnpm add -D',
  yarn: 'yarn add -D',
  bun: 'bun add -d',
};

export const rejectedSpelling = (
  spelling: Spelling,
): 'logical' | 'physical' | undefined =>
  spelling === 'none'
    ? undefined
    : spelling === 'logical'
      ? 'physical'
      : 'logical';

export const compilerOption = (answers: Answers): string | undefined => {
  const rejected = rejectedSpelling(answers.spelling);
  if (!rejected) return undefined;
  const name =
    rejected === 'logical'
      ? 'withoutLogicalProperties'
      : 'withoutPhysicalProperties';
  return `${name}: ${answers.sizes ? '{ sizes: true }' : 'true'}`;
};

export const spellingRule = (answers: Answers): string | undefined => {
  const rejected = rejectedSpelling(answers.spelling);
  if (!rejected) return undefined;
  const name = `'@plumeria/no-${rejected}-properties'`;
  return answers.sizes
    ? `${name}: ['error', { sizes: true }]`
    : `${name}: 'error'`;
};

export const lintRules = (answers: Answers): string[] =>
  [
    spellingRule(answers),
    answers.stylePropOnly ? `'@plumeria/no-use-in-jsx': 'error'` : undefined,
  ].filter((rule): rule is string => rule !== undefined);

export const pluginOptions = (answers: Answers): string => {
  const entries: string[] = [];
  if (answers.styleProp !== DEFAULT_STYLE_PROP) {
    entries.push(`styleProp: '${answers.styleProp}'`);
  }
  const policy = compilerOption(answers);
  if (policy) entries.push(policy);
  return entries.length === 0 ? '' : `{ ${entries.join(', ')} }`;
};

export const pluginCall = (
  bundler: Bundler,
  answers: Answers,
  local = 'plumeria',
): string => `${local}.${UNPLUGIN_METHOD[bundler]}(${pluginOptions(answers)})`;

export const declarationSource = (
  answers: Answers,
): string => `import '@plumeria/core';

declare module '@plumeria/core' {
  interface Register {
    styleProp: '${answers.styleProp}';
  }
}
`;

const JSX_TYPE_PARAMETERS: Record<JsxFramework, [string, string]> = {
  preact: ['', ''],
  preact10: ['', ''],
  preact11: ['', ''],
  qwik: ['<E extends Element>', '<T extends Element>'],
  solid: ['<T>', '<T>'],
};

export const jsxDeclarationSource = (
  jsx: JsxFramework,
  answers: Answers,
): string => {
  const [html, svg] = JSX_TYPE_PARAMETERS[jsx];
  const interfaces = [
    `interface HTMLAttributes${html} {`,
    `  ${answers.styleProp}?: Style;`,
    `}`,
    `interface SVGAttributes${svg} {`,
    `  ${answers.styleProp}?: Style;`,
    `}`,
  ];
  const namespaced = [
    `namespace JSX {`,
    ...interfaces.map((line) => `  ${line}`),
    `}`,
  ];
  const body = [
    ...(jsx === 'preact10' || jsx === 'solid' ? [] : interfaces),
    ...(jsx === 'preact11' || jsx === 'qwik' ? [] : namespaced),
  ];

  return `import '${JSX_MODULES[jsx]}';
import type { Style } from '@plumeria/core';

declare module '${JSX_MODULES[jsx]}' {
${body.map((line) => `  ${line}`).join('\n')}
}
`;
};

const nextOptions = (answers: Answers): string => {
  const options = pluginOptions(answers);
  return options === '' ? '' : `, ${options}`;
};

export const bundlerSource = (
  bundler: Bundler,
  answers: Answers,
  typescript: boolean,
): string | undefined => {
  if (bundler === 'next') {
    return typescript
      ? `import type { NextConfig } from 'next';
import { withPlumeria } from '@plumeria/next-plugin';

const nextConfig: NextConfig = {};

export default withPlumeria(nextConfig${nextOptions(answers)});
`
      : `import { withPlumeria } from '@plumeria/next-plugin';

export default withPlumeria({}${nextOptions(answers)});
`;
  }
  if (bundler === 'vite' || bundler === 'rsbuild') {
    const source = bundler === 'vite' ? 'vite' : '@rsbuild/core';
    return `import { defineConfig } from '${source}';
import plumeria from '@plumeria/unplugin';

export default defineConfig({
  plugins: [${pluginCall(bundler, answers)}],
});
`;
  }
  if (bundler === 'astro') {
    return `import { defineConfig } from 'astro/config';
import plumeria from '@plumeria/unplugin';

export default defineConfig({
  vite: {
    plugins: [${pluginCall(bundler, answers)}],
  },
});
`;
  }
  return undefined;
};

const settingsLines = (answers: Answers): string[] =>
  answers.styleProp === DEFAULT_STYLE_PROP
    ? []
    : [
        `settings: {`,
        `  plumeria: { styleProp: '${answers.styleProp}' },`,
        `},`,
      ];

export const eslintSource = (answers: Answers, typescript: boolean): string => {
  const rules = lintRules(answers);

  const block = [
    `  {`,
    `    files: ['**/*.{${typescript ? 'ts,tsx' : 'js,jsx'}}'],`,
    typescript ? `    languageOptions: {` : undefined,
    typescript ? `      parserOptions: { projectService: true },` : undefined,
    typescript ? `    },` : undefined,
    rules.length > 0 ? `    rules: {` : undefined,
    ...rules.map((rule) => `      ${rule},`),
    rules.length > 0 ? `    },` : undefined,
    ...settingsLines(answers).map((line) => `    ${line}`),
    `  },`,
  ].filter((line): line is string => line !== undefined);

  const head = [
    `import eslint from '@eslint/js';`,
    typescript ? `import tseslint from 'typescript-eslint';` : undefined,
    `import { defineConfig } from 'eslint/config';`,
    `import plumeria from '@plumeria/eslint-plugin';`,
  ].filter((line): line is string => line !== undefined);

  const configs = [
    `  eslint.configs.recommended,`,
    typescript ? `  tseslint.configs.recommended,` : undefined,
    `  plumeria.configs.recommended,`,
  ].filter((line): line is string => line !== undefined);

  return `${head.join('\n')}

export default defineConfig(
${configs.join('\n')}
${block.join('\n')}
);
`;
};

export const eslintEntries = (
  answers: Answers,
  typescript: boolean,
): string[] => {
  const rules = lintRules(answers);

  const settings = settingsLines(answers);
  const entries = ['plumeria.configs.recommended'];
  if (rules.length > 0 || settings.length > 0) {
    entries.push(
      [
        `{`,
        `  files: ['**/*.{${typescript ? 'ts,tsx' : 'js,jsx'}}'],`,
        rules.length > 0 ? `  rules: {` : undefined,
        ...rules.map((rule) => `    ${rule},`),
        rules.length > 0 ? `  },` : undefined,
        ...settings.map((line) => `  ${line}`),
        `}`,
      ]
        .filter((line): line is string => line !== undefined)
        .join('\n'),
    );
  }
  return entries;
};

const guardsByScript = (detected: Detected): boolean =>
  detected.bundler === 'esbuild' || detected.bundler === 'bun';

export const packages = (detected: Detected, answers: Answers): string[] => {
  const present = installed(detected.manifest);
  const wanted = [
    '@plumeria/core',
    detected.bundler === 'next'
      ? '@plumeria/next-plugin'
      : '@plumeria/unplugin',
  ];

  if (answers.eslint) {
    wanted.push('@plumeria/eslint-plugin');
    if (!detected.eslintConfig && !detected.oxlintConfig) {
      wanted.push('eslint', '@eslint/js');
      if (detected.typescript) wanted.push('typescript-eslint');
    }
  }

  return wanted.filter((name) => !(name in present));
};

export const installCommand = (
  manager: PackageManager,
  names: readonly string[],
): string => `${INSTALL[manager]} ${names.join(' ')}`;

const indentOfJson = (source: string): number => {
  const match = /\n(\s+)"/.exec(source);
  return match ? match[1].length : 2;
};

export const buildScript = (existing: string, styleProp: string): string =>
  styleProp === DEFAULT_STYLE_PROP
    ? `plumeria-lint -- ${existing}`
    : `plumeria-lint --style-prop ${styleProp} -- ${existing}`;

export const plan = (detected: Detected, answers: Answers): Action[] => {
  const actions: Action[] = [];
  const names = packages(detected, answers);

  if (names.length > 0) {
    actions.push({
      kind: 'install',
      label: 'install',
      note: names.join(' '),
      command: installCommand(detected.packageManager, names),
      packages: names,
    });
  }

  if (detected.declaration) {
    actions.push(
      detected.jsx &&
        !declaresMember(
          fs.readFileSync(
            path.join(detected.root, detected.declaration),
            'utf8',
          ),
          JSX_MODULES[detected.jsx],
          answers.styleProp,
        )
        ? {
            kind: 'manual',
            label: 'manual',
            note: `declare ${answers.styleProp} here`,
            file: detected.declaration,
            snippet: jsxDeclarationSource(detected.jsx, answers).trimEnd(),
          }
        : {
            kind: 'skip',
            label: 'skip',
            note: 'already declares the styling prop',
            file: detected.declaration,
          },
    );
  } else if (detected.jsx) {
    const file = declarationFile(detected);
    const source = jsxDeclarationSource(detected.jsx, answers);
    actions.push(
      fs.existsSync(path.join(detected.root, file))
        ? {
            kind: 'manual',
            label: 'manual',
            note: 'add to the declarations already there',
            file,
            snippet: source.trimEnd(),
          }
        : {
            kind: 'write',
            label: 'write',
            note: answers.styleProp,
            file,
            contents: source,
          },
    );
  } else if (answers.styleProp !== DEFAULT_STYLE_PROP) {
    actions.push({
      kind: 'write',
      label: 'write',
      note: answers.styleProp,
      file: declarationFile(detected),
      contents: declarationSource(answers),
    });
  }

  actions.push(bundlerAction(detected, answers));
  if (answers.eslint) actions.push(eslintAction(detected, answers));
  if (answers.eslint && guardsByScript(detected))
    actions.push(scriptAction(detected, answers));

  return actions;
};

const declarationFile = (detected: Detected): string =>
  fs
    .statSync(path.join(detected.root, 'src'), { throwIfNoEntry: false })
    ?.isDirectory()
    ? 'src/plumeria.d.ts'
    : 'plumeria.d.ts';

const read = (detected: Detected, file: string): string =>
  fs.readFileSync(path.join(detected.root, file), 'utf8');

const bundlerAction = (detected: Detected, answers: Answers): Action => {
  const { bundler, bundlerConfig, typescript } = detected;
  const call = pluginCall(bundler, answers);

  if (!bundlerConfig) {
    const fresh = bundlerSource(bundler, answers, typescript);
    const file = defaultConfigName(bundler, typescript);
    if (!fresh) {
      return {
        kind: 'manual',
        label: 'manual',
        note:
          bundler === 'esbuild' || bundler === 'bun'
            ? 'add the plugin to the build script'
            : `no ${bundler} config found`,
        file,
        snippet: snippetFor(bundler, call),
      };
    }
    return {
      kind: 'write',
      label: 'write',
      note: bundler,
      file,
      contents: fresh,
    };
  }

  const source = read(detected, bundlerConfig);
  const kind = moduleKindOf(bundlerConfig, source);

  if (bundler === 'next') {
    const { names, rest } = importedFrom(source, '@plumeria/next-plugin');
    const local = names.find((name) => callsFunction(rest, name));
    if (local) {
      return {
        kind: 'skip',
        label: 'skip',
        note: 'withPlumeria is already applied',
        file: bundlerConfig,
      };
    }

    const bound = names[0];
    const wrapped = wrapDefaultExport(
      bound
        ? source
        : addImport(
            source,
            NAMED_IMPORTS[kind]('withPlumeria', '@plumeria/next-plugin'),
          ),
      bound ?? 'withPlumeria',
      nextOptions(answers),
    );
    return wrapped
      ? {
          kind: 'patch',
          label: 'patch',
          note: `${bound ?? 'withPlumeria'}(...)`,
          file: bundlerConfig,
          contents: wrapped,
        }
      : {
          kind: 'manual',
          label: 'manual',
          note: 'no default export to wrap',
          file: bundlerConfig,
          snippet: snippetFor(bundler, call),
        };
  }

  const { names, rest } = importedFrom(source, '@plumeria/unplugin');
  const used = names.find((name) => callsMethod(rest, name));
  if (used) {
    return {
      kind: 'skip',
      label: 'skip',
      note: 'the plugin is already registered',
      file: bundlerConfig,
    };
  }

  const bound = names[0];
  const entry = pluginCall(bundler, answers, bound ?? 'plumeria');
  const imported = bound
    ? source
    : addImport(source, IMPORTS[kind]('plumeria', '@plumeria/unplugin'));

  const at = pluginsArrayOf(imported);
  const patched =
    (at === undefined ? undefined : appendAtArray(imported, at, entry)) ??
    (bundler === 'astro' ? addViteBlock(imported, entry) : undefined);
  return patched
    ? {
        kind: 'patch',
        label: 'patch',
        note: entry,
        file: bundlerConfig,
        contents: patched,
      }
    : {
        kind: 'manual',
        label: 'manual',
        note: 'no plugins array of its own to extend',
        file: bundlerConfig,
        snippet: snippetFor(bundler, call),
      };
};

const IMPORTS: Record<ModuleKind, (name: string, specifier: string) => string> =
  {
    esm: (name, specifier) => `import ${name} from '${specifier}';`,
    cjs: (name, specifier) =>
      `const ${name} = require('${specifier}').default;`,
  };

const NAMED_IMPORTS: Record<
  ModuleKind,
  (name: string, specifier: string) => string
> = {
  esm: (name, specifier) => `import { ${name} } from '${specifier}';`,
  cjs: (name, specifier) => `const { ${name} } = require('${specifier}');`,
};

const addViteBlock = (source: string, call: string): string | undefined => {
  const match = /\bdefineConfig\s*\(/.exec(source);
  if (!match) return undefined;
  const open = source.indexOf('{', match.index + match[0].length - 1);
  if (open === -1 || open > closerOf(source, match.index + match[0].length - 1))
    return undefined;
  return appendInside(source, open, [`vite: {\n  plugins: [${call}],\n}`]);
};

const snippetFor = (bundler: Bundler, call: string): string => {
  if (bundler === 'next') {
    return `import { withPlumeria } from '@plumeria/next-plugin';\n\nexport default withPlumeria(nextConfig);`;
  }
  const imported = `import plumeria from '@plumeria/unplugin';`;
  if (bundler === 'astro') {
    return `${imported}\n\nvite: {\n  plugins: [${call}],\n}`;
  }
  return `${imported}\n\nplugins: [${call}]`;
};

export const OXLINT_PLUGIN = {
  name: '@plumeria',
  specifier: '@plumeria/eslint-plugin/oxlint-plugin',
};

export const OXLINT_RECOMMENDED: Record<string, 'error' | 'warn'> = {
  '@plumeria/custom-props-require-import': 'error',
  '@plumeria/no-combinator': 'error',
  '@plumeria/no-destructure': 'error',
  '@plumeria/no-important': 'error',
  '@plumeria/no-inline-object': 'error',
  '@plumeria/no-inner-call': 'error',
  '@plumeria/no-invalid-selector': 'error',
  '@plumeria/no-mixed-styling-props': 'error',
  '@plumeria/no-mutable-binding': 'error',
  '@plumeria/no-order-dependent-overlap': 'error',
  '@plumeria/no-style-prop-relay': 'error',
  '@plumeria/no-unknown-css-properties': 'error',
  '@plumeria/no-unresolved-composition': 'error',
  '@plumeria/no-unused-keys': 'warn',
  '@plumeria/expand-border-shorthands': 'warn',
  '@plumeria/format-properties': 'warn',
  '@plumeria/sort-properties': 'warn',
  '@plumeria/validate-at-rules': 'warn',
  '@plumeria/validate-pseudos': 'warn',
  '@plumeria/validate-values': 'warn',
};

type JsonObject = Record<string, unknown>;

const isJsonObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const oxlintEntries = (answers: Answers): JsonObject => {
  const rules: JsonObject = { ...OXLINT_RECOMMENDED };
  const rejected = rejectedSpelling(answers.spelling);
  if (rejected) {
    rules[`@plumeria/no-${rejected}-properties`] = answers.sizes
      ? ['error', { sizes: true }]
      : 'error';
  }
  if (answers.stylePropOnly) rules['@plumeria/no-use-in-jsx'] = 'error';
  const entries: JsonObject = { jsPlugins: [OXLINT_PLUGIN], rules };
  if (answers.styleProp !== DEFAULT_STYLE_PROP) {
    entries.settings = { plumeria: { styleProp: answers.styleProp } };
  }
  return entries;
};

const oxlintAction = (
  detected: Detected,
  answers: Answers,
  file: string,
): Action => {
  const source = read(detected, file);
  if (source.includes(OXLINT_PLUGIN.specifier)) {
    return {
      kind: 'skip',
      label: 'skip',
      note: 'the plugin is already configured',
      file,
    };
  }

  const entries = oxlintEntries(answers);
  let config: unknown;
  try {
    config = JSON.parse(source);
  } catch {
    config = undefined;
  }
  if (!isJsonObject(config)) {
    return {
      kind: 'manual',
      label: 'manual',
      note: 'merge into the oxlint config',
      file,
      snippet: JSON.stringify(entries, null, 2),
    };
  }

  const merged: JsonObject = {
    ...config,
    jsPlugins: [
      ...(Array.isArray(config.jsPlugins) ? config.jsPlugins : []),
      OXLINT_PLUGIN,
    ],
    rules: {
      ...(isJsonObject(config.rules) ? config.rules : {}),
      ...(entries.rules as JsonObject),
    },
  };
  if (entries.settings) {
    merged.settings = {
      ...(isJsonObject(config.settings) ? config.settings : {}),
      ...(entries.settings as JsonObject),
    };
  }
  return {
    kind: 'patch',
    label: 'patch',
    note: 'jsPlugins @plumeria',
    file,
    contents: `${JSON.stringify(merged, null, indentOfJson(source))}\n`,
  };
};

const eslintAction = (detected: Detected, answers: Answers): Action => {
  const { eslintConfig, oxlintConfig, typescript } = detected;
  const entries = eslintEntries(answers, typescript);

  if (!eslintConfig && oxlintConfig) {
    return oxlintAction(detected, answers, oxlintConfig);
  }

  if (!eslintConfig) {
    return {
      kind: 'write',
      label: 'write',
      note: 'plumeria.configs.recommended',
      file: typescript ? 'eslint.config.ts' : 'eslint.config.mjs',
      contents: eslintSource(answers, typescript),
    };
  }

  if (!eslintConfig.startsWith('eslint.config.')) {
    return {
      kind: 'manual',
      label: 'manual',
      note: 'flat config only',
      file: eslintConfig,
      snippet: `{\n  "plugins": ["@plumeria"],\n  "extends": ["plugin:@plumeria/recommended"]\n}`,
    };
  }

  const source = read(detected, eslintConfig);
  const { names, rest } = importedFrom(source, '@plumeria/eslint-plugin');
  const used = names.find((name) => readsMember(rest, name, 'configs'));
  if (used) {
    return {
      kind: 'skip',
      label: 'skip',
      note: 'the plugin is already configured',
      file: eslintConfig,
    };
  }

  const bound = names[0] ?? 'plumeria';
  const patched = appendToConfigList(
    names.length > 0
      ? source
      : addImport(
          source,
          moduleKindOf(eslintConfig, source) === 'cjs'
            ? `const plumeria = require('@plumeria/eslint-plugin');`
            : `import plumeria from '@plumeria/eslint-plugin';`,
        ),
    entries.map((entry) =>
      entry.replace(/^plumeria\.configs\b/, `${bound}.configs`),
    ),
  );
  return patched
    ? {
        kind: 'patch',
        label: 'patch',
        note: `${bound}.configs.recommended`,
        file: eslintConfig,
        contents: patched,
      }
    : {
        kind: 'manual',
        label: 'manual',
        note: 'no config list to extend',
        file: eslintConfig,
        snippet: entries.join(',\n'),
      };
};

const scriptAction = (detected: Detected, answers: Answers): Action => {
  const source = read(detected, 'package.json');
  const manifest = JSON.parse(source) as { scripts?: Record<string, string> };
  const scripts = { ...manifest.scripts };
  const notes: string[] = [];

  const existing = scripts.build;
  if (existing && existing.includes('plumerialint')) {
    scripts.build = existing.replace(/plumerialint/g, 'plumeria-lint');
    notes.push(`build: ${scripts.build}`);
  } else if (existing && !existing.includes('plumeria-lint')) {
    scripts.build = buildScript(existing, answers.styleProp);
    notes.push(`build: ${scripts.build}`);
  }

  if (notes.length === 0) {
    return {
      kind: 'skip',
      label: 'skip',
      note: existing
        ? 'the scripts already carry it'
        : 'no build script to guard',
      file: 'package.json',
    };
  }

  return {
    kind: 'patch',
    label: 'patch',
    note: notes.join(', '),
    file: 'package.json',
    contents: `${JSON.stringify({ ...manifest, scripts }, null, indentOfJson(source))}\n`,
  };
};
