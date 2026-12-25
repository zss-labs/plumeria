import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { detect } from '../src/detect';
import {
  DEFAULT_ANSWERS,
  DEFAULT_STYLE_PROP,
  assertStyleProp,
  buildScript,
  bundlerSource,
  compilerOption,
  declarationSource,
  eslintEntries,
  eslintSource,
  installCommand,
  OXLINT_RECOMMENDED,
  packages,
  plan,
  pluginCall,
  pluginOptions,
  rejectedSpelling,
  spellingRule,
} from '../src/setup';
import type { Action, Answers } from '../src/setup';

const add = (dir: string, name: string, content: string) => {
  const file = path.join(dir, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
};

const answers = (fields: Partial<Answers> = {}): Answers => ({
  ...DEFAULT_ANSWERS,
  ...fields,
});

const on = (actions: Action[], file: string): Action => {
  const action = actions.find((a) => a.kind !== 'install' && a.file === file);
  if (!action) throw new Error(`nothing planned for ${file}`);
  return action;
};

const contentsOf = (action: Action): string => {
  if (action.kind !== 'write' && action.kind !== 'patch') {
    throw new Error(`${action.kind} carries no contents`);
  }
  return action.contents;
};

const NEXT_CONFIG = `import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
`;

const VITE_CONFIG = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`;

describe('source generators', () => {
  it('accepts identifiers and rejects invalid or reserved style props', () => {
    expect(assertStyleProp('$style')).toBe('$style');
    expect(() => assertStyleProp('style-prop')).toThrow(/valid identifier/);
    expect(() => assertStyleProp('className')).toThrow(/used by React/);
  });

  it('exposes setup defaults and helpers', () => {
    expect(DEFAULT_STYLE_PROP).toBe('sx');
    expect(rejectedSpelling('none')).toBeUndefined();
    expect(packages).toEqual(expect.any(Function));
  });

  it('covers JavaScript and unsupported fresh bundler forms', () => {
    expect(bundlerSource('next', answers(), false)).toContain(
      'withPlumeria({})',
    );
    expect(bundlerSource('astro', answers(), true)).toContain('vite:');
    expect(bundlerSource('rsbuild', answers(), true)).toContain(
      "from '@rsbuild/core'",
    );
    expect(bundlerSource('webpack', answers(), true)).toBeUndefined();
    expect(eslintSource(answers(), false)).toContain('**/*.{js,jsx}');
    expect(eslintEntries(answers({ stylePropOnly: false }), false)).toEqual([
      'plumeria.configs.recommended',
    ]);
  });

  it('names a renamed styling prop in the ESLint settings', () => {
    expect(eslintSource(answers(), true)).not.toContain('settings:');
    expect(
      eslintEntries(answers({ styleProp: 'classStyle' }), false)[1],
    ).toContain("files: ['**/*.{js,jsx}']");
    const source = eslintSource(answers({ styleProp: 'classStyle' }), true);
    expect(source).toContain("      plumeria: { styleProp: 'classStyle' },");
    expect(
      eslintEntries(
        answers({ styleProp: 'classStyle', stylePropOnly: false }),
        true,
      ),
    ).toEqual([
      'plumeria.configs.recommended',
      [
        '{',
        "  files: ['**/*.{ts,tsx}'],",
        '  settings: {',
        "    plumeria: { styleProp: 'classStyle' },",
        '  },',
        '}',
      ].join('\n'),
    ]);
  });

  it('covers plugin, script, and package-manager variants', () => {
    expect(pluginOptions(answers({ styleProp: 'classStyle' }))).toContain(
      "styleProp: 'classStyle'",
    );
    expect(pluginCall('bun', answers(), 'p')).toBe('p.bun()');
    expect(buildScript('vite build', 'sx')).toBe('plumeria-lint -- vite build');
    expect(buildScript('vite build', 'classStyle')).toBe(
      'plumeria-lint --style-prop classStyle -- vite build',
    );
    expect(installCommand('yarn', ['a'])).toBe('yarn add -D a');
    expect(installCommand('bun', ['a'])).toBe('bun add -d a');
  });
});

describe('the spelling answer', () => {
  it('rejects the counterpart on both sides', () => {
    expect(compilerOption(answers({ spelling: 'logical' }))).toBe(
      'withoutPhysicalProperties: true',
    );
    expect(spellingRule(answers({ spelling: 'logical' }))).toBe(
      "'@plumeria/no-physical-properties': 'error'",
    );
    expect(compilerOption(answers({ spelling: 'physical' }))).toBe(
      'withoutLogicalProperties: true',
    );
    expect(spellingRule(answers({ spelling: 'physical' }))).toBe(
      "'@plumeria/no-logical-properties': 'error'",
    );
  });

  it('carries the size axis to both sides', () => {
    const both = answers({ spelling: 'physical', sizes: true });
    expect(compilerOption(both)).toBe(
      'withoutLogicalProperties: { sizes: true }',
    );
    expect(spellingRule(both)).toBe(
      "'@plumeria/no-logical-properties': ['error', { sizes: true }]",
    );
  });

  it('sets neither side when no spelling is enforced', () => {
    expect(compilerOption(answers({ spelling: 'none' }))).toBeUndefined();
    expect(spellingRule(answers({ spelling: 'none' }))).toBeUndefined();
  });
});

describe('the declaration', () => {
  it('registers the prop the project renamed to', () => {
    const source = declarationSource(answers({ styleProp: 'classStyle' }));
    expect(source).toContain("import '@plumeria/core';");
    expect(source).toContain("declare module '@plumeria/core' {");
    expect(source).toContain("styleProp: 'classStyle';");
  });
});

let dir: string;

const useTempProject = () => {
  beforeEach(() => {
    dir = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-setup-')),
    );
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });
};

const project = (
  fields: Record<string, unknown>,
  files: Record<string, string>,
) => {
  add(dir, 'package.json', `${JSON.stringify(fields, null, 2)}\n`);
  for (const [name, content] of Object.entries(files)) add(dir, name, content);
};

describe('plan', () => {
  useTempProject();

  it('wraps the Next config and carries the policy into it', () => {
    project(
      {
        name: 'app',
        scripts: { build: 'next build' },
        dependencies: { next: '^16.3.1' },
      },
      { 'next.config.ts': NEXT_CONFIG, 'tsconfig.json': '{}' },
    );

    const actions = plan(
      detect(dir),
      answers({ spelling: 'physical', sizes: true }),
    );
    const patched = contentsOf(on(actions, 'next.config.ts'));

    expect(patched).toContain(
      "import { withPlumeria } from '@plumeria/next-plugin';",
    );
    expect(patched).toContain(
      'export default withPlumeria(nextConfig, { withoutLogicalProperties: { sizes: true } });',
    );
  });

  it('writes no declaration for the default prop', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      { 'vite.config.ts': VITE_CONFIG, 'tsconfig.json': '{}' },
    );

    expect(
      plan(detect(dir), answers()).some(
        (action) =>
          action.kind !== 'install' && action.file.endsWith('plumeria.d.ts'),
      ),
    ).toBe(false);
  });

  it('declares a renamed prop in src when the project has one', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      {
        'vite.config.ts': VITE_CONFIG,
        'tsconfig.json': '{}',
        'src/main.tsx': '',
      },
    );

    expect(
      on(
        plan(detect(dir), answers({ styleProp: 'classStyle' })),
        'src/plumeria.d.ts',
      ).kind,
    ).toBe('write');
  });

  it('declares a renamed prop at the root without src', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      { 'vite.config.ts': VITE_CONFIG, 'tsconfig.json': '{}' },
    );

    expect(
      on(
        plan(detect(dir), answers({ styleProp: 'classStyle' })),
        'plumeria.d.ts',
      ).kind,
    ).toBe('write');
  });

  it.each([
    [{ preact: '^11.3.0' }, "declare module 'preact' {\n  interface HTML"],
    [
      { preact: '^10.29.0', react: 'npm:@preact/compat@^18.0.0' },
      "declare module 'preact' {\n  namespace JSX {\n    interface HTML",
    ],
    [
      { preact: 'latest' },
      "declare module 'preact' {\n  interface HTMLAttributes {\n    sx?: Style;\n  }\n  interface SVGAttributes {\n    sx?: Style;\n  }\n  namespace JSX {\n    interface HTMLAttributes {",
    ],
    [
      { '@builder.io/qwik': '^1.20.0' },
      "declare module '@builder.io/qwik' {\n  interface HTMLAttributes<E extends Element> {\n    sx?: Style;",
    ],
    [
      { 'solid-js': '^2.0.6', '@solidjs/web': '^2.0.6' },
      "declare module '@solidjs/web' {\n  namespace JSX {\n    interface HTMLAttributes<T> {\n      sx?: Style;",
    ],
  ])('declares the prop on the JSX types of %j', (dependencies, expected) => {
    project(
      { name: 'app', dependencies, devDependencies: { vite: '^8.0.13' } },
      {
        'vite.config.ts': VITE_CONFIG,
        'tsconfig.json': '{}',
        'src/main.tsx': '',
      },
    );

    const written = on(plan(detect(dir), answers()), 'src/plumeria.d.ts');
    expect(contentsOf(written)).toContain(expected);

    add(dir, 'src/plumeria.d.ts', contentsOf(written));
    expect(on(plan(detect(dir), answers()), 'src/plumeria.d.ts').kind).toBe(
      'skip',
    );
  });

  it('declares a renamed prop on the JSX types of the framework', () => {
    project(
      {
        name: 'app',
        dependencies: { preact: '^11.3.0' },
        devDependencies: { vite: '^8.0.13' },
      },
      { 'vite.config.ts': VITE_CONFIG, 'tsconfig.json': '{}' },
    );

    expect(
      contentsOf(
        on(
          plan(detect(dir), answers({ styleProp: 'classStyle' })),
          'plumeria.d.ts',
        ),
      ),
    ).toContain('classStyle?: Style;');
  });

  it('keeps a declaration the project already has', () => {
    const files = { 'vite.config.ts': VITE_CONFIG, 'tsconfig.json': '{}' };
    const manifest = {
      name: 'app',
      dependencies: { preact: '^11.3.0' },
      devDependencies: { vite: '^8.0.13' },
    };
    project(manifest, {
      ...files,
      'types.d.ts': `import type { Style } from '@plumeria/core';

declare module 'preact' {
  interface HTMLAttributes {
    // classStyle?: Style;
    sx?: Style;
  }
}
`,
    });
    const actions = plan(detect(dir), answers());
    expect(on(actions, 'types.d.ts').kind).toBe('skip');
    expect(() => on(actions, 'plumeria.d.ts')).toThrow();

    const renamed = on(
      plan(detect(dir), answers({ styleProp: 'classStyle' })),
      'types.d.ts',
    );
    expect(renamed.kind).toBe('manual');
    if (renamed.kind === 'manual')
      expect(renamed.snippet).toContain('classStyle?: Style;');
  });

  it('hands back the declaration when plumeria.d.ts holds something else', () => {
    project(
      {
        name: 'app',
        dependencies: { preact: '^11.3.0' },
        devDependencies: { vite: '^8.0.13' },
      },
      {
        'vite.config.ts': VITE_CONFIG,
        'tsconfig.json': '{}',
        'plumeria.d.ts': "import '@plumeria/core';\n",
      },
    );

    expect(on(plan(detect(dir), answers()), 'plumeria.d.ts').kind).toBe(
      'manual',
    );
  });

  it('registers the unplugin and carries the policy into it', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      { 'vite.config.ts': VITE_CONFIG, 'tsconfig.json': '{}' },
    );

    const actions = plan(
      detect(dir),
      answers({ spelling: 'logical', styleProp: 'classStyle' }),
    );
    const patched = contentsOf(on(actions, 'vite.config.ts'));

    expect(patched).toContain("import plumeria from '@plumeria/unplugin';");
    expect(patched).toContain(
      "plugins: [react(), plumeria.vite({ styleProp: 'classStyle', withoutPhysicalProperties: true })]",
    );
  });

  it('writes a config when the bundler has none', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      { 'tsconfig.json': '{}' },
    );

    const action = on(plan(detect(dir), answers()), 'vite.config.ts');
    expect(action.kind).toBe('write');
    expect(contentsOf(action)).toContain('plugins: [plumeria.vite()]');
  });

  it('hands back a snippet when the plugin cannot be placed', () => {
    project({ name: 'app', devDependencies: { esbuild: '^0.28.0' } }, {});

    const actions = plan(detect(dir), answers({ eslint: false }));
    const manual = actions.find((action) => action.kind === 'manual');
    expect(manual).toBeDefined();
    if (manual?.kind !== 'manual') throw new Error('expected a manual action');
    expect(manual.snippet).toContain('plugins: [plumeria.esbuild()]');
  });

  it('describes a fresh Bun build as build-script work', () => {
    project({ name: 'app' }, {});

    const action = plan(detect(dir, 'bun'), answers({ eslint: false })).find(
      (candidate) => candidate.kind === 'manual',
    );
    expect(action).toMatchObject({
      kind: 'manual',
      note: 'add the plugin to the build script',
    });
  });

  it('reports a missing config for another unsupported bundler', () => {
    project({ name: 'app' }, {});

    const action = plan(
      detect(dir, 'webpack'),
      answers({ eslint: false }),
    ).find((candidate) => candidate.kind === 'manual');
    expect(action).toMatchObject({
      kind: 'manual',
      note: 'no webpack config found',
    });
  });

  it('puts the opt-in rules in the ESLint config it writes', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      { 'tsconfig.json': '{}' },
    );

    const written = contentsOf(
      on(
        plan(detect(dir), answers({ spelling: 'logical' })),
        'eslint.config.ts',
      ),
    );
    expect(written).toContain('plumeria.configs.recommended,');
    expect(written).toContain("'@plumeria/no-physical-properties': 'error',");
    expect(written).toContain('parserOptions: { projectService: true }');
  });

  it('leaves the opt-in rules out when they were not asked for', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      { 'tsconfig.json': '{}' },
    );

    const written = contentsOf(
      on(
        plan(detect(dir), answers({ stylePropOnly: false })),
        'eslint.config.ts',
      ),
    );
    expect(written).toContain('plumeria.configs.recommended,');
    expect(written).not.toContain('rules:');
  });

  it('keeps css.use() out of JSX files by default', () => {
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' } },
      { 'tsconfig.json': '{}' },
    );

    const written = contentsOf(
      on(plan(detect(dir), answers()), 'eslint.config.ts'),
    );
    expect(written).toContain("'@plumeria/no-use-in-jsx': 'error',");
    expect(eslintEntries(answers(), true)[1]).toContain(
      "    '@plumeria/no-use-in-jsx': 'error',",
    );
  });

  it('guards the build script of a bundler the plugin cannot lint', () => {
    project(
      {
        name: 'app',
        scripts: { build: 'node build.mjs' },
        devDependencies: { esbuild: '^0.28.0' },
      },
      { 'tsconfig.json': '{}' },
    );

    const patched = JSON.parse(
      contentsOf(on(plan(detect(dir), answers()), 'package.json')),
    ) as {
      scripts: Record<string, string>;
    };
    expect(patched.scripts.build).toBe('plumeria-lint -- node build.mjs');
  });

  it('explains when there is no build script to guard', () => {
    project(
      { name: 'app', devDependencies: { esbuild: '^0.28.0' } },
      { 'tsconfig.json': '{}' },
    );
    expect(on(plan(detect(dir), answers()), 'package.json')).toMatchObject({
      kind: 'skip',
      note: 'no build script to guard',
    });
  });

  it('skips a build script that already runs plumeria-lint', () => {
    project(
      {
        name: 'app',
        scripts: { build: 'plumeria-lint -- node build.mjs' },
        devDependencies: { esbuild: '^0.28.0' },
      },
      { 'tsconfig.json': '{}' },
    );
    expect(on(plan(detect(dir), answers()), 'package.json')).toMatchObject({
      kind: 'skip',
      note: 'the scripts already carry it',
    });
  });

  it('renames plumerialint to plumeria-lint in the build script', () => {
    project(
      {
        name: 'app',
        scripts: {
          build: 'plumerialint --style-prop classStyle -- node build.mjs',
        },
        devDependencies: { esbuild: '^0.28.0' },
      },
      { 'tsconfig.json': '{}' },
    );

    const patched = JSON.parse(
      contentsOf(on(plan(detect(dir), answers()), 'package.json')),
    ) as {
      scripts: Record<string, string>;
    };
    expect(patched.scripts.build).toBe(
      'plumeria-lint --style-prop classStyle -- node build.mjs',
    );
  });

  it('names a renamed styling prop in the guarded build script', () => {
    project(
      {
        name: 'app',
        scripts: { build: 'node build.mjs' },
        devDependencies: { esbuild: '^0.28.0' },
      },
      { 'tsconfig.json': '{}' },
    );

    const patched = JSON.parse(
      contentsOf(
        on(
          plan(detect(dir), answers({ styleProp: 'classStyle' })),
          'package.json',
        ),
      ),
    ) as {
      scripts: Record<string, string>;
    };
    expect(patched.scripts.build).toBe(
      'plumeria-lint --style-prop classStyle -- node build.mjs',
    );
  });

  it('leaves the build script alone where the plugin lints the build', () => {
    project(
      {
        name: 'app',
        scripts: { build: 'tsc -b && vite build' },
        devDependencies: { vite: '^8.0.13' },
      },
      { 'tsconfig.json': '{}' },
    );

    expect(() => on(plan(detect(dir), answers()), 'package.json')).toThrow(
      'nothing planned for package.json',
    );
  });

  it('installs only what is missing', () => {
    project(
      {
        name: 'app',
        devDependencies: {
          vite: '^8.0.13',
          '@plumeria/core': '^19.1.1',
          oxlint: '1.67.0',
        },
      },
      { 'tsconfig.json': '{}', 'eslint.config.ts': 'export default [];\n' },
    );

    const install = plan(detect(dir), answers()).find(
      (action) => action.kind === 'install',
    );
    if (install?.kind !== 'install')
      throw new Error('expected an install action');
    expect(install.packages).toEqual([
      '@plumeria/unplugin',
      '@plumeria/eslint-plugin',
    ]);
  });

  it('writes nothing twice', () => {
    project(
      {
        name: 'app',
        scripts: { build: 'plumeria-lint -- vite build' },
        devDependencies: { vite: '^8.0.13' },
      },
      {
        'tsconfig.json': '{}',
        'plumeria.d.ts': '/// <reference types="@plumeria/core/sx" />\n',
        'vite.config.ts': `import plumeria from '@plumeria/unplugin';\n\nexport default { plugins: [plumeria.vite()] };\n`,
        'eslint.config.ts': `import plumeria from '@plumeria/eslint-plugin';\n\nexport default [plumeria.configs.recommended];\n`,
      },
    );

    const actions = plan(detect(dir), answers());
    expect(
      actions
        .filter((action) => action.kind !== 'install')
        .every((action) => action.kind === 'skip'),
    ).toBe(true);
  });

  it('supports CommonJS imports for Next and unplugin configs', () => {
    project(
      { dependencies: { next: '1' } },
      { 'next.config.cjs': 'module.exports = {};\n' },
    );
    expect(
      contentsOf(on(plan(detect(dir), answers()), 'next.config.cjs')),
    ).toContain("const { withPlumeria } = require('@plumeria/next-plugin');");

    fs.rmSync(path.join(dir, 'next.config.cjs'));
    project(
      { devDependencies: { webpack: '1' } },
      { 'webpack.config.cjs': 'module.exports = { plugins: [] };\n' },
    );
    expect(
      contentsOf(on(plan(detect(dir), answers()), 'webpack.config.cjs')),
    ).toContain("const plumeria = require('@plumeria/unplugin').default;");
  });

  it('recognizes an applied Next wrapper and reports an unwrappable config', () => {
    project(
      { dependencies: { next: '1' } },
      {
        'next.config.ts': `import { withPlumeria } from '@plumeria/next-plugin';\n\nexport default withPlumeria({});\n`,
      },
    );
    expect(on(plan(detect(dir), answers()), 'next.config.ts').kind).toBe(
      'skip',
    );

    add(
      dir,
      'next.config.ts',
      `const nextConfig = {};\nconsole.log(nextConfig);\n`,
    );
    const action = on(plan(detect(dir), answers()), 'next.config.ts');
    expect(action.kind).toBe('manual');
    if (action.kind === 'manual') {
      expect(action.snippet).toContain('withPlumeria(nextConfig)');
    }
  });

  it('adds an Astro vite block and explains malformed configs', () => {
    project(
      { devDependencies: { astro: '1' } },
      { 'astro.config.ts': `export default defineConfig({});\n` },
    );
    expect(
      contentsOf(on(plan(detect(dir), answers()), 'astro.config.ts')),
    ).toContain('vite: {');

    add(dir, 'astro.config.ts', `export default {};\n`);
    let action = on(plan(detect(dir), answers()), 'astro.config.ts');
    expect(action.kind).toBe('manual');
    if (action.kind === 'manual') expect(action.snippet).toContain('vite: {');

    add(dir, 'astro.config.ts', `export default defineConfig();\n`);
    action = on(plan(detect(dir), answers()), 'astro.config.ts');
    expect(action.kind).toBe('manual');

    add(
      dir,
      'astro.config.ts',
      `export default defineConfig();\nconst later = {};\n`,
    );
    action = on(plan(detect(dir), answers()), 'astro.config.ts');
    expect(action.kind).toBe('manual');
  });

  it('reports legacy and unextendable ESLint configs', () => {
    project(
      { devDependencies: { vite: '1' } },
      { '.eslintrc.json': '{}', 'vite.config.ts': VITE_CONFIG },
    );
    expect(on(plan(detect(dir), answers()), '.eslintrc.json').kind).toBe(
      'manual',
    );

    fs.rmSync(path.join(dir, '.eslintrc.json'));
    add(dir, 'eslint.config.cjs', 'module.exports = value;\n');
    const action = on(plan(detect(dir), answers()), 'eslint.config.cjs');
    expect(action.kind).toBe('manual');
    if (action.kind === 'manual') {
      expect(action.snippet).toContain('plumeria.configs.recommended');
    }
  });

  it('writes a JavaScript ESLint config and can skip installation', () => {
    project(
      {
        scripts: { build: 'vite build' },
        devDependencies: {
          vite: '1',
          '@plumeria/core': '1',
          '@plumeria/unplugin': '1',
          '@plumeria/eslint-plugin': '1',
          oxlint: '1',
          eslint: '1',
          '@eslint/js': '1',
        },
      },
      { 'vite.config.js': VITE_CONFIG },
    );
    const actions = plan(detect(dir), answers());
    expect(on(actions, 'eslint.config.mjs').kind).toBe('write');
    expect(actions.some((action) => action.kind === 'install')).toBe(false);
  });

  it('adds the plugin to an oxlint config instead of writing an ESLint config', () => {
    project(
      { devDependencies: { vite: '1', oxlint: '1' } },
      {
        'vite.config.ts': VITE_CONFIG,
        '.oxlintrc.json': `{\n    "plugins": ["typescript"],\n    "rules": { "no-debugger": "error" }\n}\n`,
      },
    );
    const actions = plan(
      detect(dir),
      answers({ spelling: 'logical', sizes: true, styleProp: 'classStyle' }),
    );
    expect(
      actions.some(
        (action) =>
          action.kind !== 'install' && action.file.startsWith('eslint.config'),
      ),
    ).toBe(false);
    const install = actions.find((action) => action.kind === 'install');
    expect(install?.kind === 'install' && install.packages).not.toContain(
      'eslint',
    );

    const action = on(actions, '.oxlintrc.json');
    expect(action.kind).toBe('patch');
    const contents = contentsOf(action);
    expect(contents).toContain('\n    "plugins"');
    const config = JSON.parse(contents);
    expect(config.plugins).toEqual(['typescript']);
    expect(config.jsPlugins).toEqual([
      { name: '@plumeria', specifier: '@plumeria/eslint-plugin/oxlint-plugin' },
    ]);
    expect(config.rules['no-debugger']).toBe('error');
    expect(config.rules['@plumeria/no-unknown-css-properties']).toBe('error');
    expect(config.rules['@plumeria/no-physical-properties']).toEqual([
      'error',
      { sizes: true },
    ]);
    expect(config.settings).toEqual({ plumeria: { styleProp: 'classStyle' } });
  });

  it('merges oxlint entries over non-object fields', () => {
    project(
      { devDependencies: { vite: '1', oxlint: '1' } },
      {
        'vite.config.ts': VITE_CONFIG,
        '.oxlintrc.json': JSON.stringify({
          jsPlugins: false,
          rules: false,
          settings: { project: true },
        }),
      },
    );
    const action = on(
      plan(
        detect(dir),
        answers({ spelling: 'logical', sizes: false, styleProp: 'classStyle' }),
      ),
      '.oxlintrc.json',
    );
    const config = JSON.parse(contentsOf(action));
    expect(config.jsPlugins).toEqual([
      { name: '@plumeria', specifier: '@plumeria/eslint-plugin/oxlint-plugin' },
    ]);
    expect(config.rules['@plumeria/no-physical-properties']).toBe('error');
    expect(config.settings).toEqual({
      project: true,
      plumeria: { styleProp: 'classStyle' },
    });

    add(
      dir,
      '.oxlintrc.json',
      JSON.stringify({ jsPlugins: ['other'], rules: { existing: 'warn' } }),
    );
    const defaultConfig = JSON.parse(
      contentsOf(on(plan(detect(dir), answers()), '.oxlintrc.json')),
    );
    expect(defaultConfig.jsPlugins).toEqual([
      'other',
      { name: '@plumeria', specifier: '@plumeria/eslint-plugin/oxlint-plugin' },
    ]);
    expect(defaultConfig.rules.existing).toBe('warn');
    expect(defaultConfig.settings).toBeUndefined();
  });

  it('skips an oxlint config that already loads the plugin and hands over one with comments', () => {
    project(
      { devDependencies: { vite: '1' } },
      {
        'vite.config.ts': VITE_CONFIG,
        '.oxlintrc.json': `{ "jsPlugins": ["@plumeria/eslint-plugin/oxlint-plugin"] }\n`,
      },
    );
    expect(on(plan(detect(dir), answers()), '.oxlintrc.json').kind).toBe(
      'skip',
    );

    add(dir, '.oxlintrc.json', `{\n  // project rules\n  "rules": {}\n}\n`);
    const action = on(
      plan(detect(dir), answers({ stylePropOnly: false })),
      '.oxlintrc.json',
    );
    expect(action.kind).toBe('manual');
    if (action.kind === 'manual') {
      expect(JSON.parse(action.snippet).rules).toEqual(OXLINT_RECOMMENDED);
    }
    const strict = on(plan(detect(dir), answers()), '.oxlintrc.json');
    if (strict.kind === 'manual') {
      expect(JSON.parse(strict.snippet).rules).toEqual({
        ...OXLINT_RECOMMENDED,
        '@plumeria/no-use-in-jsx': 'error',
      });
    }
  });

  it('prefers the ESLint config when both linters are configured', () => {
    project(
      { devDependencies: { vite: '1' } },
      {
        'vite.config.ts': VITE_CONFIG,
        'eslint.config.mjs': 'export default [];\n',
        '.oxlintrc.json': '{}\n',
      },
    );
    const actions = plan(detect(dir), answers());
    expect(on(actions, 'eslint.config.mjs').kind).toBe('patch');
    expect(() => on(actions, '.oxlintrc.json')).toThrow();
  });

  it('keeps the oxlint rules in step with the recommended oxlint config', () => {
    const shipped = JSON.parse(
      fs.readFileSync(
        path.join(__dirname, '../../eslint-plugin/oxlint.json'),
        'utf8',
      ),
    );
    expect(OXLINT_RECOMMENDED).toEqual(shipped.rules);
  });

  it('preserves compact package JSON indentation', () => {
    add(
      dir,
      'package.json',
      JSON.stringify({
        scripts: { build: 'node build.mjs' },
        devDependencies: { esbuild: '1' },
      }),
    );
    const patched = contentsOf(
      on(plan(detect(dir), answers()), 'package.json'),
    );
    expect(patched).toContain('\n  "scripts"');
  });
});

