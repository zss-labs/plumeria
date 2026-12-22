import { transformSync } from '@swc/core';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { getStyleRecords, DEFAULT_STYLE_PROP } from '@plumeria/utils';
import { implementations } from '../compiler-implementations';

describe.each(implementations)('$name', ({ transformSource }) => {
  const env = (source: string, filePath: string) => ({
    source,
    moduleId: filePath,
    filePath,
    root: directory,
    cwd: directory,
    styleProp: DEFAULT_STYLE_PROP,
    propertyPolicy: undefined,
    isDev: false,
    addDependency: () => {},
  });

  const directory = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-unplugin-audit-')),
  );
  const run = async (source: string): Promise<string> => {
    const result = await transformSource(
      env(source, path.join(directory, 'fixture.tsx')),
    );
    return result.code;
  };
  const prefix = `import * as css from '@plumeria/core';`;
  const classHash = (style: Record<string, any>) =>
    getStyleRecords(style)[0].hash;

  afterAll(() => fs.rmSync(directory, { recursive: true, force: true }));

  describe('transform: audit regressions', () => {
    it.each(['box', '(box)', 'on && box', 'on ? box : styles.other'])(
      'resolves a style alias inside %s',
      async (expression) => {
        const output = await run(
          prefix +
            `const styles=css.create({box:{color:'purple'},other:{backgroundColor:'orange'}}); const box=styles.box; export const App=({on}:{on:boolean})=><div sx={${expression}}/>;`,
        );
        expect(output).toContain(classHash({ color: 'purple' }));
      },
    );

    it('applies an array default when the style prop is omitted', async () => {
      const output = await run(
        prefix +
          `const s=css.create({a:{color:'red'},b:{padding:4}}); export const Card=({cardStyle=[s.a,s.b]}:{cardStyle?:css.Style})=><div sx={cardStyle}/>; export const App=()=> <Card/>;`,
      );
      expect(output).toContain(classHash({ color: 'red' }));
      expect(output).toContain(classHash({ padding: 4 }));
    });

    it('accepts an omitted optional style prop read off the props object', async () => {
      const output = await run(
        prefix +
          `export const Card=(props:{cardStyle?:css.Style})=><div sx={props.cardStyle}/>; export const App=()=> <Card/>;`,
      );
      expect(output).toContain('className');
    });

    it('keeps same-named local aliases separate', async () => {
      const output = await run(
        prefix +
          `const styles=css.create({box:{color:'purple'},other:{backgroundColor:'orange'}}); export const First=()=>{const alias=styles.box;return <div sx={alias}/>;}; export const Second=()=>{const alias=styles.other;return <div sx={alias}/>;};`,
      );
      expect(output).toContain(classHash({ color: 'purple' }));
      expect(output).toContain(classHash({ backgroundColor: 'orange' }));
    });

    it('accepts an omitted optional Style prop', async () => {
      const output = await run(
        prefix +
          `type CardProps={cardStyle?:css.Style}; const styles=css.create({base:{backgroundColor:'orange'}}); export const Card=({cardStyle}:CardProps)=><div sx={[styles.base,cardStyle]}/>; export const App=()=> <Card />;`,
      );
      expect(output).toContain(classHash({ backgroundColor: 'orange' }));
    });

    it('does not let an outer const shadow a dynamic default', async () => {
      const common = `const styles=css.create({space:(n=4)=>({padding:n})}); export const App=()=> <div sx={styles.space()}/>;`;
      const control = await run(prefix + common);
      const shadowed = await run(prefix + `const n=9;` + common);
      expect(shadowed.match(/className=\{"([^"]+)"/i)?.[1]).toBe(
        control.match(/className=\{"([^"]+)"/i)?.[1],
      );
    });
  });

  it('uses the outer binding after a local alias shadow', async () => {
    const output = await run(
      prefix +
        `const s=css.create({a:{color:'red'},b:{color:'blue'}});const alias=s.a;export const First=()=>{const alias=s.b;return <div sx={alias}/>};export const Second=()=> <div sx={alias}/>;`,
    );
    expect(output).toContain(classHash({ color: 'red' }));
  });
  it('preserves defaults on interface Style props', async () => {
    const output = await run(
      prefix +
        `interface Props {cardStyle?:css.Style};const s=css.create({a:{color:'red'}});export const Card=({cardStyle=s.a}:Props)=><div sx={cardStyle}/>;export const App=()=> <Card/>;`,
    );
    expect(output).toContain(classHash({ color: 'red' }));
  });

  it('selects the default or supplied style at runtime', async () => {
    const source =
      prefix +
      `const s=css.create({a:{color:'red'},b:{color:'blue'}});export const Card=({cardStyle=s.a}:{cardStyle?:css.Style})=><div sx={cardStyle}/>;export const App=()=> <><Card/><Card cardStyle={s.b}/></>;`;
    const file = path.join(directory, 'fixture.tsx');
    fs.writeFileSync(file, source);
    try {
      const output = await run(source);
      const code = transformSync(
        output.replace(/^import .*\.css["'];$/gm, ''),
        {
          jsc: {
            parser: { syntax: 'typescript', tsx: true },
            transform: { react: { runtime: 'classic' } },
          },
          module: { type: 'commonjs' },
        },
      ).code;
      const exports: any = {};
      new Function('React', 'exports', code)(
        {
          createElement: (type: any, props: any, ...children: any[]) => ({
            type,
            props,
            children,
          }),
        },
        exports,
      );
      expect(exports.Card({}).props.className).toBe(
        classHash({ color: 'red' }),
      );
      const tree = exports.App();
      const supplied = tree.children[1].props;
      expect(exports.Card(supplied).props.className).toBe(
        classHash({ color: 'blue' }),
      );
      expect(exports.Card({ cardStyle: null }).props.className).toBe('');
      expect(exports.Card({ cardStyle: false }).props.className).toBe('');
    } finally {
      fs.rmSync(file);
    }
  });

  const spreadPrefix = `import * as css from '@plumeria/core';const s=css.create({a:{color:'red'},b:{padding:4}});`;
  it.each([
    ['a style prop', `export const App=()=> <div sx={[s.a, ...[s.b]]}/>;`],
    [
      'a prop default',
      `export const Card=({cardStyle=[s.a,...[s.b]]}:{cardStyle?:css.Style})=><div sx={cardStyle}/>;export const App=()=> <Card/>;`,
    ],
    [
      'css.use',
      `export const App=()=> <div className={css.use([s.a, ...[s.b]])}/>;`,
    ],
    [
      'a component prop',
      `const Card=({boxStyle}:{boxStyle?:css.Style})=><div sx={boxStyle}/>;export const App=()=> <Card boxStyle={[s.a, ...[s.b]]}/>;`,
    ],
  ])(
    'rejects a spread element in a style array passed to %s',
    async (_case, body) => {
      await expect(run(spreadPrefix + body)).rejects.toThrow(
        /Spread elements in a style array are not supported/,
      );
    },
  );

  it('keeps a spread in an array that carries no style', async () => {
    const output = await run(
      spreadPrefix +
        `const rest=[2,3];export const App=()=> <div sx={s.a} data-x={[1, ...rest]}/>;`,
    );
    expect(output).toContain(classHash({ color: 'red' }));
  });

  it('accepts an omitted optional style prop read off rest props', async () => {
    const output = await run(
      `import * as css from '@plumeria/core';export const Card=({...rest}:{cardStyle?:css.Style})=><div sx={rest.cardStyle}/>;export const App=()=> <Card/>;`,
    );
    expect(output).toContain('className');
  });

  it('rejects a member read off a destructured style prop', async () => {
    await expect(
      run(
        `import * as css from '@plumeria/core';export const Card=({styles}:{styles:any})=><div sx={styles.a}/>;export const App=()=> <Card styles={{}}/>;`,
      ),
    ).rejects.toThrow(/Dynamic or unresolvable style object/);
  });

  it('keeps a spread in a component prop array of plain data', async () => {
    const output = await run(
      spreadPrefix +
        `const posts=[{text:'a',url:'/a'}];export const App=()=> <Nav items={[...posts, {text:'b',url:'/b'}]} sx={s.a}/>;`,
    );
    expect(output).toContain(classHash({ color: 'red' }));
  });

  const defaultPrefix = `import * as css from '@plumeria/core';const s=css.create({a:{color:'red'},b:{padding:4},box:(n:number)=>({margin:n})});`;
  it.each([
    ['a conditional', `on?s.a:s.b`],
    ['a logical branch', `on&&s.a`],
    ['a dynamic call', `s.box(4)`],
  ])('rejects %s as a style prop default', async (_case, value) => {
    await expect(
      run(
        defaultPrefix +
          `export const Card=({on,cardStyle=${value}}:{on?:boolean;cardStyle?:css.Style})=><div sx={cardStyle}/>;export const App=()=> <Card/>;`,
      ),
    ).rejects.toThrow(/A style prop default must be a defined style/);
  });

  it('decodes escapes in a string argument of a dynamic style', async () => {
    const output = await run(
      `import * as css from '@plumeria/core';const s=css.create({text:(c:string)=>({color:c})});export const App=()=> <div sx={s.text("\\u0072ed")}/>;`,
    );
    expect(output).toMatch(/["']red["']/);
    expect(output).not.toContain('u0072ed');
  });

  it('decodes escapes in a string argument followed by a written unit', async () => {
    const output = await run(
      `import * as css from '@plumeria/core';const s=css.create({box:(w:string)=>({width:\`\${w}px\`})});export const App=()=> <div sx={s.box("\\u0031\\u0032")}/>;`,
    );
    expect(output).toMatch(/["']12px["']/);
    expect(output).not.toContain('u0031');
  });

  it.each(['null', 'undefined', 'false as unknown as css.Style'])(
    'accepts %s as a style prop default',
    async (value) => {
      const output = await run(
        defaultPrefix +
          `export const Card=({cardStyle=${value}}:{cardStyle?:css.Style})=><div sx={cardStyle}/>;export const App=()=> <Card/>;`,
      );
      expect(output).toContain('className');
    },
  );
});
