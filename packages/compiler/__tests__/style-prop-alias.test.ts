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
    expect(code.match(/<Button sx=\{"\w+"\}/g)).toHaveLength(3);
  });

  it('registers the aliased style in the scan', () => {
    const summary = scanAll(DIR, DEFAULT_STYLE_PROP) as {
      componentPropsTable: Record<string, Record<string, unknown[]>>;
    };
    const entries =
      summary.componentPropsTable[`${at('Button.tsx')}-Button`]?.sx ?? [];
    expect(entries).toHaveLength(3);
  });

  it('leaves a const alias of a plain member in another prop alone', async () => {
    const code = await run('Page.tsx');
    expect(code).toContain('labels={[label]}');
  });
});
