import {
  addImport,
  appendAtArray,
  appendInside,
  appendToArray,
  appendToCall,
  appendToConfigList,
  callsFunction,
  callsMethod,
  closerOf,
  directProperty,
  importedFrom,
  importsModule,
  moduleKindOf,
  pluginsArrayOf,
  readsMember,
  codeMask,
  declaresMember,
  configObjects,
  defaultExportOf,
  wrapDefaultExport,
} from '../src/source';

describe('closerOf', () => {
  it('matches the bracket that closes the one it is given', () => {
    const source = 'plugins: [a(), b([1, 2])]';
    expect(closerOf(source, source.indexOf('['))).toBe(source.length - 1);
  });

  it('ignores a bracket inside a string', () => {
    const source = "plugins: [test(']')]";
    expect(closerOf(source, source.indexOf('['))).toBe(source.length - 1);
  });

  it('ignores a bracket inside a comment', () => {
    const source = 'plugins: [\n  // ]\n  a(),\n]';
    expect(closerOf(source, source.indexOf('['))).toBe(source.length - 1);
  });

  it('ignores a bracket inside a template hole', () => {
    const source = 'plugins: [`${[1]}]`]';
    expect(closerOf(source, source.indexOf('['))).toBe(source.length - 1);
  });

  it('reports an unbalanced bracket', () => {
    expect(closerOf('plugins: [a()', 9)).toBe(-1);
  });

  it('handles escapes, closed block comments, and malformed input', () => {
    expect(closerOf("['a\\'b']", 0)).toBe(7);
    expect(closerOf('[/* ] */]', 0)).toBe(8);
    expect(closerOf('x', 0)).toBe(-1);
    expect(closerOf('[// no newline', 0)).toBe(-1);
    expect(closerOf('[/* open', 0)).toBe(-1);
    expect(closerOf('[`${`', 0)).toBe(-1);
    expect(codeMask(`'unterminated`)).toHaveLength(13);
  });
});

describe('defensive append paths', () => {
  it('rejects missing arrays, calls, and closing delimiters', () => {
    expect(appendToArray('{}', 'plugins', 'x')).toBeUndefined();
    expect(appendAtArray('{}', 0, 'x')).toBeUndefined();
    expect(appendAtArray('[', 0, 'x')).toBeUndefined();
    expect(appendInside('(', 0, ['x'])).toBeUndefined();
    expect(appendToCall('f()', 'x', ['a'])).toBeUndefined();
  });

  it('appends to empty and multiline containers', () => {
    expect(appendAtArray('[]', 0, 'x')).toBe('[x]');
    expect(appendAtArray('[\n  a,\n]', 0, 'b')).toContain('\n  b,\n');
    expect(appendInside('()', 0, ['a', 'b'])).toBe('(  a,\n  b,\n)');
  });
});

describe('addImport', () => {
  it('lands after the last import', () => {
    const source =
      "import a from 'a';\nimport b from 'b';\n\nexport default {};\n";
    expect(addImport(source, "import c from 'c';")).toBe(
      "import a from 'a';\nimport b from 'b';\nimport c from 'c';\n\nexport default {};\n",
    );
  });

  it('lands after the last require', () => {
    const source = "const a = require('a');\n\nmodule.exports = {};\n";
    expect(addImport(source, "const b = require('b');")).toBe(
      "const a = require('a');\nconst b = require('b');\n\nmodule.exports = {};\n",
    );
  });

  it('lands on top when nothing is imported', () => {
    expect(addImport('export default {};\n', "import a from 'a';")).toBe(
      "import a from 'a';\nexport default {};\n",
    );
  });
});

describe('appendToArray', () => {
  it('stays on one line when the array is on one line', () => {
    expect(
      appendToArray('{ plugins: [react()] }', 'plugins', 'plumeria.vite()'),
    ).toBe('{ plugins: [react(), plumeria.vite()] }');
  });

  it('keeps the indentation when the array spans lines', () => {
    const source = 'export default {\n  plugins: [\n    react(),\n  ],\n};\n';
    expect(appendToArray(source, 'plugins', 'plumeria.vite()')).toBe(
      'export default {\n  plugins: [\n    react(),\n    plumeria.vite(),\n  ],\n};\n',
    );
  });

  it('fills an empty array', () => {
    expect(appendToArray('{ plugins: [] }', 'plugins', 'plumeria.vite()')).toBe(
      '{ plugins: [plumeria.vite()] }',
    );
  });

  it('reports a missing key', () => {
    expect(
      appendToArray('{ integrations: [] }', 'plugins', 'x()'),
    ).toBeUndefined();
  });
});

