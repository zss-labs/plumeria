import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as fc from 'fast-check';
import { implementations } from '../compiler-implementations';

const DIRECTORY = fs.realpathSync(
  fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-parity-property-')),
);

afterAll(() => fs.rmSync(DIRECTORY, { recursive: true, force: true }));

const VALUES: Record<string, string[]> = {
  color: ["'red'", "'teal'", "'#0f0'", "'var(--c)'"],
  fontSize: ['12', "'1.5rem'", "'clamp(1rem, 2vw, 3rem)'"],
  margin: ['0', '4', "'4px 8px'"],
  marginTop: ['-2', "'auto'"],
  padding: ['8', "'1em'"],
  paddingLeft: ['0', "'calc(1px + 2%)'"],
  lineHeight: ['1.5', "'normal'"],
  opacity: ['0', '0.5'],
  zIndex: ['1', '-1'],
  border: ["'1px solid red'", "'none'"],
  borderColor: ["'blue'"],
  transition: ["'color 0.2s, opacity 1s'"],
  content: [`'""'`],
};

const SELECTORS = [
  "':hover'",
  "':focus-visible'",
  "'::before'",
  "'@media (min-width: 600px)'",
  "'@container (width > 400px)'",
  "'@supports (display: grid)'",
];

const declaration = fc
  .constantFrom(...Object.keys(VALUES))
  .chain((property) =>
    fc
      .constantFrom(...VALUES[property])
      .map((value) => [property, value] as [string, string]),
  );

const declarations = fc.uniqueArray(declaration, {
  selector: ([property]) => property,
  minLength: 1,
  maxLength: 4,
});

const body = (entries: Array<[string, string]>) =>
  entries.map(([key, value]) => `${key}: ${value}`).join(', ');

const styleObject = fc
  .tuple(
    declarations,
    fc.uniqueArray(fc.tuple(fc.constantFrom(...SELECTORS), declarations), {
      selector: ([selector]) => selector,
      maxLength: 2,
    }),
  )
  .map(
    ([own, nested]) =>
      `{ ${[
        body(own),
        ...nested.map(([selector, inner]) => `${selector}: { ${body(inner)} }`),
      ].join(', ')} }`,
  );

const KEYS = ['a', 'b', 'c'] as const;
const key = fc.constantFrom(...KEYS);

const entry = fc.oneof(
  key.map((name) => `s.${name}`),
  key.map((name) => `on && s.${name}`),
  fc.tuple(key, key).map(([x, y]) => `on ? s.${x} : s.${y}`),
  fc.constant('s[k]'),
  fc.constant('off && s[k]'),
  fc.constant('false'),
);

const dynamicEntry = fc.oneof(
  { weight: 4, arbitrary: entry },
  { weight: 1, arbitrary: fc.constantFrom('f.size(n)', 'on && f.size(n)') },
);

const source = fc
  .record({
    styles: fc.tuple(styleObject, styleObject, styleObject),
    sx: fc.array(dynamicEntry, { minLength: 1, maxLength: 4 }),
    use: fc.array(entry, { minLength: 1, maxLength: 3 }),
  })
  .map(
    ({ styles, sx, use }) => `import * as css from '@plumeria/core';
const s = css.create({
${KEYS.map((name, i) => `  ${name}: ${styles[i]},`).join('\n')}
});
const f = css.create({ size: (n: number) => ({ width: n }) });
type Props = { on: boolean; off: boolean; k: 'a' | 'b' | 'c'; n: number };
export const A = ({ on, off, k, n }: Props) => <div sx={[${sx.join(', ')}]} />;
export const useClass = ({ on, off, k }: Props) => css.use(${use.join(', ')});
`,
  );

let count = 0;

const outputsOf = async (code: string) => {
  const file = path.join(DIRECTORY, `fixture-${count++}.tsx`);
  fs.writeFileSync(file, code, 'utf-8');
  try {
    const outputs = [];
    for (const { name, compileCSS, transformSource } of implementations) {
      const css = compileCSS({
        include: [path.basename(file)],
        exclude: [],
        cwd: DIRECTORY,
      });
      const transformed = await transformSource({
        source: code,
        moduleId: file,
        filePath: file,
        root: DIRECTORY,
        propertyPolicy: undefined,
        isDev: false,
        cwd: DIRECTORY,
        addDependency: () => {},
      });
      outputs.push({ name, css, code: transformed.code });
    }
    return outputs;
  } finally {
    fs.rmSync(file, { force: true });
  }
};

describe('the Rust and TypeScript compilers', () => {
  it('emit the same CSS and code for generated styles', async () => {
    await fc.assert(
      fc.asyncProperty(source, async (code) => {
        const [rust, ts] = await outputsOf(code);
        expect(rust.css).toBe(ts.css);
        expect(rust.code).toBe(ts.code);
      }),
      { numRuns: 200 },
    );
  }, 60_000);
});
