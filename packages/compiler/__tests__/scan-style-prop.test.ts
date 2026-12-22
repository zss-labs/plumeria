import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { implementations } from '../compiler-implementations';

describe.each(implementations)('$name', ({ transformSource, compileCSS }) => {
  const DIR = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-')),
  );

  afterAll(() => fs.rmSync(DIR, { recursive: true, force: true }));

  const write = (name: string, source: string) => {
    const filePath = path.join(DIR, name);
    fs.writeFileSync(filePath, source);
    return filePath;
  };

  const transform = (filePath: string, styleProp: string) =>
    transformSource({
      source: fs.readFileSync(filePath, 'utf8'),
      moduleId: filePath,
      filePath,
      root: DIR,
      cwd: DIR,
      styleProp,
      propertyPolicy: undefined,
      isDev: false,
      addDependency: () => {},
    });

  write(
    'styles.ts',
    `import * as css from '@plumeria/core';
export const styles = css.create({ a: { color: 'teal' } });`,
  );

  it('reaches a receiver from a file that writes the style prop without importing the core package', async () => {
    const receiver = write(
      'Alone.tsx',
      `import * as css from '@plumeria/core';
export const Alone = ({ sx }: { sx?: css.Style }) => <div sx={sx} />;`,
    );
    write(
      'App.tsx',
      `import { styles } from './styles';
import { Alone } from './Alone';
export const App = () => <Alone sx={styles.a} />;`,
    );

    const { code } = await transform(receiver, 'sx');

    expect(code).not.toContain('className=""');
    expect(
      compileCSS({ include: ['**/*.{ts,tsx}'], exclude: [], cwd: DIR }),
    ).toContain('teal');
  });

  it('rescans every file when the style prop changes', async () => {
    const receiver = write(
      'Boxed.tsx',
      `import * as css from '@plumeria/core';
export const Boxed = ({ classStyle }: { classStyle?: css.Style }) => <div classStyle={classStyle} />;`,
    );
    write(
      'Uses.tsx',
      `import { styles } from './styles';
import { Boxed } from './Boxed';
export const Uses = () => <Boxed classStyle={styles.a} />;`,
    );

    await transform(receiver, 'sx');
    const { code } = await transform(receiver, 'classStyle');

    expect(code).not.toContain('className=""');
    expect(code).toContain('[classStyle]');
  });

  it('extracts a styled component with the style prop of the call', () => {
    write(
      'Button.tsx',
      `import { styled } from '@plumeria/react';
export const Button = styled.button({ color: 'olive' });`,
    );
    const compile = (styleProp: string) =>
      compileCSS({ include: ['Button.tsx'], exclude: [], cwd: DIR, styleProp });

    expect(compile('sx')).toContain('olive');
    expect(compile('classStyle')).toContain('olive');
  });
});
