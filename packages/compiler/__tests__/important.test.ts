import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { implementations } from '../compiler-implementations';

describe.each(implementations)('$name', ({ compileCSS }) => {
  const DIR = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-important-')),
  );

  afterAll(() => fs.rmSync(DIR, { recursive: true, force: true }));

  const compile = (style: string, prelude = '') => {
    fs.writeFileSync(
      path.join(DIR, 'app.tsx'),
      `import * as css from '@plumeria/core';\n${prelude}\nconst s = css.create({ a: { ${style} } });\nexport const x = css.use(s.a);\n`,
    );
    return () => compileCSS({ include: ['app.tsx'], exclude: [], cwd: DIR });
  };

  it.each([
    "color: 'red !important'",
    "color: 'red ! IMPORTANT'",
    "color: 'red !/**/important'",
    "color: 'red!important /* comment */'",
    "color: 'red !important /* a /* b */'",
    "color: 'red !\\\\69mportant'",
    "'--x': 'red !important'",
  ])('rejects %s', (style) => {
    expect(compile(style)).toThrow('!important is not supported');
  });

  it('rejects !important through a shorthand property', () => {
    expect(compile('color', "const color = 'red !important';")).toThrow(
      '!important is not supported',
    );
  });

  it.each([`content: '"!important"'`, "color: 'red /* !important */'"])(
    'keeps %s',
    (style) => {
      expect(compile(style)).not.toThrow();
    },
  );
});