describe('wrapDefaultExport', () => {
  it('wraps an identifier', () => {
    expect(
      wrapDefaultExport('export default nextConfig;\n', 'withPlumeria'),
    ).toBe('export default withPlumeria(nextConfig);\n');
  });

  it('wraps an object literal', () => {
    const source = 'export default {\n  reactStrictMode: true,\n};\n';
    expect(wrapDefaultExport(source, 'withPlumeria')).toBe(
      'export default withPlumeria({\n  reactStrictMode: true,\n});\n',
    );
  });

  it('wraps a module.exports assignment', () => {
    expect(
      wrapDefaultExport('module.exports = config;\n', 'withPlumeria'),
    ).toBe('module.exports = withPlumeria(config);\n');
  });

  it('carries a second argument', () => {
    expect(
      wrapDefaultExport(
        'export default nextConfig;\n',
        'withPlumeria',
        ', { styleProp: 1 }',
      ),
    ).toBe('export default withPlumeria(nextConfig, { styleProp: 1 });\n');
  });

  it('leaves an already wrapped export alone', () => {
    const source = 'export default withPlumeria(nextConfig);\n';
    expect(wrapDefaultExport(source, 'withPlumeria')).toBe(source);
  });

  it('reports a file with no default export', () => {
    expect(wrapDefaultExport('const a = 1;\n', 'withPlumeria')).toBeUndefined();
  });

  it('reads delimiters inside strings as part of the exported expression', () => {
    expect(defaultExportOf(`export default 'a;b';\n`)?.expression).toBe(
      `'a;b'`,
    );
  });
});

describe('appendToConfigList', () => {
  it('extends a defineConfig call', () => {
    const source =
      'export default defineConfig(\n  eslint.configs.recommended,\n);\n';
    expect(appendToConfigList(source, ['plumeria.configs.recommended'])).toBe(
      'export default defineConfig(\n  eslint.configs.recommended,\n  plumeria.configs.recommended,\n);\n',
    );
  });

  it('extends an exported array', () => {
    expect(
      appendToConfigList('export default [\n  base,\n];\n', ['extra']),
    ).toBe('export default [\n  base,\n  extra,\n];\n');
  });

  it('indents every line of a multi-line entry', () => {
    const source = 'export default defineConfig(\n  base,\n);\n';
    expect(appendToConfigList(source, ['{\n  rules: {},\n}'])).toBe(
      'export default defineConfig(\n  base,\n  {\n    rules: {},\n  },\n);\n',
    );
  });
});

describe('importsModule', () => {
  it('sees an import and a require of the same specifier', () => {
    expect(
      importsModule(
        "import p from '@plumeria/unplugin';",
        '@plumeria/unplugin',
      ),
    ).toBe(true);
    expect(
      importsModule("require('@plumeria/unplugin')", '@plumeria/unplugin'),
    ).toBe(true);
    expect(
      importsModule("import p from '@plumeria/core';", '@plumeria/unplugin'),
    ).toBe(false);
  });
});

describe('moduleKindOf', () => {
  it('reads the extension first', () => {
    expect(moduleKindOf('a.cjs', 'import a from "a";')).toBe('cjs');
    expect(moduleKindOf('a.mts', "const a = require('a');")).toBe('esm');
  });

  it('reads the source when the extension says nothing', () => {
    expect(
      moduleKindOf('a.js', "const a = require('a');\nmodule.exports = {};"),
    ).toBe('cjs');
    expect(moduleKindOf('a.js', "import a from 'a';")).toBe('esm');
    expect(moduleKindOf('a.js', 'const a = 1;')).toBe('esm');
  });
});

