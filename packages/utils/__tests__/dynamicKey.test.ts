import { parseSync, type ObjectExpression } from '@swc/core';
import type { CSSValue } from '../src/types';
import {
  styleFunctionsOf,
  isUnitlessProp,
  splitVarByUnit,
  applyVarFallback,
  resolveDynamicStyle,
  type DynamicStyleTables,
} from '../src/dynamicKey';

const object = (code: string): ObjectExpression =>
  (parseSync(`const styles = ${code}`, { syntax: 'typescript' }).body[0] as any)
    .declarations[0].init;
const tables: DynamicStyleTables = {
  keyframesHashTable: {},
  viewTransitionHashTable: {},
  createThemeHashTable: {},
  createThemeObjectTable: {},
  createHashTable: {},
  createStaticHashTable: {},
  createStaticObjectTable: {},
};

describe('styleFunctionsOf', () => {
  test('extracts arrow and regular functions, parameters and literal defaults', () => {
    const result = styleFunctionsOf(
      object(`{
      arrow: (size, opacity = 1) => ({ width: size, opacity }),
      regular: function(size = 2) { return { width: size }; },
      wrapped: function(size) { return ({ width: size }); },
      named: ({ width, color = 'red', opacity: alpha, height: size = 4 }) => ({ width, color, opacity: alpha, height: size }),
      empty: () => ({}),
      array: ([size]) => ({ width: size }),
      rest: (...size) => ({ width: 1 }),
      emptyNamed: ({}) => ({}),
      unsupported: ({ ...rest }) => ({}),
      quoted: ({ 'width': size }) => ({}),
      static: { color: 'red' },
      'ignored': () => ({}),
      method() {},
      noReturn: () => {},
      bareReturn: () => { return; },
      number: () => 1,
      ...other
    }`),
    );
    expect(Object.keys(result)).toEqual([
      'arrow',
      'regular',
      'wrapped',
      'named',
      'empty',
      'array',
      'rest',
      'emptyNamed',
      'unsupported',
      'quoted',
    ]);
    expect(result.arrow.params).toEqual(['size', 'opacity']);
    expect(result.arrow.defaults?.opacity).toMatchObject({
      type: 'NumericLiteral',
      value: 1,
    });
    expect(result.regular.defaults?.size).toMatchObject({ value: 2 });
    expect(result.named.named).toEqual([
      { key: 'width', local: 'width' },
      { key: 'color', local: 'color' },
      { key: 'opacity', local: 'alpha' },
      { key: 'height', local: 'size' },
    ]);
    expect(result.named.defaults).toMatchObject({
      color: { value: 'red' },
      size: { value: 4 },
    });
    for (const key of ['array', 'rest', 'emptyNamed', 'unsupported', 'quoted'])
      expect(result[key].named).toBeUndefined();
    expect(result.array.params).toEqual(['arg']);
    expect(result.wrapped.body.type).toBe('ObjectExpression');
  });

  test('handles incomplete AST nodes without inventing parameters or bodies', () => {
    const ast = object('{ named: ({ x }) => ({}), regular: function() {} }');
    const fn = (ast.properties[0] as any).value;
    delete fn.params[0].properties;
    expect(styleFunctionsOf(ast).named.named).toBeUndefined();
    fn.params = [null];
    expect(styleFunctionsOf(ast).named.params).toEqual(['arg']);
    const regular = (ast.properties[1] as any).value;
    delete regular.body.stmts;
    expect(styleFunctionsOf(ast).regular).toBeUndefined();
    delete regular.body;
    expect(styleFunctionsOf(ast).regular).toBeUndefined();
  });
});