describe('what a config already carries', () => {
  useTempProject();

  const vite = (
    fields: Record<string, unknown>,
    files: Record<string, string>,
  ) =>
    project(
      { name: 'app', devDependencies: { vite: '^8.0.13' }, ...fields },
      {
        'tsconfig.json': '{}',
        ...files,
      },
    );

  it('leaves a sibling plugins array alone', () => {
    vite(
      {},
      {
        'vite.config.ts': `import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    plugins: [],
  },
  plugins: [react()],
});
`,
      },
    );

    const patched = contentsOf(
      on(plan(detect(dir), answers()), 'vite.config.ts'),
    );
    expect(patched).toContain('plugins: [react(), plumeria.vite()],');
    expect(patched).toContain('    plugins: [],\n');
  });

  it('registers in a config a callback returns', () => {
    vite(
      {},
      {
        'vite.config.ts': `import { defineConfig, type UserConfig } from 'vite';
import { qwikVite } from '@builder.io/qwik/optimizer';
import { qwikCity } from '@builder.io/qwik-city/vite';

export default defineConfig(({ command, mode }): UserConfig => {
  return {
    plugins: [
      qwikCity(),
      qwikVite(),
    ],
  };
});
`,
      },
    );

    expect(contentsOf(on(plan(detect(dir), answers()), 'vite.config.ts')))
      .toContain(`    plugins: [
      qwikCity(),
      qwikVite(),
      plumeria.vite(),
    ],
`);
  });

  it.each([
    `export default defineConfig(({ mode }) => {
  if (mode === 'test') return { plugins: [] };
  return base;
});
`,
    `export default defineConfig(({ mode }) => {
  if (mode === 'test') {
    return base;
  }
  return { plugins: [] };
});
`,
    `export default defineConfig(() => {
  const config = { plugins: [] };
  return config;
});
`,
  ])(
    'hands back a snippet when a callback does not return one object',
    (source) => {
      vite({}, { 'vite.config.ts': source });

      expect(on(plan(detect(dir), answers()), 'vite.config.ts').kind).toBe(
        'manual',
      );
    },
  );

  it('hands back a snippet rather than write into a foreign plugins array', () => {
    vite(
      {},
      {
        'vite.config.ts': `import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    plugins: [],
  },
});
`,
      },
    );

    const action = on(plan(detect(dir), answers()), 'vite.config.ts');
    expect(action.kind).toBe('manual');
  });

  it('registers the plugin when only the import is there', () => {
    vite(
      {},
      {
        'vite.config.ts': `import { defineConfig } from 'vite';
import plumeria from '@plumeria/unplugin';

export default defineConfig({
  plugins: [react()],
});
`,
      },
    );

    const action = on(plan(detect(dir), answers()), 'vite.config.ts');
    expect(action.kind).toBe('patch');
    const patched = contentsOf(action);
    expect(patched).toContain('plumeria.vite()');
    expect(patched.match(/@plumeria\/unplugin/g)).toHaveLength(1);
  });

  it('calls the binding the config already named', () => {
    vite(
      {},
      {
        'vite.config.ts': `import zero from '@plumeria/unplugin';

export default { plugins: [react()] };
`,
      },
    );

    expect(
      contentsOf(on(plan(detect(dir), answers()), 'vite.config.ts')),
    ).toContain('plugins: [react(), zero.vite()]');
  });

  it('skips only once the plugin is actually called', () => {
    vite(
      {},
      {
        'vite.config.ts': `import plumeria from '@plumeria/unplugin';

export default { plugins: [plumeria.vite()] };
`,
      },
    );

    expect(on(plan(detect(dir), answers()), 'vite.config.ts').kind).toBe(
      'skip',
    );
  });

  it('wraps a Next config that imports withPlumeria without using it', () => {
    project(
      {
        name: 'app',
        scripts: { build: 'next build' },
        dependencies: { next: '^16.3.1' },
      },
      {
        'tsconfig.json': '{}',
        'next.config.ts': `import { withPlumeria } from '@plumeria/next-plugin';

const nextConfig = {};

export default nextConfig;
`,
      },
    );

    const action = on(plan(detect(dir), answers()), 'next.config.ts');
    expect(action.kind).toBe('patch');
    const patched = contentsOf(action);
    expect(patched).toContain('export default withPlumeria(nextConfig);');
    expect(patched.match(/@plumeria\/next-plugin/g)).toHaveLength(1);
  });

  it('extends an ESLint config that imports the plugin without using it', () => {
    vite(
      {},
      {
        'eslint.config.ts': `import plumeria from '@plumeria/eslint-plugin';

export default [base];
`,
      },
    );

    const action = on(plan(detect(dir), answers()), 'eslint.config.ts');
    expect(action.kind).toBe('patch');
    expect(contentsOf(action)).toContain('plumeria.configs.recommended,');
  });
});

