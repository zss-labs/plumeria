import { RuleTester } from 'eslint';
import { noUseImportant } from '../../src/rules/no-use-important';

const ruleTester = new RuleTester();

const error = { messageId: 'noUseImportant' };

ruleTester.run('no-use-important', noUseImportant, {
  valid: [
    { code: "unknown({ color: 'red!important' })" },
    { code: "(function () {})({ color: 'red!important' })" },
    {
      code: "const create = (styles) => styles; create({ color: 'red!important' })",
    },
    {
      code: "import { create } from 'other'; create({ color: 'red!important' })",
    },
    {
      code: "import * as css from 'other'; css.create({ color: 'red!important' })",
    },
    {
      code: "import { create } from '@plumeria/core'; const styles = { color: 'red!important' }; create(styles, { ...styles, opacity: 1, color: getColor() })",
    },
    ...[
      'red !important!',
      'red !important;',
      'red !importanté',
      'red !important_',
      'red !important-',
      'red !important0',
      String.raw`red !\\0mportant`,
      String.raw`red !\\110000mportant`,
      String.raw`red !\\d800mportant`,
      String.raw`red !\\dbffmportant`,
      String.raw`red !\\dfffg`,
      String.raw`red !important\\`,
    ].map((value) => ({
      code:
        "import { create } from '@plumeria/core'; create({ color: '" +
        value +
        "' })",
    })),
    {
      code: `import * as css from '@plumeria/core'; css.create({ a: { color: 'red' } })`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ a: { content: '"!important"' } })`,
    },
    {
      code: `const s = { a: { color: 'red !important' } }`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ a: { color: 'red /* !important */' } })`,
    },
    ...['red \\\\!important', 'red !\\\\/**/important', 'red \\\\'].map(
      (value) => ({
        code: `import * as css from '@plumeria/core'; css.create({ a: { color: '${value}' } })`,
      }),
    ),
  ],
  invalid: [
    ...[
      'red !/**/important',
      'red !\\t\\n\\f\\rimportant',
      'red !important /*',
      'red !\\\\important',
      '"escaped \\\\" !important" !important',
      'red!important /* comment */',
      'red !important /* a /* b */',
      'red !\\\\69mportant',
      'red !\\\\000049 MPORTANT',
      'red !\\\\69\\r\\nmportant',
    ].map((value) => ({
      code: `import * as css from '@plumeria/core'; css.create({ a: { color: '${value}' } })`,
      errors: [error],
    })),
    {
      code: `import * as css from '@plumeria/core'; css.create({ a: { color: 'red !important' } })`,
      errors: [error],
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ a: { color: 'red ! IMPORTANT' } })`,
      errors: [error],
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ a: { ':hover': { color: 'red!important' } } })`,
      errors: [error],
    },
    {
      code: `import * as css from '@plumeria/core'; const color = 'red !important'; css.create({ a: { color } })`,
      errors: [error],
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ a: { ...{ color: 'red !important' } } })`,
      errors: [error],
    },
    {
      code: `import { create as make } from '@plumeria/core'; make({ a: { color: \`red !important\` } })`,
      errors: [error],
    },
  ],
});
