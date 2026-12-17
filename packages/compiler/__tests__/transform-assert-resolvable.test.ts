import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { DEFAULT_STYLE_PROP } from '@plumeria/utils';
import { implementations } from '../compiler-implementations';

describe.each(implementations)('$name', ({ transformSource }) => {
  const DIR = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-')),
  );
  afterAll(() => fs.rmSync(DIR, { recursive: true, force: true }));

  const env = (source: string, filePath: string) => ({
    source,
    moduleId: filePath,
    filePath,
    root: DIR,
    cwd: DIR,
    styleProp: DEFAULT_STYLE_PROP,
    propertyPolicy: undefined,
    isDev: false,
    addDependency: () => {},
  });

  const wrap = (body: string) => `
import * as css from '@plumeria/core';

const styles = css.create({
  box: { color: 'red' },
});

function Test() {
  return 'x';
}

${body}
`;

  const run = (body: string) => {
    return transformSource(env(wrap(body), `${DIR}/fixture.tsx`));
  };

  const UNSUPPORTED = /is not supported/;

  describe('transform: assertResolvable', () => {
    it.each([
      [
        'a function call in sx',
        'export const A = () => <div sx={[styles.box, Test()]} />;',
      ],
      [
        'a function call nested in a ternary',
        'export const A = () => <div sx={cond ? Test() : styles.box} />;',
      ],
      [
        'an arrow function in sx',
        'export const A = () => <div sx={[styles.box, () => styles.box]} />;',
      ],
      [
        'a function call in css.use()',
        'export const cls = css.use(styles.box, Test());',
      ],
      [
        'an unresolvable member in css.use()',
        'export const cls = css.use(styles.box.missing);',
      ],
      [
        'a keyframes call with no argument applied as a style',
        'const spin = css.keyframes();\nexport const A = () => <div sx={spin} />;',
      ],
    ])('rejects %s', async (_label, body) => {
      await expect(run(body)).rejects.toThrow(UNSUPPORTED);
    });

    // `use` is variadic, so calling it with nothing is legal. @plumeria/core has
    // no runtime, so the call has to be compiled away rather than left behind.
    it('compiles css.use() with no arguments away', async () => {
      const out = await run('export const cls = css.use();');
      expect(out.code).toContain('export const cls = ""');
      expect(out.code).not.toMatch(/\bcss\.use\(/);
    });

    // A malformed call is TypeScript's to reject. The compiler skips it, the way
    // it already skips create(), viewTransitionClass(), createStatic() and createTheme().
    it('skips a keyframes call with no argument that is never applied', async () => {
      const { code } = await run(
        'const spin = css.keyframes();\nexport const name = String(spin);',
      );
      expect(code).toContain('const spin = css.keyframes();');
      expect(code).toContain('export const name = String(spin);');
    });

    // `Conditional` allows undefined, so this must keep compiling.
    it('accepts undefined as a conditional branch', async () => {
      const { code } = await run(
        'export const A = () => <div sx={cond ? styles.box : undefined} />;',
      );
      expect(code).not.toContain('sx=');
      expect(code).toMatch(
        /className=\{[^}]*cond[^}]*["']x[a-z0-9]+["'][^}]*\}/,
      );
    });
  });
});