describe('pluginsArrayOf', () => {
  const at = (source: string): string | undefined => {
    const found = pluginsArrayOf(source);
    if (found === undefined) return undefined;
    return source.slice(found, source.indexOf(']', found) + 1);
  };

  it('takes the array the config owns, not one a nested key owns', () => {
    const source = `export default defineConfig({
  test: {
    plugins: [],
  },
  plugins: [react()],
});
`;
    expect(at(source)).toBe('[react()]');
  });

  it('takes nothing when only a nested key has one', () => {
    const source = `export default defineConfig({
  test: {
    plugins: [],
  },
});
`;
    expect(pluginsArrayOf(source)).toBeUndefined();
  });

  it('reads through an object the config exports directly', () => {
    const source = `export default {
  module: { rules: [{ test: /\\.css$/ }] },
  plugins: [new HtmlWebpackPlugin()],
};
`;
    expect(at(source)).toBe('[new HtmlWebpackPlugin()]');
  });

  it('reads through module.exports', () => {
    const source = `module.exports = {\n  plugins: [one()],\n};\n`;
    expect(at(source)).toBe('[one()]');
  });

  it('reads the vite block of an Astro config', () => {
    const source = `export default defineConfig({
  vite: {
    plugins: [],
  },
  integrations: [react()],
});
`;
    expect(at(source)).toBe('[]');
  });

  it('takes nothing when a vite block has no plugins', () => {
    expect(
      pluginsArrayOf('export default defineConfig({ vite: {} });'),
    ).toBeUndefined();
  });

  it('reads the object a build script passes to a call', () => {
    const source = `await Bun.build({\n  outdir: './dist',\n  plugins: [],\n});\n`;
    expect(at(source)).toBe('[]');
  });

  it.each([
    'export default defineConfig(({ mode }) => {\n  const a = { b: 1 };\n  return { plugins: [one()] };\n});\n',
    'export default defineConfig(async () => {\n  return { plugins: [one()] };\n});\n',
    'export default async (env) => {\n  return { plugins: [one()] };\n};\n',
    'export default env => {\n  return { plugins: [one()] };\n};\n',
  ])('reads the object a config callback returns: %j', (source) => {
    expect(at(source)).toBe('[one()]');
  });

  it('takes nothing from an object another function returns', () => {
    const source = `export default defineConfig({
  test: {
    setup() {
      return { plugins: [] };
    },
  },
});
`;
    expect(pluginsArrayOf(source)).toBeUndefined();
    expect(
      pluginsArrayOf('export default defineConfig((env => { return {} });'),
    ).toBeUndefined();
    expect(pluginsArrayOf('export default (env => {')).toBeUndefined();
    expect(
      pluginsArrayOf('export default defineConfig((env) => shared);'),
    ).toBeUndefined();
  });

  it('collects exported and callback config objects only once', () => {
    expect(configObjects('export default {}; f(() => ({}));')).toHaveLength(2);
  });
});

describe('directProperty', () => {
  const source = `{
  a: 1,
  nested: { b: 2 },
  list: [{ b: 3 }],
  b: 4,
}`;

  it('finds a key the object owns', () => {
    expect(source.slice(directProperty(source, 0, 'b'))).toMatch(/^4/);
  });

  it('does not find a key only a nested value owns', () => {
    expect(directProperty(source, 0, 'c')).toBeUndefined();
  });

  it('does not mistake a key that ends with the name', () => {
    expect(directProperty('{ myPlugins: [] }', 0, 'plugins')).toBeUndefined();
  });

  it('rejects malformed objects and skips comments', () => {
    expect(directProperty('[]', 0, 'plugins')).toBeUndefined();
    expect(directProperty('{', 0, 'plugins')).toBeUndefined();
    expect(directProperty('{ // open', 0, 'plugins')).toBeUndefined();
    expect(
      directProperty('{ // hidden\n plugins: [] }', 0, 'plugins'),
    ).toBeDefined();
    expect(directProperty('{ /* open', 0, 'plugins')).toBeUndefined();
    expect(
      directProperty('{ /* hidden */ plugins: [] }', 0, 'plugins'),
    ).toBeDefined();
    expect(directProperty('{ nested: [ }', 0, 'plugins')).toBeUndefined();
  });
});

