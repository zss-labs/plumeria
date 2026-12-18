import { RuleTester } from 'eslint';
import * as parser from '@typescript-eslint/parser';
import path from 'path';
import {
  isValidAtRule,
  validateAtRules,
} from '../../src/rules/validate-at-rules';

const ruleTester = new RuleTester({
  languageOptions: {
    parser,
    ecmaVersion: 'latest',
    sourceType: 'module',
    parserOptions: {
      projectService: { allowDefaultProject: ['*.ts'] },
      tsconfigRootDir: path.resolve(__dirname, '../../'),
    },
  },
});

const ruleTesterNoType = new RuleTester({
  languageOptions: { parser, ecmaVersion: 'latest', sourceType: 'module' },
});

ruleTester.run('validate-at-rules', validateAtRules, {
  valid: [
    {
      code: `
        import * as css from '@plumeria/core';
        const query = '@media (width >= 640px)' as const;
        css.create({
          box: {
            [query]: { color: 'red' },
            '@media(width >= 480px)': { color: 'red' },
            '@container card (width > 20rem)': { display: 'grid' },
            '@supports (display: grid)': { display: 'grid' },
            '@starting-style': { opacity: 0 },
          },
        });
      `,
    },
    {
      code: `import { create } from 'other-library'; create({ box: { '@unknown foo': {} } });`,
    },
    {
      code: `
        import { "create" as createStyles } from '@plumeria/core';
        createStyles({
          ...sharedStyles,
          shared: sharedStyle,
          box: {
            ...sharedRules,
            '@media print': { color: 'black' },
          },
        });
      `,
    },
  ],
  invalid: [
    {
      code: "import * as css from '@plumeria/core'; css.create({ box: { '@media (width > 1px': { color: 'red' } } });",
      errors: [{ messageId: 'unbalancedCondition' }],
    },
    {
      code: "import * as css from '@plumeria/core'; css.create({ box: { '@supports (display:grid))': { color: 'red' } } });",
      errors: [{ messageId: 'unbalancedCondition' }],
    },
    {
      code: "import * as css from '@plumeria/core'; css.create({ box: { '@': { color: 'red' } } });",
      errors: [{ messageId: 'unsupportedAtRule' }],
    },
    {
      code: `
        import { create } from '@plumeria/core';
        const unknown = '@unknown foo' as const;
        create({
          box: {
            [unknown]: { color: 'red' },
            '@mediafoo': { color: 'blue' },
            '@supports': { display: 'grid' },
            '@layer components': { color: 'blue' },
            '@scope (.card)': { color: 'green' },
            '@starting-style (.a)': { opacity: 0 },
            '@media ()': { color: 'red' },
            '@container': { color: 'red' },
          },
        });
      `,
      errors: [
        {
          message:
            "'@unknown' is not supported here. Use @media, @container, @supports or @starting-style.",
        },
        {
          message:
            "'@mediafoo' is not supported here. Use @media, @container, @supports or @starting-style.",
        },
        {
          message:
            "'@supports' needs a condition, for example '@supports (display: grid)'.",
        },
        {
          message:
            "'@layer' is not supported here. Use @media, @container, @supports or @starting-style.",
        },
        {
          message:
            "'@scope' is not supported here. Use @media, @container, @supports or @starting-style.",
        },
        {
          message:
            "'@starting-style' takes no condition. Use '@starting-style' alone.",
        },
        {
          message:
            "'@media' needs a condition, for example '@media (width >= 40rem)'.",
        },
        {
          message:
            "'@container' needs a condition, for example '@container (inline-size >= 40rem)'.",
        },
      ],
    },
  ],
});

ruleTesterNoType.run(
  'validate-at-rules without type information',
  validateAtRules,
  {
    valid: [
      {
        code: `
        import * as css from '@plumeria/core';
        let unknown = '@unknown foo';
        css.create({ box: { [unknown]: { color: 'red' } } });
      `,
      },
    ],
    invalid: [
      {
        code: `
        import * as css from '@plumeria/core';
        const unknown = '@unknown foo';
        css.create({ box: { [unknown]: { color: 'red' } } });
      `,
        errors: [{ messageId: 'unsupportedAtRule' }],
      },
      {
        code: `
        import * as css from '@plumeria/core';
        css.create({ box: { '@unknown foo': { color: 'red' } } });
      `,
        errors: [{ messageId: 'unsupportedAtRule' }],
      },
    ],
  },
);

describe('isValidAtRule', () => {
  test('accepts supported at-rules with a prelude', () => {
    expect(isValidAtRule('@media print')).toBe(true);
    expect(isValidAtRule('@supports (display: grid)')).toBe(true);
  });

  test('accepts a prelude that follows the keyword without a space', () => {
    expect(isValidAtRule('@media(min-width:640px)')).toBe(true);
    expect(isValidAtRule('@supports(display:grid)')).toBe(true);
  });

  test('rejects unknown and incomplete at-rules', () => {
    expect(isValidAtRule('@unknown foo')).toBe(false);
    expect(isValidAtRule('@media')).toBe(false);
    expect(isValidAtRule('@mediafoo')).toBe(false);
    expect(isValidAtRule('@media ')).toBe(false);
    expect(isValidAtRule('@media()')).toBe(false);
  });
});