describe('CSS variable unit rules', () => {
  test.each([
    ['opacity', true],
    ['--custom', true],
    ['width', false],
  ])('%s unitless = %s', (prop, expected) => {
    expect(isUnitlessProp(prop)).toBe(expected);
  });

  test('leaves unused variables and variables sharing one unit rule alone', () => {
    expect(
      splitVarByUnit({ color: 'red', ':hover': { width: 1 } }, '--size'),
    ).toEqual([]);
    expect(
      splitVarByUnit({ width: 'var(--size)', height: 'var(--size)' }, '--size'),
    ).toEqual([
      { cssVar: '--size', prop: 'width', unit: 'px', written: false },
    ]);
  });

  test('leaves a variable inside a color or scale function without a unit', () => {
    expect(
      splitVarByUnit({ color: 'hsl(calc(var(--h) + 10) 85% 72%)' }, '--h'),
    ).toEqual([{ cssVar: '--h', prop: 'color', unit: '', written: true }]);
    expect(splitVarByUnit({ filter: 'brightness(var(--b))' }, '--b')).toEqual([
      { cssVar: '--b', prop: 'filter', unit: '', written: true },
    ]);
    expect(
      splitVarByUnit(
        { transform: 'translateX(var(--d)) scaleX(var(--d))' },
        '--d',
      ),
    ).toEqual([
      { cssVar: '--d', prop: 'transform', unit: 'px', written: false },
      { cssVar: '--d-transform', prop: 'transform', unit: '', written: true },
    ]);
    expect(
      splitVarByUnit(
        {
          transform: 'rotate3d(var(--r), 1, 0, var(--r)deg)',
          width: 'var(--r)',
        },
        '--r',
      ),
    ).toEqual([
      { cssVar: '--r', prop: 'transform', unit: '', written: true },
      {
        cssVar: '--r-transform',
        prop: 'transform',
        unit: 'deg',
        written: true,
      },
      { cssVar: '--r-width', prop: 'width', unit: 'px', written: false },
    ]);
  });

  test('splits nested declarations by units and replaces every occurrence', () => {
    const style = {
      width: 'var(--size)',
      ':hover': {
        opacity: 'calc(var(--size) + var(--size))',
        height: 'var(--size)',
        color: 'red',
        nested: { '--custom': 'var(--size)' },
      },
      // Exercise the runtime guard for a null declaration.
      other: null as unknown as CSSValue,
    };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'width', unit: 'px', written: false },
      { cssVar: '--size-opacity', prop: 'opacity', unit: '', written: false },
    ]);
    expect(style[':hover']).toEqual({
      opacity: 'calc(var(--size-opacity) + var(--size-opacity))',
      height: 'var(--size)',
      color: 'red',
      nested: { '--custom': 'var(--size-opacity)' },
    });
    applyVarFallback(style, '--size', 4, { unit: 'px', written: false });
    applyVarFallback(style, '--size-opacity', 4, { unit: '', written: false });
    expect(style.width).toBe('var(--size, 4px)');
    expect(style[':hover'].opacity).toBe(
      'calc(var(--size-opacity, 4) + var(--size-opacity, 4))',
    );
    expect(style[':hover'].nested['--custom']).toBe('var(--size-opacity, 4)');
    const reverse = { opacity: 'var(--x)', marginTop: 'var(--x)' };
    expect(splitVarByUnit(reverse, '--x')[1]).toEqual({
      cssVar: '--x-margin-top',
      prop: 'marginTop',
      unit: 'px',
      written: false,
    });
  });
});