describe('importedFrom', () => {
  it('names a default import and drops its line from the rest', () => {
    const source = `import plumeria from '@plumeria/unplugin';\n\nplugins: [plumeria.vite()];\n`;
    const { names, rest } = importedFrom(source, '@plumeria/unplugin');
    expect(names).toEqual(['plumeria']);
    expect(rest).not.toContain('import');
    expect(callsMethod(rest, 'plumeria')).toBe(true);
  });

  it('names a renamed binding', () => {
    const { names } = importedFrom(
      `import { withPlumeria as wrap } from '@plumeria/next-plugin';`,
      '@plumeria/next-plugin',
    );
    expect(names).toEqual(['wrap']);
  });

  it('names a require binding', () => {
    const { names } = importedFrom(
      `const plumeria = require('@plumeria/unplugin').default;`,
      '@plumeria/unplugin',
    );
    expect(names).toEqual(['plumeria']);
  });

  it('reports an import nothing calls', () => {
    const source = `import plumeria from '@plumeria/unplugin';\n\nexport default { plugins: [react()] };\n`;
    const { names, rest } = importedFrom(source, '@plumeria/unplugin');
    expect(names).toEqual(['plumeria']);
    expect(callsMethod(rest, 'plumeria')).toBe(false);
  });

  it('finds nothing when the module is absent', () => {
    const { names } = importedFrom(
      `import react from 'react';`,
      '@plumeria/unplugin',
    );
    expect(names).toEqual([]);
  });

  it('removes repeated imports from the end toward the start', () => {
    const source = `import first from '@plumeria/unplugin';
import second from '@plumeria/unplugin';
export default [first, second];`;
    const { names, rest } = importedFrom(source, '@plumeria/unplugin');
    expect(names).toEqual(['first', 'second']);
    expect(rest).not.toContain('import');
    expect(rest).toContain('export default [first, second]');
  });
});

describe('what counts as using the import', () => {
  it('reads a member call as using it', () => {
    expect(callsMethod('plugins: [plumeria.vite()]', 'plumeria')).toBe(true);
  });

  it('does not read a bare property as using it', () => {
    expect(callsMethod('console.log(plumeria.version);', 'plumeria')).toBe(
      false,
    );
  });

  it('does not read a mention in a comment as using it', () => {
    expect(
      callsMethod('// plumeria.vite()\nexport default {};', 'plumeria'),
    ).toBe(false);
    expect(
      callsMethod(
        '/* plugins: [plumeria.vite()] */\nexport default {};',
        'plumeria',
      ),
    ).toBe(false);
  });

  it('does not read a mention in a string as using it', () => {
    expect(callsMethod(`const hint = 'plumeria.vite()';`, 'plumeria')).toBe(
      false,
    );
    expect(callsMethod('const hint = `plumeria.vite()`;', 'plumeria')).toBe(
      false,
    );
  });

  it('reads a plain call for a named import', () => {
    expect(
      callsFunction('export default withPlumeria(config);', 'withPlumeria'),
    ).toBe(true);
    expect(callsFunction('export default config;', 'withPlumeria')).toBe(false);
  });

  it('reads a member the config passes as a value', () => {
    expect(
      readsMember(
        'export default [plumeria.configs.recommended];',
        'plumeria',
        'configs',
      ),
    ).toBe(true);
    expect(
      readsMember('export default [plumeria.rules];', 'plumeria', 'configs'),
    ).toBe(false);
  });
});

