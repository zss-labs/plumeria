import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { implementations } from '../compiler-implementations';

describe.each(implementations)('$name', ({ compileCSS }) => {
  const DIR = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-leading-zero-')),
  );

  afterAll(() => fs.rmSync(DIR, { recursive: true, force: true }));

  const compile = (styles: string) => {
    fs.writeFileSync(
      path.join(DIR, 'app.tsx'),
      `import * as css from '@plumeria/core';\nconst s = css.create({ ${styles} });\nexport const x = css.use(s.a, s.b);\n`,
    );
    return compileCSS({ include: ['app.tsx'], exclude: [], cwd: DIR });
  };

  it('shares one atomic class between .5rem and 0.5rem', () => {
    const css = compile("a: { padding: '.5rem' }, b: { padding: '0.5rem' }");
    expect(css.match(/padding:/g)).toHaveLength(1);
  });

  it('shares one atomic class for .5 inside clamp()', () => {
    const css = compile(
      "a: { width: 'clamp(.5rem, 2vw, -.5em)' }, b: { width: 'clamp(0.5rem, 2vw, -0.5em)' }",
    );
    expect(css.match(/width:/g)).toHaveLength(1);
  });

  it('shares one atomic class between the number 0.5 and .5', () => {
    const css = compile("a: { opacity: 0.5 }, b: { opacity: '.5' }");
    expect(css.match(/opacity:/g)).toHaveLength(1);
  });

  it('leaves custom property values as written', () => {
    const css = compile(
      "a: { '--example': '#FFFFFF' }, b: { '--gap': '0.5px' }",
    );
    expect(css).toContain('--example: #FFFFFF;');
    expect(css).toContain('--gap: 0.5px;');
  });

  it('leaves an escaped url() path as written', () => {
    const css = compile(
      "a: { backgroundImage: 'u\\\\72l(/0.5.png)' }, b: { margin: '-0.5em' }",
    );
    expect(css).toContain('/0.5.png');
  });
});