describe('resolveDynamicStyle', () => {
  test('rejects unsupported parameter patterns', () => {
    const func = styleFunctionsOf(
      object('{ root: ([size]) => ({ width: size }) }'),
    ).root;
    expect(() => resolveDynamicStyle(func, [], {}, tables)).toThrow(
      'array and rest parameters are not supported',
    );
  });

  test('hands arithmetic on a runtime parameter to the element as pieces', () => {
    const func = styleFunctionsOf(
      object('{ root: (size) => ({ width: size + GAP, height: -size }) }'),
    ).root;
    const { style, derived, varGroups } = resolveDynamicStyle(
      func,
      ['size'],
      { GAP: 4 },
      tables,
    );
    expect(derived).toEqual([
      { name: 'size-1', pieces: [{ param: 'size' }, ' + ', '4'] },
      { name: 'size-2', pieces: ['-', '(', { param: 'size' }, ')'] },
    ]);
    const width = varGroups.get('size-1')![0].cssVar;
    const height = varGroups.get('size-2')![0].cssVar;
    expect(style).toEqual({
      width: `var(${width})`,
      height: `var(${height})`,
    });
    expect(varGroups.get('size')).toEqual([]);
  });

  test('leaves an operand it cannot evaluate to the body to report', () => {
    const func = styleFunctionsOf(
      object('{ root: (size) => ({ width: size + `${missing}px` }) }'),
    ).root;
    expect(() => resolveDynamicStyle(func, ['size'], {}, tables)).toThrow(
      'Cannot resolve static value: missing.',
    );
  });

  test('resolves static values without mutating the caller table', () => {
    const func = styleFunctionsOf(
      object('{ root: (size = 2) => ({ width: size }) }'),
    ).root;
    const staticTable = { size: 10 };
    expect(resolveDynamicStyle(func, [], staticTable, tables)).toEqual({
      style: { width: 10 },
      varGroups: new Map(),
      derived: [],
    });
    expect(staticTable).toEqual({ size: 10 });
    const plain = {
      params: [],
      bindings: [],
      body: object('{ color: "red" }'),
    };
    expect(resolveDynamicStyle(plain, [], {}, tables).style).toEqual({
      color: 'red',
    });
  });

  test('deduplicates runtime parameters and adds unit-specific default fallbacks', () => {
    const func = styleFunctionsOf(
      object(
        '{ root: (size = 4, color = "red", unused = true) => ({ width: size, opacity: size, color }) }',
      ),
    ).root;
    const result = resolveDynamicStyle(
      func,
      ['size', 'size', 'missing'],
      {},
      tables,
    )!;
    expect([...result.varGroups.keys()]).toEqual([
      'size',
      'missing',
      'color',
      'unused',
    ]);
    const [length, unitless] = result.varGroups.get('size')!;
    expect(result.style).toEqual({
      width: `var(${length.cssVar}, 4px)`,
      opacity: `var(${unitless.cssVar}, 4)`,
      color: `var(${result.varGroups.get('color')![0].cssVar}, red)`,
    });
    expect(result.varGroups.get('missing')).toEqual([]);
    expect(result.varGroups.get('unused')).toEqual([]);
    expect(resolveDynamicStyle(func, ['size'], {}, tables).style).toEqual(
      resolveDynamicStyle(func, [], {}, tables).style,
    );
  });

  test('rejects a default it cannot reproduce for a parameter the body reads', () => {
    const resolve = (source: string, definite?: string[]) => {
      const func = styleFunctionsOf(object(source)).root;
      return resolveDynamicStyle(
        func,
        ['size'],
        {},
        tables,
        undefined,
        definite && new Set(definite),
      );
    };
    expect(() =>
      resolve('{ root: (size = missing) => ({ width: size }) }'),
    ).toThrow('Cannot resolve the default of "size" at build time (missing).');
    expect(() =>
      resolve('{ root: (size = missing + 1) => ({ width: size }) }'),
    ).toThrow('Cannot resolve static value: missing.');
    expect(() =>
      resolve('{ root: (size = null) => ({ width: size }) }'),
    ).toThrow('The default of "size" is null');
    expect(() =>
      resolve('{ root: (size, flag = missing) => ({ width: size }) }'),
    ).not.toThrow();
    expect(
      resolve('{ root: (size = missing) => ({ width: size }) }', ['size'])
        .style,
    ).toEqual(
      resolve('{ root: (size = missing + 1) => ({ width: size }) }', ['size'])
        .style,
    );
  });

  test('only applies defaults for parameters that were not provided', () => {
    const func = styleFunctionsOf(
      object('{ root: (size = 4, color = "red") => ({ width: size, color }) }'),
    ).root;
    const result = resolveDynamicStyle(
      func,
      ['size'],
      {},
      tables,
      new Set(['size']),
    )!;

    expect(result.style.width).toBe(
      `var(${result.varGroups.get('size')![0].cssVar})`,
    );
    expect(result.style.color).toBe(
      `var(${result.varGroups.get('color')![0].cssVar}, red)`,
    );
  });
});

