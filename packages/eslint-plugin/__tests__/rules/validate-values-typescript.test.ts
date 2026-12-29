import { RuleTester, type Rule } from 'eslint';
import * as parser from '@typescript-eslint/parser';
import { validateValues } from '../../src/rules/validate-values';

const ruleTester = new RuleTester({
  languageOptions: { parser, ecmaVersion: 'latest', sourceType: 'module' },
});

function directListener() {
  const variables = new Map([
    [
      'UI',
      {
        defs: [
          {
            type: 'ImportBinding',
            parent: { source: { value: '@plumeria/react' } },
            node: { type: 'ImportNamespaceSpecifier' },
          },
        ],
      },
    ],
  ]);
  const reports: Rule.ReportDescriptor[] = [];
  const context = {
    options: [],
    filename: 'styles.ts',
    sourceCode: {
      getScope: () => ({ set: variables, upper: null }),
    },
    report: (descriptor: Rule.ReportDescriptor) => reports.push(descriptor),
  } as unknown as Rule.RuleContext;
  return { listener: validateValues.create(context), reports };
}

const styledCall = (member: object, properties: object[]) => ({
  type: 'CallExpression',
  callee: {
    type: 'MemberExpression',
    computed: false,
    object: {
      type: 'MemberExpression',
      computed: true,
      object: { type: 'Identifier', name: 'UI' },
      property: member,
    },
    property: { type: 'Identifier', name: 'div' },
  },
  arguments: [{ type: 'ObjectExpression', properties }],
});

const uncookedTemplate = {
  type: 'TemplateLiteral',
  expressions: [],
  quasis: [
    { type: 'TemplateElement', value: { raw: '\\unicode', cooked: null } },
  ],
};

test('ignores incomplete style properties and continues validating', () => {
  const { listener, reports } = directListener();
  const invalidColor = {
    type: 'Property',
    computed: false,
    key: { type: 'Identifier', name: 'color' },
    value: { type: 'Literal', value: 'not-a-color' },
  };
  listener.CallExpression?.(
    styledCall({ type: 'Literal', value: 'styled' }, [
      { type: 'Unsupported' },
      { ...invalidColor, key: null },
      { ...invalidColor, value: null },
      { ...invalidColor, value: uncookedTemplate },
      invalidColor,
    ]) as never,
  );
  expect(reports).toHaveLength(1);
  expect(reports[0]).toMatchObject({
    messageId: 'validateValue',
    node: invalidColor.value,
  });
});

test('ignores a styled member template without a cooked value', () => {
  const { listener, reports } = directListener();
  listener.CallExpression?.(
    styledCall(uncookedTemplate, [
      {
        type: 'Property',
        computed: false,
        key: { type: 'Identifier', name: 'color' },
        value: { type: 'Literal', value: 'not-a-color' },
      },
    ]) as never,
  );
  expect(reports).toHaveLength(0);
});

const core = `import * as css from '@plumeria/core';`;
const error = (messageId = 'validateValue', count = 1) =>
  Array.from({ length: count }, () => ({ messageId }));

ruleTester.run('validate-values (fix.md18)', validateValues, {
  valid: [
    { code: `${core} css.create({ s: { color: token as string } });` },
    { code: `${core} css.create({ s: { [dynamicKey]: 'x' } });` },
    { code: `${core} css.create({ s: { ...dynamicStyles } });` },
    {
      code: `import * as UI from 'other'; UI.styled.div({ color: 'not-a-color' });`,
    },
    {
      code: `${core} css.create({ s: { gridArea: 1, gridRow: -1, strokeWidth: 0, backgroundSize: 10, hyphenateLimitLines: 0, flexLineCount: 1 } });`,
    },
    {
      code: `${core} css.create({ s: { border: 2, outline: 1, columnRule: 2, fontSizeAdjust: 0.5, gridTemplateColumns: 80, objectPosition: -10, translate: -10, scrollMargin: -8, overflowClipMargin: 4, mask: 8 } });`,
    },
    { code: `${core} css.create({ s: { color: 'red' } as const });` },
    {
      code: `${core} css.create({ s: { unknownThing: [1], [dynamicKey]: [1] } });`,
    },
    {
      code: `${core} class A { #create; m() { css.#create({ s: { color: 'not-a-color' } }); } }`,
    },
    {
      code: `import * as UI from '@plumeria/react'; class A { #styled; m() { UI.#styled.div({ color: 'not-a-color' }); } }`,
    },
    {
      code: `${core} css.create({ s: { color: /red/ as RegExp } });`,
    },
  ],
  invalid: [
    {
      code: `import * as UI from '@plumeria/react'; UI['styled'].div({ color: 'not-a-color' });`,
      errors: error(),
    },
    {
      code: `import * as UI from '@plumeria/react'; UI[\`styled\`].div({ color: 'not-a-color' });`,
      errors: error(),
    },
    {
      code: `${core} css.create({ s: { border: -2, fontSizeAdjust: -0.5, gridAutoRows: -80, overflowClipMargin: -4 } });`,
      errors: error('validateValue', 4),
    },
    {
      code: `${core} css.create({ s: { borderImage: 30, maskBorder: 30 } });`,
      errors: error('invalidNumber', 2),
    },
    {
      code: `${core} css.create({ s: { color: 'not-a-color' as const } });`,
      errors: error(),
    },
    {
      code: `${core} css.create({ s: { width: 'red' satisfies string } });`,
      errors: error(),
    },
    {
      code: `${core} css.create({ s: { color: 'nope' } } as const);`,
      errors: error(),
    },
    {
      code: `${core} css.create({ s: { width: [10, 20] } });`,
      errors: error('invalidPrimitive'),
    },
    {
      code: `${core} css.create({ s: { width: [10, 20] as const } });`,
      errors: error('invalidPrimitive'),
    },
    {
      code: `${core} css.create({ s: { color: {} as const } });`,
      errors: error('invalidPrimitive'),
    },
    {
      code: `${core} css.create({ s: { ['color']: 'not-a-color' } });`,
      errors: error(),
    },
    {
      code: `${core} css.varType({ ['syntax']: '<length>', initialValue: 'red' });`,
      errors: error('varTypeMismatch'),
    },
    {
      code: `${core} css.create({ s: { ...{ color: 'not-a-color' } } });`,
      errors: error(),
    },
    {
      code: `${core} css.create({ ...{ s: { width: 'red' } } });`,
      errors: error(),
    },
    {
      code: `import * as UI from '@plumeria/react'; UI.styled.div({ color: 'not-a-color' });`,
      errors: error(),
    },
    {
      code: `${core} css.create({ s: { gridArea: 0, gridRow: 1.5, gridColumn: -1.5 } });`,
      errors: error('validateValue', 3),
    },
    {
      code: `${core} css.create({ s: { strokeWidth: -1, backgroundSize: -1, maskSize: -1, hyphenateLimitLines: -1, flexLineCount: 0 } });`,
      errors: error('validateValue', 5),
    },
  ],
});
