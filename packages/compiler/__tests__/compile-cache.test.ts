jest.mock('fs', () => {
  const actual = jest.requireActual('fs');
  return { ...actual, readFileSync: jest.fn(actual.readFileSync) };
});

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { genBase36Hash } from 'zss-engine';
import { implementations } from '../compiler-implementations';

const box = (color: string) => `import * as css from '@plumeria/core';
const styles = css.create({ box: { color: '${color}' } });
export const Box = () => <div sx={styles.box} />;`;

describe.each(implementations)(
  '$name incremental CSS',
  ({ name, compileCSS, scanAll }) => {
    let dir: string;
    let clock = Date.now() / 1000;
    const write = (file: string, source: string) => {
      const target = path.join(dir, file);
      fs.writeFileSync(target, source);
      fs.utimesSync(target, ++clock, clock);
    };
    const compile = (extra: Record<string, unknown> = {}) =>
      compileCSS({
        cwd: dir,
        include: ['**/*.{ts,tsx}'],
        exclude: [],
        ...extra,
      });
    const reference = () =>
      compile({
        sources: Object.fromEntries(
          fs
            .readdirSync(dir)
            .filter((file) => /\.tsx?$/.test(file))
            .map((file) => [
              path.join(dir, file),
              fs.readFileSync(path.join(dir, file), 'utf8'),
            ]),
        ),
      });
    beforeEach(() => {
      jest.replaceProperty(process.env, 'NODE_ENV', 'development');
      dir = fs.realpathSync(
        fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-css-cache-')),
      );
    });
    afterEach(() => {
      jest.restoreAllMocks();
      fs.rmSync(dir, { recursive: true, force: true });
    });

    it('reuses an unchanged result and replaces only the edited file contributions', () => {
      write('a.tsx', box('red'));
      write('b.tsx', box('green'));
      const initial = compile();
      expect(compile()).toBe(initial);
      write('a.tsx', box('blue'));
      const edited = compile();
      expect(edited).toContain('#00f');
      expect(edited).toContain('green');
      expect(edited).not.toContain('red');
      expect(edited).toBe(reference());
    });

    it('replaces slot assignments when a caller reorders its array', () => {
      write(
        'Box.tsx',
        `import * as css from '@plumeria/core';
        export const Box = ({ sx }) => <div sx={sx} />;`,
      );
      const caller = (
        elements: string,
      ) => `import * as css from '@plumeria/core';
        import { Box } from './Box';
        const s = css.create({ a: { color: 'red' }, b: { color: 'blue' } });
        export const Page = () => <Box sx={[${elements}]} />;`;
      const keys = () => {
        const table = scanAll(dir, 'sx') as {
          componentPropsTable: Record<
            string,
            { sx: { slot: number; key: string }[] }
          >;
        };
        return table.componentPropsTable[path.join(dir, 'Box.tsx-Box')].sx.map(
          ({ slot, key }) => [slot, key],
        );
      };
      write('Page.tsx', caller('s.a, s.b'));
      const first = compile();
      const [[, a], [, b]] = keys();
      write('Page.tsx', caller('s.b, s.a'));
      expect(compile()).toBe(reference());
      expect(keys()).toEqual([
        [0, b],
        [1, a],
      ]);
      write('Page.tsx', caller('s.a, s.a'));
      expect(compile()).not.toBe(first);
      expect(keys()).toEqual([
        [0, a],
        [1, a],
      ]);
    });

    it('does not reread unchanged files, including after an unrelated edit', () => {
      if (name !== 'ts') return; // Native reads are checked in the Rust unit tests.
      write('a.tsx', box('red'));
      write('b.tsx', box('green'));
      compile();
      const read = fs.readFileSync as jest.Mock;
      read.mockClear();
      compile();
      expect(
        read.mock.calls.filter(([file]) => String(file).startsWith(dir)),
      ).toHaveLength(0);
      write('a.tsx', box('blue'));
      compile();
      const reads = read.mock.calls
        .map(([file]) => String(file))
        .filter((file) => file.startsWith(dir));
      expect(reads).toEqual([path.join(dir, 'a.tsx')]);
    });

    it('invalidates importers when a dependency changes, even after another scan', () => {
      write(
        'colors.ts',
        `import * as css from '@plumeria/core'; export const styles = css.create({ box: { color: 'red' } });`,
      );
      write(
        'a.tsx',
        `import * as css from '@plumeria/core';
import { styles } from './colors';
export const Box = () => <div sx={styles.box} />;`,
      );
      expect(compile()).toContain('red');
      write(
        'colors.ts',
        `import * as css from '@plumeria/core'; export const styles = css.create({ box: { color: 'blue' } });`,
      );
      scanAll(dir);
      const edited = compile();
      expect(edited).toContain('#00f');
      expect(edited).not.toContain('red');
      expect(edited).toBe(reference());
    });

    it('updates an unchanged receiver when its parent supplies a different style', () => {
      write(
        'Child.tsx',
        `export const Child = ({ look }: any) => <div sx={look} />;`,
      );
      const parent = (color: string) => `import * as css from '@plumeria/core';
import { Child } from './Child';
const s = css.create({ box: { color: '${color}' } });
export const Parent = () => <Child look={s.box} />;`;
      write('Parent.tsx', parent('red'));
      expect(compile()).toContain('red');
      write('Parent.tsx', parent('blue'));
      const edited = compile();
      expect(edited).toContain('#00f');
      expect(edited).not.toContain('red');
      expect(edited).toBe(reference());
    });

    it('drops deleted files and discovers added and recreated files', () => {
      write('a.tsx', box('red'));
      write('b.tsx', box('green'));
      compile();
      fs.unlinkSync(path.join(dir, 'a.tsx'));
      expect(compile()).not.toContain('red');
      write('c.tsx', box('blue'));
      expect(compile()).toContain('#00f');
      write('a.tsx', box('purple'));
      const edited = compile();
      expect(edited).toContain('purple');
      expect(edited).not.toContain('red');
      expect(edited).toBe(reference());
    });

    it('handles source overrides changing and disappearing without a disk edit', () => {
      write('a.tsx', box('red'));
      expect(compile()).toContain('red');
      const sources = { [path.join(dir, 'a.tsx')]: box('blue') };
      expect(compile({ sources })).toContain('#00f');
      expect(compile({ sources })).not.toContain('red');
      sources[path.join(dir, 'a.tsx')] = box('green');
      expect(compile({ sources })).toContain('green');
      expect(compile()).toContain('red');
      expect(compile()).not.toContain('green');
    });

    it('does not return stale output after an error and recovers after a fix', () => {
      write('a.tsx', box('red'));
      compile();
      write('a.tsx', 'export const broken = ;');
      expect(() => compile()).toThrow();
      expect(() => compile()).toThrow();
      write('a.tsx', box('blue'));
      expect(compile()).toBe(reference());
    });

    it('replays cached definitions before extracting an edited later file', () => {
      const frames = { from: { opacity: 0 }, to: { opacity: 1 } };
      const hash = genBase36Hash(frames, 1, 8);
      // An unassigned call is extracted here rather than registered by scanning.
      write(
        'a.tsx',
        `import * as css from '@plumeria/core'; css.keyframes(${JSON.stringify(frames)});`,
      );
      const animatedBox = (color: string) =>
        box(color).replace(
          `color: '${color}'`,
          `color: '${color}', animationName: 'kf-${hash}'`,
        );
      write('b.tsx', animatedBox('red'));
      const first = compile();
      expect(first).toContain(`@keyframes kf-${hash}`);
      expect(compile()).toBe(first);

      write('b.tsx', animatedBox('blue'));
      const edited = compile();
      expect(edited).toContain('#00f');
      expect(edited).toContain(`@keyframes kf-${hash}`);
      expect(edited).toBe(reference());
    });

    it('discards theme and static writes after an extraction error', () => {
      const themedBox = (
        color: string,
      ) => `import * as css from '@plumeria/core';
const theme = css.createTheme('.dark', { primary: { default: '${color}', theme: 'pink' } });
const sizes = css.createStatic({ gap: 4 });
const styles = css.create({ box: { color: theme.primary, padding: sizes.gap } });
export const Box = () => <div sx={styles.box} />;`;
      write('a.tsx', themedBox('red'));
      write('b.tsx', box('blue'));
      const initial = compile();
      expect(initial).toContain('red');
      expect(initial).toContain('padding: 4px');

      const sources = {
        [path.join(dir, 'a.tsx')]: themedBox('green'),
        [path.join(dir, 'b.tsx')]: themedBox('purple').replace(
          'sx={styles.box}',
          'sx={unknownStyle}',
        ),
      };
      expect(() => compile({ sources })).toThrow();
      expect(() => compile({ sources })).toThrow();
      expect(compile()).toBe(initial);
      expect(compile()).toBe(initial);
    });

    it('does not reuse a result across include, styleProp, or policy changes', () => {
      write('a.tsx', box('red'));
      write('b.tsx', box('green').replace('sx=', 'classStyle='));
      compile();
      expect(compile({ include: ['a.tsx'] })).not.toContain('green');
      expect(compile({ styleProp: 'classStyle' })).toContain('green');
      write('a.tsx', box('red').replace("color: 'red'", 'marginLeft: 1'));
      compile();
      expect(() => compile({ withoutPhysicalProperties: true })).toThrow();
      expect(compile()).toContain('margin-left');
    });

    it('reuses the last scan only when asked and only for the same project', () => {
      const parent = (color: string) => `import * as css from '@plumeria/core';
import { Child } from './child';
const styles = css.create({ box: { color: '${color}' } });
export const Parent = () => <Child look={styles.box} />;`;
      write(
        'child.tsx',
        `import * as css from '@plumeria/core';
export const Child = ({ look }: { look: css.Style }) => <div sx={look} />;`,
      );
      write('parent.tsx', parent('red'));
      const child = path.join(dir, 'child.tsx');
      const compileChild = (extra: Record<string, unknown> = {}) =>
        compile({
          include: [],
          files: [child],
          sources: { [child]: fs.readFileSync(child, 'utf8') },
          ...extra,
        });
      const red = compileChild({ reuseScan: true });
      expect(red).toContain('red');
      write('parent.tsx', parent('blue'));
      expect(compileChild({ reuseScan: true })).toBe(red);
      const blue = compileChild();
      expect(blue).toContain('#00f');
      expect(blue).not.toContain('red');
      expect(compileChild({ reuseScan: true })).toBe(blue);
      write('parent.tsx', parent('green'));
      scanAll(dir);
      expect(compileChild({ reuseScan: true })).toContain('green');
      write('parent.tsx', parent('purple'));
      compileChild({ reuseScan: true, styleProp: 'tw' });
      expect(compileChild({ reuseScan: true })).toContain('purple');
    });

    it('keeps the original CSS order after edits in the opposite file order', () => {
      write(
        'a.tsx',
        box('red').replace(
          "color: 'red'",
          "'@media (min-width: 600px)': { color: 'red' }",
        ),
      );
      write(
        'b.tsx',
        box('blue').replace(
          "color: 'blue'",
          "'@supports (display: grid)': { color: 'blue' }",
        ),
      );
      const first = compile();
      write('b.tsx', fs.readFileSync(path.join(dir, 'b.tsx'), 'utf8') + '\n');
      compile();
      write('a.tsx', fs.readFileSync(path.join(dir, 'a.tsx'), 'utf8') + '\n');
      expect(compile()).toBe(first);
      expect(compile()).toBe(reference());
    });
  },
);