describe('a unit written after the variable', () => {
  test.each([
    ['%', 'var(--size)%', '%'],
    ['px', 'var(--size)px', 'px'],
    ['ms', 'var(--size)ms', 'ms'],
    ['inside calc', 'calc(100% - var(--size)px)', 'px'],
    ['a container unit', 'var(--size)cqmin', 'cqmin'],
    ['a flex unit', 'var(--size)fr', 'fr'],
  ])('moves it into the value: %s', (_name, value, unit) => {
    const style = { width: value };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'width', unit, written: true },
    ]);
    expect(style.width).toBe(
      value.replace(`var(--size)${unit}`, 'var(--size)'),
    );
  });

  test.each(['vb', 'vi', 'svb', 'svi', 'lvb', 'lvi', 'dvb', 'dvi'])(
    'reads a block or inline viewport unit like the rest of its family: %s',
    (unit) => {
      const style = { width: `var(--size)${unit}` };
      expect(splitVarByUnit(style, '--size')).toEqual([
        { cssVar: '--size', prop: 'width', unit, written: true },
      ]);
      expect(style.width).toBe('var(--size)');
    },
  );

  test.each([
    ['nothing follows', 'var(--size)'],
    ['a factor follows', 'calc(var(--size) * 2)'],
    ['a word follows', 'var(--size)solid'],
    ['a word starting with a unit follows', 'var(--size)pxfoo'],
    ['a digit follows the unit', 'var(--size)q2'],
  ])('leaves the declaration alone: %s', (_name, value) => {
    const style = { width: value };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'width', unit: 'px', written: false },
    ]);
    expect(style.width).toBe(value);
  });

  test('splits a parameter that both spells the unit out and does not', () => {
    const style = { width: 'var(--size)', marginTop: 'var(--size)%' };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'width', unit: 'px', written: false },
      {
        cssVar: '--size-margin-top',
        prop: 'marginTop',
        unit: '%',
        written: true,
      },
    ]);
    expect(style.marginTop).toBe('var(--size-margin-top)');
  });

  test('gives every unit its own variable, not just the first two', () => {
    const style = {
      width: 'var(--size)px',
      margin: 'var(--size)rem',
      translate: 'var(--size)%',
      opacity: 'var(--size)',
    };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'width', unit: 'px', written: true },
      { cssVar: '--size-margin', prop: 'margin', unit: 'rem', written: true },
      {
        cssVar: '--size-translate',
        prop: 'translate',
        unit: '%',
        written: true,
      },
      { cssVar: '--size-opacity', prop: 'opacity', unit: '', written: false },
    ]);
    expect(style).toEqual({
      width: 'var(--size)',
      margin: 'var(--size-margin)',
      translate: 'var(--size-translate)',
      opacity: 'var(--size-opacity)',
    });
  });

  test('reads every occurrence in one declaration, not only the first', () => {
    const style = { width: 'calc(var(--size)px + var(--size)%)' };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'width', unit: 'px', written: true },
      { cssVar: '--size-width', prop: 'width', unit: '%', written: true },
    ]);
    expect(style.width).toBe('calc(var(--size) + var(--size-width))');
  });

  test('keeps one variable when the occurrences share a unit', () => {
    const style = { padding: 'var(--size)px var(--size)px' };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'padding', unit: 'px', written: true },
    ]);
    expect(style.padding).toBe('var(--size) var(--size)');
  });

  test('writes the fallback under the same rule', () => {
    const style = { width: 'var(--size)', marginTop: 'var(--other)%' };
    const [width] = splitVarByUnit(style, '--size');
    const [marginTop] = splitVarByUnit(style, '--other');
    applyVarFallback(style, width.cssVar, 4, width);
    applyVarFallback(style, marginTop.cssVar, 4, marginTop);
    expect(style.width).toBe('var(--size, 4px)');
    expect(style.marginTop).toBe('var(--other, 4%)');
  });

  test('names a second unitless rule on one property by that rule', () => {
    const style = {
      width: 'var(--size)',
      lineHeight: 'var(--size)px',
      ':hover': { lineHeight: 'var(--size)' },
    };
    expect(splitVarByUnit(style, '--size')).toEqual([
      { cssVar: '--size', prop: 'width', unit: 'px', written: false },
      {
        cssVar: '--size-line-height',
        prop: 'lineHeight',
        unit: 'px',
        written: true,
      },
      {
        cssVar: '--size-line-height-unitless',
        prop: 'lineHeight',
        unit: '',
        written: false,
      },
    ]);
    expect(style[':hover'].lineHeight).toBe('var(--size-line-height-unitless)');
  });

  test.each([
    ['%', 'percent'],
    ['rem', 'rem'],
  ])('names a second rule of %s on one property %s', (unit, slug) => {
    const style = {
      width: 'var(--size)',
      lineHeight: 'var(--size)px',
      ':hover': { lineHeight: `var(--size)${unit}` },
    };
    expect(splitVarByUnit(style, '--size')[2]).toEqual({
      cssVar: `--size-line-height-${slug}`,
      prop: 'lineHeight',
      unit,
      written: true,
    });
  });
});
