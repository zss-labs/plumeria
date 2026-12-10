import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { DEFAULT_STYLE_PROP } from '@plumeria/utils';
import { implementations } from '../compiler-implementations';
import { lookupChain } from '../compiler-implementations/lookup-chain';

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

const s = css.create({
  p1: { color: 'green' },
  p3: { color: 'teal' },
});

${body}
`;

  const run = async (body: string): Promise<string> => {
    const result = await transformSource(env(wrap(body), `${DIR}/fixture.tsx`));
    return typeof result === 'string' ? result : (result?.code ?? '');
  };

  // Bracket access with a literal key must resolve inside a conditional exactly
  // as `.key` does. It used to collapse to an empty className with no error.
  describe('transform: bracket access inside conditionals', () => {
    it('keeps both branches of a ternary', async () => {
      const out = await run(
        `export const A = ({ on }: { on: boolean }) => <div sx={on ? s['p1'] : s['p3']} />;`,
      );
      expect(out).toContain('x3git8yv');
      expect(out).toContain('xxcejlqg');
    });

    it('matches the dot-access output for the same ternary', async () => {
      const bracket = await run(
        `export const A = ({ on }: { on: boolean }) => <div sx={on ? s['p1'] : s['p3']} />;`,
      );
      const dot = await run(
        `export const A = ({ on }: { on: boolean }) => <div sx={on ? s.p1 : s.p3} />;`,
      );
      expect(bracket.replace(/s\['p1'\]/g, 's.p1')).toEqual(dot);
    });

    it('keeps the right-hand side of a logical &&', async () => {
      const out = await run(
        `export const A = ({ on }: { on: boolean }) => <div sx={on && s['p1']} />;`,
      );
      expect(out).toContain('x3git8yv');
    });

    it('keeps a bracket branch nested in an array', async () => {
      const out = await run(
        `export const A = ({ on }: { on: boolean }) => <div sx={[s.p3, on && s['p1']]} />;`,
      );
      expect(out).toContain('x3git8yv');
      expect(out).toContain('xxcejlqg');
    });

    // The branches of a condition are mutually exclusive, so a group under one
    // stays a single lookup: the condition folds into the key expression and the
    // slot no key claims carries whatever the other branch contributes.
    it('folds an outer ternary into the key of a non-literal bracket', async () => {
      const out = await run(
        `export const A = ({ on, k }: { on: boolean; k: 'p1' | 'p3' }) => <div sx={on ? s[k] : s['p3']} />;`,
      );
      expect(out).toContain(
        lookupChain('((on) ? k : "#0")', [
          ['p1', 'x3git8yv'],
          ['p3', 'xxcejlqg'],
          ['#0', 'xxcejlqg'],
        ]),
      );
    });

    it('folds an outer && into the key of a non-literal bracket', async () => {
      const out = await run(
        `export const A = ({ on, k }: { on: boolean; k: 'p1' | 'p3' }) => <div sx={on && s[k]} />;`,
      );
      expect(out).toContain(
        lookupChain('((on) ? k : "")', [
          ['p1', 'x3git8yv'],
          ['p3', 'xxcejlqg'],
        ]),
      );
    });

    it('compiles the same intent with the condition inside the brackets', async () => {
      const out = await run(
        `export const A = ({ on, k }: { on: boolean; k: 'p1' | 'p3' }) => <div sx={s[on ? k : 'p3']} />;`,
      );
      expect(out).toContain('x3git8yv');
      expect(out).toContain('xxcejlqg');
    });

    it('keeps a bracket branch mixed with dot access', async () => {
      const out = await run(
        `export const A = ({ on }: { on: boolean }) => <div sx={on ? s['p1'] : s.p3} />;`,
      );
      expect(out).toContain('x3git8yv');
      expect(out).toContain('xxcejlqg');
    });

    it('still compiles a non-literal key outside any condition', async () => {
      const out = await run(
        `export const A = ({ k }: { k: 'p1' | 'p3' }) => <div sx={s[k]} />;`,
      );
      expect(out).toContain('x3git8yv');
      expect(out).toContain('xxcejlqg');
    });
  });
});
