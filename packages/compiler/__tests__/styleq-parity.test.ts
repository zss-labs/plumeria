// The classes an element receives match what styleq merges at runtime from the
// same records. Class order carries no meaning, so the names are sorted. Rival
// states get weighted classes, which state-escalation.test.ts covers.
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { transformSync } from '@swc/core';
import * as fc from 'fast-check';
import { styleq, type CompiledStyle } from 'styleq';
import { implementations } from '../compiler-implementations';

const DIRECTORY = fs.realpathSync(
  fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-styleq-parity-')),
);

afterAll(() => fs.rmSync(DIRECTORY, { recursive: true, force: true }));

type Declarations = Record<string, string | number>;
type Style = Record<string, string | number | Declarations>;
type Props = { on: boolean; off: boolean; k: string };

type Entry = {
  code: string;
  pick: (
    styles: Record<string, CompiledStyle>,
    props: Props,
  ) => CompiledStyle | false;
};

const KEYS = ['a', 'b', 'c'] as const;
const CONDITIONS = [':hover', '::before', '@media (min-width: 600px)'];

const declarations: fc.Arbitrary<Declarations> = fc.record(
  {
    color: fc.constantFrom('red', 'teal', 'var(--c)'),
    padding: fc.constantFrom(0, 4, '1em'),
    paddingTop: fc.constantFrom(2, 'calc(1px + 2%)'),
    border: fc.constantFrom('1px solid red', 'none'),
    borderColor: fc.constantFrom('blue', 'red'),
    opacity: fc.constantFrom(0, 0.5),
  },
  { requiredKeys: [] },
);

const style: fc.Arbitrary<Style> = fc
  .tuple(declarations, fc.constantFrom(...CONDITIONS), declarations)
  .map(([own, condition, nested]) =>
    Object.keys(nested).length ? { ...own, [condition]: nested } : own,
  );

const key = fc.constantFrom(...KEYS);

const entry: fc.Arbitrary<Entry> = fc.oneof(
  key.map((x) => ({ code: `s.${x}`, pick: (s) => s[x] }) as Entry),
  key.map(
    (x) => ({ code: `on && s.${x}`, pick: (s, p) => p.on && s[x] }) as Entry,
  ),
  fc.tuple(key, key).map(
    ([x, y]) =>
      ({
        code: `on ? s.${x} : s.${y}`,
        pick: (s, p) => (p.on ? s[x] : s[y]),
      }) as Entry,
  ),
  fc.constant<Entry>({ code: 's[k]', pick: (s, p) => s[p.k] }),
  fc.constant<Entry>({
    code: 'off && s[k]',
    pick: (s, p) => p.off && s[p.k],
  }),
  fc.constant<Entry>({ code: 'false', pick: () => false }),
);

const PROPS: Props[] = [true, false].flatMap((on) =>
  [true, false].flatMap((off) => KEYS.map((k) => ({ on, off, k }))),
);

const sorted = (className: string) =>
  className.split(/\s+/).filter(Boolean).sort();

// Runs the compiled component, with a JSX factory that returns the class names.
const render = (code: string): ((props: Props) => string) => {
  const compiled = transformSync(code, {
    jsc: {
      parser: { syntax: 'typescript', tsx: true },
      target: 'es2022',
      transform: { react: { runtime: 'classic', pragma: 'jsx' } },
    },
    module: { type: 'commonjs' },
  });
  const module: { A?: (props: Props) => string } = {};
  new Function('exports', 'require', 'jsx', compiled.code)(
    module,
    () => ({}),
    (_: string, props: { className?: string } | null) => props?.className ?? '',
  );
  return module.A!;
};

describe.each(implementations)(
  '$name and styleq',
  ({ name, transformSource, getStyleRecords }) => {
    it('put the same classes on an element', async () => {
      const file = path.join(DIRECTORY, `${name}.tsx`);
      await fc.assert(
        fc.asyncProperty(
          fc.tuple(style, style, style),
          fc.array(entry, { minLength: 1, maxLength: 4 }),
          async (styles, sx) => {
            const source = `import * as css from '@plumeria/core';
const s = css.create(${JSON.stringify(Object.fromEntries(KEYS.map((x, i) => [x, styles[i]])))});
export const A = ({ on, off, k }) => <div sx={[${sx.map(({ code }) => code).join(', ')}]} />;
`;
            fs.writeFileSync(file, source, 'utf-8');
            const { code } = await transformSource({
              source,
              moduleId: file,
              filePath: file,
              root: DIRECTORY,
              propertyPolicy: undefined,
              isDev: false,
              cwd: DIRECTORY,
              addDependency: () => {},
            });
            const compiled = Object.fromEntries(
              KEYS.map((x, i) => [
                x,
                Object.fromEntries([
                  ['$$css', true],
                  ...getStyleRecords(styles[i]).map((record) => [
                    record.key,
                    record.hash,
                  ]),
                ]) as CompiledStyle,
              ]),
            );
            const A = render(code);
            for (const props of PROPS) {
              const [expected] = styleq(
                ...sx.map(({ pick }) => pick(compiled, props)),
              );
              expect(sorted(A(props))).toEqual(sorted(expected));
            }
          },
        ),
        { numRuns: 200 },
      );
    }, 60_000);
  },
);