describe('the Next cache', () => {
  useTempProject();

  const next = (
    scripts: Record<string, string>,
    extra: Record<string, string> = {},
  ) => {
    add(
      dir,
      'package.json',
      `${JSON.stringify({ name: 'app', scripts, dependencies: { next: '^16.3.1' } }, null, 2)}\n`,
    );
    add(dir, 'tsconfig.json', '{}');
    for (const [name, content] of Object.entries(extra))
      add(dir, name, content);
  };

  it('keeps .next and installs no rimraf', () => {
    next({ dev: 'next dev', build: 'next build' });

    const actions = plan(detect(dir), answers());
    expect(() => on(actions, 'package.json')).toThrow(
      'nothing planned for package.json',
    );
    const install = actions.find((action) => action.kind === 'install');
    if (install?.kind !== 'install')
      throw new Error('expected an install action');
    expect(install.packages).not.toContain('rimraf');
  });

  it('leaves the scripts of another bundler alone', () => {
    add(
      dir,
      'package.json',
      `${JSON.stringify({ name: 'app', scripts: { build: 'vite build' }, devDependencies: { vite: '^8.0.13' } }, null, 2)}\n`,
    );
    add(dir, 'tsconfig.json', '{}');

    expect(() => on(plan(detect(dir), answers()), 'package.json')).toThrow(
      'nothing planned for package.json',
    );
  });
});