describe('codeMask', () => {
  it('holds every offset where the source had it', () => {
    for (const source of [
      `const a = 'x';`,
      'a; // b\nc;',
      'a; /* b */ c;',
      'include: /\\.[jt]sx?$/,',
      `const flag = '\u{1F680}';\nimport a from 'b';`,
      'const q = /[\'"]/;\nplumeria.vite();',
    ]) {
      expect(codeMask(source)).toHaveLength(source.length);
    }
  });

  it('blanks a string but keeps its quotes where they were', () => {
    expect(codeMask(`const a = 'xy';`)).toBe('const a =     ;');
  });

  it('blanks a comment and keeps the newline', () => {
    expect(codeMask('a; // b\nc;')).toBe('a;     \nc;');
    expect(codeMask('a; /* b */ c;')).toBe('a;         c;');
    expect(codeMask('a; /* b\nc */ d;')).toContain('\n');
    expect(codeMask('a; /* open')).toBe('a;        ');
  });

  it('blanks a regex literal rather than reading into it', () => {
    const source = `const q = /['"]/;\nplumeria.vite();`;
    expect(codeMask(source)).toHaveLength(source.length);
    expect(codeMask(source)).toContain('plumeria.vite();');
    expect(codeMask(source)).not.toContain('"');
  });

  it('reads a regex a keyword introduces', () => {
    const source = `function f() { return /['"]/; }\nplumeria.vite();`;
    expect(codeMask(source)).toHaveLength(source.length);
    expect(codeMask(source)).toContain('plumeria.vite();');
    expect(codeMask(source)).not.toContain('"');
  });

  it('leaves a division alone', () => {
    expect(codeMask('const r = w / h;')).toBe('const r = w / h;');
  });

  it('handles regexes at the start and ones ending at a newline', () => {
    expect(codeMask('/x/')).toBe('   ');
    expect(codeMask('/x/gi')).toBe('     ');
    expect(codeMask('/unterminated\nretain')).toContain('retain');
    expect(codeMask('value./x/')).toBe('value./x/');
  });
});

describe('malformed default exports', () => {
  it('finds no export and refuses expressions that cannot be extended', () => {
    expect(defaultExportOf('const config = {}')).toBeUndefined();
    expect(appendToConfigList('export default config;', ['x'])).toBeUndefined();
    expect(appendToConfigList('const config = {};', ['x'])).toBeUndefined();
    expect(wrapDefaultExport('const config = {};', 'wrap')).toBeUndefined();
  });

  it('leaves an already wrapped export alone', () => {
    expect(wrapDefaultExport('export default wrap(config);', 'wrap')).toBe(
      'export default wrap(config);',
    );
  });
});

describe('a multi-line import', () => {
  const source = `import {
  withPlumeria,
} from '@plumeria/next-plugin';

export default config;
`;

  it('is recognised across its lines', () => {
    const { names } = importedFrom(source, '@plumeria/next-plugin');
    expect(names).toEqual(['withPlumeria']);
  });

  it('is dropped from the rest so its own line never counts as use', () => {
    const { rest } = importedFrom(source, '@plumeria/next-plugin');
    expect(callsFunction(rest, 'withPlumeria')).toBe(false);
  });

  it('does not swallow the imports before it', () => {
    const many = `import react from 'react';
import {
  withPlumeria,
} from '@plumeria/next-plugin';
`;
    expect(importedFrom(many, '@plumeria/next-plugin').names).toEqual([
      'withPlumeria',
    ]);
  });

  it('names a side-effect import as carrying no binding', () => {
    expect(
      importedFrom(`import '@plumeria/core';`, '@plumeria/core').names,
    ).toEqual([]);
  });
});

describe('import-like text outside code', () => {
  it.each([
    `// import plumeria from '@plumeria/unplugin';`,
    `/* import plumeria from '@plumeria/unplugin'; */`,
    `const example = "import plumeria from '@plumeria/unplugin'";`,
    "const example = `import plumeria from '@plumeria/unplugin'`;",
    `const example = /import plumeria from '@plumeria\\/unplugin'/;`,
  ])('ignores %s', (source) => {
    expect(importedFrom(source, '@plumeria/unplugin').names).toEqual([]);
  });

  it('still reads a real import after comment and string noise', () => {
    const source = `// import fake from '@plumeria/unplugin';
const example = "import fake from '@plumeria/unplugin'";
import real from '@plumeria/unplugin';
`;
    expect(importedFrom(source, '@plumeria/unplugin').names).toEqual(['real']);
  });

  it('still reads a require declaration', () => {
    const source = `const plumeria = require('@plumeria/unplugin').default;`;
    expect(importedFrom(source, '@plumeria/unplugin').names).toEqual([
      'plumeria',
    ]);
  });
});

describe('a regex literal the config holds', () => {
  it('does not hide the registration that follows it', () => {
    const source = `import plumeria from '@plumeria/unplugin';

const quoted = /[^"]+/;

export default defineConfig({
  plugins: [plumeria.vite()],
  define: { __Q__: quoted.source },
});
`;
    expect(callsMethod(source, 'plumeria')).toBe(true);
  });

  it('does not hide a registration behind an apostrophe class', () => {
    expect(callsMethod(`const q = /['"]/;\nplumeria.vite();`, 'plumeria')).toBe(
      true,
    );
  });
});

