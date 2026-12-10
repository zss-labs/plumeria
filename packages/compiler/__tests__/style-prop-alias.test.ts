import { transformSync } from '@swc/core';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { DEFAULT_STYLE_PROP } from '@plumeria/utils';
import { implementations } from '../compiler-implementations';

describe.each(implementations)('$name', ({ transformSource, scanAll }) => {
  const DIR = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-')),
  );
  const at = (name: string) => path.join(DIR, name);

  const files: Record<string, string> = {
    'Button.tsx': `
import * as css from '@plumeria/core';
const styles = css.create({ base: { paddingBlockStart: 10 } });
export const Button = ({ sx }: { sx?: css.Style }) => (
  <button sx={[styles.base, sx]} />
);
`,
    'Page.tsx': `
import * as css from '@plumeria/core';
import { Button } from './Button';
const s = css.create({ a: { paddingTop: 4 }, b: { color: 'red' } });
const other = s.b;
export const Both = () => <Button sx={[s.a, other]} />;
export const Alone = () => <Button sx={other} />;
export const Only = () => <Button sx={[other]} />;
export function log(other: unknown) {
  return other;
}
const copy = { title: 'Hi' };
const label = copy.title;
export const Labeled = () => <Button labels={[label]} />;
`,
  };

  beforeAll(() => {
    for (const [name, source] of Object.entries(files)) {
      fs.writeFileSync(at(name), source);
    }
  });
  afterAll(() => fs.rmSync(DIR, { recursive: true, force: true }));

  const run = async (name: string) =>
    (
      await transformSource({
        source: files[name],
        moduleId: at(name),
        filePath: at(name),
        root: DIR,
        cwd: DIR,
        styleProp: DEFAULT_STYLE_PROP,
        propertyPolicy: undefined,
        isDev: false,
        addDependency: () => {},
      })
    ).code;

  it('passes a const alias of a style to a component through sx', async () => {
    const code = await run('Page.tsx');
    expect(code).not.toContain('<Button className=');
    expect(code.match(/<Button sx=\{"\w+"\}/g)).toHaveLength(2);
    expect(code).toMatch(/<Button sx=\{\["\w+", "\w+"\]\}/);
  });

  it('registers the aliased style in the scan', () => {
    const summary = scanAll(DIR, DEFAULT_STYLE_PROP) as {
      componentPropsTable: Record<string, Record<string, { slot?: number }[]>>;
    };
    const entries =
      summary.componentPropsTable[`${at('Button.tsx')}-Button`]?.sx ?? [];
    expect(entries.map((entry) => entry.slot)).toEqual([
      0,
      1,
      undefined,
      undefined,
    ]);
  });

  it('leaves a const alias of a plain member in another prop alone', async () => {
    const code = await run('Page.tsx');
    expect(code).toContain('labels={[label]}');
  });
});

it('emits the same per-slot keys for independent bracket choices in Rust and TS', async () => {
  const cwd = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-slots-')),
  );
  const filePath = path.join(cwd, 'Page.tsx');
  const source = `import * as css from '@plumeria/core';
    const colors = css.create({ a: { color: 'red' }, b: { color: 'blue' } });
    const sizes = css.create({ a: { width: 1 }, b: { width: 2 } });
    const Box = ({ sx }) => <div sx={sx} />;
    export const Page = ({ x, y }) => <Box sx={[colors[x], sizes[y]]} />;`;
  try {
    fs.writeFileSync(filePath, source);
    const outputs = [];
    for (const impl of implementations) {
      const { code } = await impl.transformSource({
        source,
        moduleId: filePath,
        filePath,
        root: cwd,
        cwd,
        styleProp: DEFAULT_STYLE_PROP,
        isDev: false,
        addDependency: () => {},
      });
      const { code: js } = transformSync(code, {
        jsc: {
          parser: { syntax: 'typescript', tsx: true },
          target: 'es2022',
          transform: { react: { runtime: 'classic', pragma: 'h' } },
        },
        module: { type: 'commonjs' },
      });
      const exports = {} as {
        Page: (props: { x: string; y: string }) => unknown;
      };
      new Function('exports', 'require', 'h', js)(
        exports,
        () => ({}),
        (type: unknown, props: { sx: string[] }) =>
          typeof type === 'function' ? [props.sx, type(props)] : props,
      );
      const results = ['a', 'b', 'missing'].flatMap((x) =>
        ['a', 'b', 'missing'].map((y) => exports.Page({ x, y })),
      );
      outputs.push(results);
    }
    expect(outputs[0]).toEqual(outputs[1]);
    expect(outputs[0][0]).toEqual([
      [expect.any(String), expect.any(String)],
      { className: expect.any(String) },
    ]);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});