describe('an import the config only mentions', () => {
  useTempProject();

  const vite = (config: string) => {
    add(
      dir,
      'package.json',
      `${JSON.stringify({ name: 'app', devDependencies: { vite: '^8.0.13' } }, null, 2)}\n`,
    );
    add(dir, 'tsconfig.json', '{}');
    add(dir, 'vite.config.ts', config);
  };

  it('registers the plugin when only a property of it is read', () => {
    vite(`import plumeria from '@plumeria/unplugin';

console.log(plumeria.version);

export default defineConfig({
  plugins: [react()],
});
`);

    const action = on(plan(detect(dir), answers()), 'vite.config.ts');
    expect(action.kind).toBe('patch');
    expect(contentsOf(action)).toContain('plumeria.vite()');
  });

  it('registers the plugin when the call is only in a comment', () => {
    vite(`import plumeria from '@plumeria/unplugin';

export default defineConfig({
  // plugins: [plumeria.vite()],
  plugins: [react()],
});
`);

    expect(on(plan(detect(dir), answers()), 'vite.config.ts').kind).toBe(
      'patch',
    );
  });

  it('wraps a Next config whose withPlumeria import spans lines', () => {
    add(
      dir,
      'package.json',
      `${JSON.stringify({ name: 'app', scripts: { build: 'next build' }, dependencies: { next: '^16.3.1' } }, null, 2)}\n`,
    );
    add(dir, 'tsconfig.json', '{}');
    add(
      dir,
      'next.config.ts',
      `import {
  withPlumeria,
} from '@plumeria/next-plugin';

const nextConfig = {};

export default nextConfig;
`,
    );

    const patched = contentsOf(
      on(plan(detect(dir), answers()), 'next.config.ts'),
    );
    expect(patched).toContain('export default withPlumeria(nextConfig);');
    expect(patched.match(/@plumeria\/next-plugin/g)).toHaveLength(1);
  });
});