describe('a character outside the basic plane', () => {
  it('leaves every later offset where the mask expects it', () => {
    const source = `const banner = '\u{1F680} build';
// import plumeria from '@plumeria/unplugin';
export default { plugins: [] };
`;
    expect(codeMask(source)).toHaveLength(source.length);
    expect(importedFrom(source, '@plumeria/unplugin').names).toEqual([]);
  });

  it('does not move the mask off a real import', () => {
    const source = `const banner = '\u{1F680}\u{1F525}\u{1F41B}';
import plumeria from '@plumeria/unplugin';
export default { plugins: [plumeria.vite()] };
`;
    expect(importedFrom(source, '@plumeria/unplugin').names).toEqual([
      'plumeria',
    ]);
    expect(callsMethod(source, 'plumeria')).toBe(true);
  });
});

describe('the rest an import leaves behind', () => {
  it('cuts the real statement, not a commented copy of it', () => {
    const source = `// import plumeria from '@plumeria/unplugin';
import plumeria from '@plumeria/unplugin';
export default { plugins: [] };
`;
    const { names, rest } = importedFrom(source, '@plumeria/unplugin');
    expect(names).toEqual(['plumeria']);
    expect(rest).toContain("// import plumeria from '@plumeria/unplugin';");
    expect(rest.match(/^import plumeria/m)).toBeNull();
  });
});

describe('declaresMember', () => {
  const inPreact = (body: string) =>
    declaresMember(`declare module 'preact' {\n${body}\n}\n`, 'preact', 'sx');

  it.each([
    'interface HTMLAttributes { sx?: Style }',
    'interface HTMLElementAttrs { id: string; sx: Style }',
    'interface HTMLAttributes { a: { b: { c: 1 } }; on: (e: E) => void; sx?: Style }',
    'interface Theme { a: 1 }\ninterface SVGAttributes<T> extends A<T> { sx?: Style }',
    'namespace JSX { interface HTMLAttributes<T> { sx?: Style } }',
    'interface HTMLAttributes<T = {}> { sx?: Style }',
    'interface HTMLAttributes<T = () => {}> extends A<{ id: 1 }> { sx?: Style }',
  ])('finds the prop in %j', (body) => {
    expect(inPreact(body)).toBe(true);
  });

  it.each([
    'interface HTMLAttributes { classStyle?: Style }',
    'interface HTMLAttributes { _sx?: Style }',
    'interface HTMLAttributes { theme: { sx: Style } }',
    'interface HTMLAttributes { a: { b: { c: 1 }; sx: Style } }',
    'interface HTMLAttributes { a: { b: { sx: Style } } }',
    'interface HTMLAttributes { on: (sx: Style) => void }',
    'interface HTMLAttributes { sx?: Style',
    'interface HTMLAttributes { /* sx?: Style */ }',
    'interface Theme { sx: Style }',
    'interface HTMLAttributes<T = { sx: Style }> { id: string }',
    'type A = HTMLAttributes; interface HTMLAttributes',
  ])('does not count %j', (body) => {
    expect(inPreact(body)).toBe(false);
  });

  it('takes $ in a name literally', () => {
    const block = `declare module 'preact' { interface HTMLAttributes { $sx?: Style } }`;
    expect(declaresMember(block, 'preact', '$sx')).toBe(true);
    expect(declaresMember(block, 'preact', '$s')).toBe(false);
  });

  it('takes . in a module name literally', () => {
    const block = `declare module '@builder-io/qwik' { interface HTMLAttributes { sx?: Style } }`;
    expect(declaresMember(block, '@builder.io/qwik', 'sx')).toBe(false);
  });

  it('reads only the module it is asked about', () => {
    const block = `declare module 'other' { interface HTMLAttributes { sx?: Style } }`;
    expect(declaresMember(block, 'preact', 'sx')).toBe(false);
    expect(
      declaresMember(
        `// ${block.replace('other', 'preact')}\n`,
        'preact',
        'sx',
      ),
    ).toBe(false);
  });
});
