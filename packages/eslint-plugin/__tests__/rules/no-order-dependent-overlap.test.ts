import * as fs from 'fs';
import * as path from 'path';
import { RuleTester } from 'eslint';
import { noOrderDependentOverlap } from '../../src/rules/no-order-dependent-overlap';

import { scanTables } from '../../src/util/scan';

jest.mock('../../src/util/scan', () => ({
  scanTables: jest.fn(jest.requireActual('../../src/util/scan').scanTables),
}));

const DIR = fs.mkdtempSync(path.join(__dirname, 'fixture-'));
afterAll(() => fs.rmSync(DIR, { recursive: true, force: true }));
fs.writeFileSync(
  path.join(DIR, 'breakpoints.ts'),
  `import * as css from '@plumeria/core';
export const bp = css.createStatic({
  medium: '@media (min-width: 600px) and (max-width: 900px)',
  wide: '@media (min-width: 700px) and (max-width: 1000px)',
  large: '@media (min-width: 1200px)',
});`,
);
const APP = path.join(DIR, 'app.ts');

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
});

ruleTester.run('no-order-dependent-overlap', noOrderDependentOverlap, {
  valid: [
    `
      import * as css from '@plumeria/core';
      css.create({
        main: {
          '@media (min-width: 600px)': { color: 'red' },
          '@media (min-width: 500px) and (min-height: 600px)': { padding: 0 },
        },
      });
    `,
    `
      import * as css from '@plumeria/core';
      css.create({
        main: {
          '@media (max-width: 600px)': { color: 'red' },
          '@media (min-width: 600px)': { color: 'blue' },
        },
      });
    `,
    `
      import * as css from '@plumeria/core';
      css.create({
        main: {
          '@media (min-width: 600px) and (max-width: 900px)': { color: 'red' },
          '@media (min-width: 700px) and (max-width: 1000px)': { padding: 0 },
        },
      });
    `,
    `
      import * as css from '@plumeria/core';
      css.create({
        main: {
          '@media (min-width: 600px) and (max-width: 900px)': { color: 'red' },
          '@media (min-width: 40em) and (max-width: 60em)': { color: 'blue' },
        },
      });
    `,
    {
      filename: APP,
      code: `
        import * as css from '@plumeria/core';
        import { bp } from './breakpoints';
        css.create({
          main: {
            [bp.medium]: { color: 'red' },
            [bp.large]: { color: 'blue' },
          },
        });
      `,
    },
    {
      code: `
        import * as css from 'not-plumeria';
        import { create as localCreate } from 'not-plumeria';
        css.create({ main: { paddingTop: 4, paddingBlockStart: 10 } });
        localCreate({ main: { top: 0, insetBlockStart: 1 } });
      `,
    },
    {
      code: `
        import css from '@plumeria/core';
        const dynamic = 'paddingTop';
        css.unknown({ main: { paddingTop: 4, paddingBlockStart: 10 } });
        css['create']({ main: { paddingTop: 4, paddingBlockStart: 10 } });
        css.create(null, { main: 1 }, { ...other });
        (function () {})();
        css.create({
          ...other,
          main: {
            ...other,
            [dynamic]: 1,
            ':hover': 2,
            '[data-active]': 3,
            '@supports (display: grid)': 4,
            '--custom-property': 5
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            padding: 4,
            paddingBlock: 8,
            paddingTop: 12
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            borderWidth: 5,
            borderTop: '1px solid red'
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            paddingTop: 4,
            ':hover': {
              paddingBlockStart: 10
            }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            marginBlock: 8,
            marginInline: 16
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            cornerShape: 'round',
            cornerTopLeftShape: 'bevel'
          }
        });
      `,
    },
    {
      code: `
        import { create, keyframes as frames, viewTransitionClass } from '@plumeria/core';
        create({ main: { marginBlock: 8, marginInline: 16 } });
        frames({ from: { padding: 4, paddingTop: 8 } });
        viewTransitionClass({ old: { borderWidth: 2, borderTop: 'solid' } });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            0: 'ignored',
            paddingTop: 4,
            nested: { paddingBlockStart: 10 }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 600px)': {
              ...shared,
              '--custom-property': 1,
              color: 'red'
            },
            '@media (min-width: 900px)': { color: 'blue' },
            '@media (max-width: 500px)': { padding: 4 },
            '@media print': { color: 'black' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 900px)': { color: 'blue' },
            '@media (min-width: 600px)': { padding: 4 }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@container card (min-width: 800px)': { color: 'blue' },
            '@container sidebar (min-width: 400px)': { color: 'red' },
            '@media (min-width: 900px)': { padding: 4 },
            '@container (min-width: 400px)': { margin: 2 }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { color: 'blue' },
            ':focus': { color: 'red' },
            ':hover:focus': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':link': { color: 'blue' },
            ':visited': { color: 'red' },
            ':hover::before': { color: 'blue' },
            ':focus::after': { color: 'red' },
            ':is(#promo)': { background: 'blue' },
            ':active': { background: 'red' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { background: 'blue', fontSize: 12 },
            ':focus': { backgroundColor: 'red', color: 'teal' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        let dynamic = 'color';
        css.create({
          main: {
            ':hover': { [dynamic]: 'blue' },
            ':focus': { color: 'red' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':host(.active)': { color: 'red' },
            ':hover': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { color: 'red' },
            ':not(:hover)': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover::part(icon)': { color: 'red' },
            ':focus::part(label)': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '[data-state="checked"]': { color: 'red' },
            "[data-state='unchecked']": { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':user-valid': { color: 'red' },
            ':user-invalid': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':dir(ltr)': { color: 'red' },
            ':dir(rtl)': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':nth-child(odd)': { color: 'red' },
            ':nth-child(even)': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':playing': { color: 'red' },
            ':paused': { color: 'blue' }
          }
        });
      `,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':not([data-state])': { color: 'red' },
            '[data-state="open"]': { color: 'blue' }
          }
        });
      `,
    },
  ],
  invalid: [
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 600px)': { color: 'red' },
            '@media (min-width: 500px) and (min-height: 600px)': { color: 'blue' },
          },
        });
      `,
      errors: 1,
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '[type="checkbox"]': { color: 'red' },
            '[type="CHECKBOX"]': { color: 'blue' }
          }
        });
      `,
      errors: [{ messageId: 'state' }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '[viewBox="0 0 24 24"]': { color: 'red' },
            '[viewbox="0 0 16 16"]': { color: 'blue' }
          }
        });
      `,
      errors: [{ messageId: 'state' }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 600px) and (max-width: 900px)': { color: 'red' },
            '@media (min-width: 700px) and (max-width: 1000px)': { color: 'blue' },
          },
        });
      `,
      errors: [{ messageId: 'crossingCondition' }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@container (min-width: 300px) and (max-width: 500px)': { color: 'red' },
            '@container (min-width: 400px) and (max-width: 700px)': { color: 'blue' },
          },
        });
      `,
      errors: [{ messageId: 'crossingCondition' }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const bp = css.createStatic({
          medium: '@media (min-width: 600px) and (max-width: 900px)',
          wide: '@media (min-width: 700px) and (max-width: 1000px)',
        });
        css.create({
          main: {
            [bp.medium]: { color: 'red' },
            [bp.wide]: { color: 'blue' },
          },
        });
      `,
      errors: [{ messageId: 'crossingCondition' }],
    },
    {
      filename: APP,
      code: `
        import * as css from '@plumeria/core';
        import { bp } from './breakpoints';
        css.create({
          main: {
            [bp.medium]: { color: 'red' },
            [bp.wide]: { color: 'blue' },
          },
        });
      `,
      errors: [{ messageId: 'crossingCondition' }],
    },
    {
      code: `
        import { create as make } from '@plumeria/core';
        make({ main: { 'paddingTop': 4, ['paddingBlockStart']: 10 } });
      `,
      errors: [
        {
          messageId: 'alias',
          data: { first: 'paddingTop', second: 'paddingBlockStart' },
          suggestions: 2,
        },
      ],
    },
    {
      code: `
        import { 'create' as make } from '@plumeria/core';
        make({ main: { inlineSize: 10, width: 20 } });
      `,
      errors: [{ messageId: 'alias', suggestions: 2 }],
    },
    {
      code: `
        import { keyframes } from '@plumeria/core';
        keyframes({ from: { overflowBlock: 'clip', overflowY: 'hidden', } });
      `,
      errors: [{ messageId: 'alias', suggestions: 2 }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.positionTry({ minInlineSize: 10, minWidth: 20 });
      `,
      errors: [{ messageId: 'alias', suggestions: 2 }],
    },
    {
      code: `
        import css from '@plumeria/core';
        css.viewTransitionClass({
          old: { minInlineSize: 10, minWidth: 20 },
          new: { overscrollBehaviorInline: 'auto', overscrollBehaviorX: 'none' }
        });
      `,
      errors: [
        { messageId: 'alias', suggestions: 2 },
        { messageId: 'alias', suggestions: 2 },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            paddingTop: 4,
            paddingBlockStart: 10
          }
        });
      `,
      errors: [
        {
          messageId: 'alias',
          data: { first: 'paddingTop', second: 'paddingBlockStart' },
          suggestions: [
            {
              messageId: 'keep',
              data: { keep: 'paddingBlockStart' },
              output: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            paddingBlockStart: 10
          }
        });
      `,
            },
            {
              messageId: 'keep',
              data: { keep: 'paddingTop' },
              output: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            paddingTop: 4
          }
        });
      `,
            },
          ],
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            borderTop: '1px solid red',
            borderBlockWidth: 5
          }
        });
      `,
      errors: [{ messageId: 'crossing', suggestions: [] }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            blockSize: 100,
            height: 200
          }
        });
      `,
      errors: [
        {
          messageId: 'alias',
          suggestions: [
            {
              messageId: 'keep',
              data: { keep: 'height' },
              output: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            height: 200
          }
        });
      `,
            },
            {
              messageId: 'keep',
              data: { keep: 'blockSize' },
              output: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            blockSize: 100
          }
        });
      `,
            },
          ],
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            '@media (min-width: 600px)': {
              insetBlockStart: 0,
              top: 10
            }
          }
        });
      `,
      errors: [
        {
          messageId: 'alias',
          suggestions: [
            {
              messageId: 'keep',
              data: { keep: 'top' },
              output: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            '@media (min-width: 600px)': {
              top: 10
            }
          }
        });
      `,
            },
            {
              messageId: 'keep',
              data: { keep: 'insetBlockStart' },
              output: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            '@media (min-width: 600px)': {
              insetBlockStart: 0
            }
          }
        });
      `,
            },
          ],
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        const styles = css.create({
          main: {
            borderBlockColor: 'red',
            borderBlockStart: '1px solid blue'
          }
        });
      `,
      errors: [{ messageId: 'crossing', suggestions: [] }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 900px)': { color: 'blue' },
            '@media (min-width: 600px)': { color: 'red' }
          }
        });
      `,
      errors: [
        {
          messageId: 'condition',
          data: {
            narrow: '@media (min-width: 900px)',
            broad: '@media (min-width: 600px)',
            property: 'color',
          },
          suggestions: [
            {
              messageId: 'swap',
              data: {
                narrow: '@media (min-width: 900px)',
                broad: '@media (min-width: 600px)',
              },
              output: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 600px)': { color: 'red' },
            '@media (min-width: 900px)': { color: 'blue' }
          }
        });
      `,
            },
          ],
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@container card (min-width: 800px)': { color: 'blue' },
            '@container card (min-width: 400px)': { color: 'red' }
          }
        });
      `,
      errors: [
        {
          messageId: 'condition',
          data: {
            narrow: '@container card (min-width: 800px)',
            broad: '@container card (min-width: 400px)',
            property: 'color',
          },
          suggestions: 1,
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 700px) and (max-width: 900px)': { color: 'blue' },
            '@media (min-width: 600px) and (max-width: 1000px)': { color: 'red' }
          }
        });
      `,
      errors: [{ messageId: 'condition', suggestions: 1 }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { color: 'blue' },
            ':focus': { color: 'red' }
          }
        });
      `,
      errors: [
        {
          messageId: 'state',
          data: {
            first: ':hover',
            second: ':focus',
            property: 'color',
            compound: ':hover:focus',
          },
          suggestions: [],
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { color: 'blue', background: 'navy', fontSize: 12 },
            ':focus': { color: 'red', background: 'maroon' }
          }
        });
      `,
      errors: [{ messageId: 'state', suggestions: [] }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover::before': { color: 'blue' },
            ':focus::before': { color: 'red' }
          }
        });
      `,
      errors: [
        {
          messageId: 'state',
          data: {
            first: ':hover::before',
            second: ':focus::before',
            property: 'color',
            compound: ':hover:focus::before',
          },
          suggestions: [],
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            '@media (min-width: 700px)': {
              ':hover': { color: 'blue' },
              ':focus': { color: 'red' }
            }
          }
        });
      `,
      errors: [{ messageId: 'state', suggestions: [] }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { borderTop: '1px solid red' },
            ':focus': { borderBlockWidth: 5 }
          }
        });
      `,
      errors: [{ messageId: 'state', suggestions: [] }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { color: 'blue' },
            ':focus': { color: 'red' },
            ':hover:focus': { background: 'white' }
          }
        });
      `,
      errors: [{ messageId: 'state', suggestions: [] }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover': { '--color': 'red' },
            ':focus': { '--color': 'blue' }
          }
        });
      `,
      errors: [
        {
          messageId: 'state',
          data: {
            first: ':hover',
            second: ':focus',
            property: '--color',
            compound: ':hover:focus',
          },
          suggestions: [],
        },
      ],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':checked': { color: 'red' },
            ':indeterminate': { color: 'blue' }
          }
        });
      `,
      errors: [{ messageId: 'state', suggestions: [] }],
    },
    {
      code: `
        import * as css from '@plumeria/core';
        css.create({
          main: {
            ':hover::part(icon)': { color: 'red' },
            ':focus::part(icon)': { color: 'blue' }
          }
        });
      `,
      errors: [
        {
          messageId: 'state',
          data: {
            first: ':hover::part(icon)',
            second: ':focus::part(icon)',
            property: 'color',
            compound: ':hover:focus::part(icon)',
          },
          suggestions: [],
        },
      ],
    },
  ],
});

fs.writeFileSync(
  path.join(DIR, 'shared.ts'),
  `import * as css from '@plumeria/core';
import { bp } from './breakpoints';
export const shared = css.create({
  edge: { paddingTop: 4 },
  medium: { [bp.medium]: { color: 'red' } },
  broad: { '@media (min-width: 600px)': { color: 'red' } },
  grid: { '@supports (display: grid)': { [bp.medium]: { color: 'red' } } },
});`,
);

const component = (name: string, local: string, sx: string) => {
  const filename = path.join(DIR, `${name}.tsx`);
  const code = `import * as css from '@plumeria/core';
import { shared } from './shared';
import * as tokens from './shared';
const styles = css.create(${local});
export const App = ({ active, size }) => <div sx={${sx}} />;
`;
  fs.writeFileSync(filename, code);
  return { filename, code };
};

const composedTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

composedTester.run(
  'no-order-dependent-overlap composed',
  noOrderDependentOverlap,
  {
    valid: [
      component(
        'SameProperty',
        `{ box: { paddingTop: 10 } }`,
        `[shared.edge, styles.box]`,
      ),
      component(
        'ContainedCondition',
        `{ box: { '@media (min-width: 700px) and (max-width: 1000px)': { color: 'blue' } } }`,
        `[shared.broad, styles.box]`,
      ),
      (() => {
        const filename = path.join(DIR, 'Shadowed.tsx');
        const code = `import * as css from '@plumeria/core';
import { shared } from './shared';
const styles = css.create({ box: { paddingBlockStart: 10 } });
export const App = ({ local }) => {
  const styles = local;
  return <div sx={[shared.edge, styles.box]} />;
};
`;
        fs.writeFileSync(filename, code);
        return { filename, code };
      })(),
      component(
        'ExclusiveGuards',
        `{ box: { paddingBlockStart: 10 } }`,
        `[active && shared.edge, !active && styles.box]`,
      ),
      component(
        'ExclusiveBranches',
        `{ box: { paddingBlockStart: 10 } }`,
        `[active ? shared.edge : null, !active && styles.box]`,
      ),
      (() => {
        const filename = path.join(DIR, 'SameChoice.tsx');
        const code = `import * as css from '@plumeria/core';
import { sizes } from './sizes';
const styles = css.create({ small: { paddingTop: 4 }, large: { margin: 0 } });
export const App = ({ size }) => <div sx={[sizes[size], styles[size]]} />;
`;
        fs.writeFileSync(
          path.join(DIR, 'sizes.ts'),
          `import * as css from '@plumeria/core';
export const sizes = css.create({ small: { margin: 0 }, large: { paddingBlockStart: 10 } });`,
        );
        fs.writeFileSync(filename, code);
        return { filename, code };
      })(),
      component(
        'Alternatives',
        `{ box: { paddingBlockStart: 10 } }`,
        `[active ? shared.edge : styles.box]`,
      ),
    ],
    invalid: [
      {
        ...component(
          'Alias',
          `{ box: { paddingBlockStart: 10 } }`,
          `[shared.edge, styles.box]`,
        ),
        errors: [
          {
            messageId: 'composedProperty',
            data: {
              first: 'padding-top',
              second: 'padding-block-start',
              left: 'shared.edge',
              right: 'styles.box',
            },
          },
        ],
      },
      {
        ...component(
          'CrossingCondition',
          `{ box: { '@media (min-width: 700px) and (max-width: 1000px)': { color: 'blue' } } }`,
          `[tokens.shared.medium, active && styles.box]`,
        ),
        errors: [
          {
            messageId: 'composedCondition',
            data: {
              first: '@media (min-width: 600px) and (max-width: 900px)',
              second: '@media (min-width: 700px) and (max-width: 1000px)',
              property: 'color',
              left: 'tokens.shared.medium',
              right: 'styles.box',
            },
          },
        ],
      },
      {
        ...component(
          'CalledGuards',
          `{ box: { paddingBlockStart: 10 } }`,
          `[active() && shared.edge, !active() && styles.box]`,
        ),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...component(
          'MemberGuards',
          `{ box: { paddingBlockStart: 10 } }`,
          `[size.on && shared.edge, !size.on && styles.box]`,
        ),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...(() => {
          const filename = path.join(DIR, 'Reassigned.tsx');
          const code = `import * as css from '@plumeria/core';
import { shared } from './shared';
const styles = css.create({ box: { paddingBlockStart: 10 } });
export const App = ({ active }) => {
  active = !active;
  return <div sx={[active && shared.edge, !active && styles.box]} />;
};
`;
          fs.writeFileSync(filename, code);
          return { filename, code };
        })(),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...(() => {
          const filename = path.join(DIR, 'ImportedGuard.tsx');
          const code = `import * as css from '@plumeria/core';
import { shared } from './shared';
import { on } from './flags';
const styles = css.create({ box: { paddingBlockStart: 10 } });
export const App = () => <div sx={[on && shared.edge, !on && styles.box]} />;
`;
          fs.writeFileSync(filename, code);
          return { filename, code };
        })(),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...(() => {
          const filename = path.join(DIR, 'SameChoiceOverlap.tsx');
          const code = `import * as css from '@plumeria/core';
import { sizes } from './sizes';
const styles = css.create({ small: { margin: 0 }, large: { paddingTop: 4 } });
export const App = ({ size }) => <div sx={[sizes[size], styles[size]]} />;
`;
          fs.writeFileSync(filename, code);
          return { filename, code };
        })(),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...component(
          'NestedCondition',
          `{ box: { '@supports (display: grid)': { '@media (min-width: 700px) and (max-width: 1000px)': { color: 'blue' } } } }`,
          `[shared.grid, styles.box]`,
        ),
        errors: [
          {
            messageId: 'composedCondition',
            data: {
              first: '@media (min-width: 600px) and (max-width: 900px)',
              second: '@media (min-width: 700px) and (max-width: 1000px)',
              property: 'color',
              left: 'shared.grid',
              right: 'styles.box',
            },
          },
        ],
      },
      {
        ...component(
          'Variant',
          `{ small: { margin: 0 }, large: { paddingBlockStart: 10 } }`,
          `[shared.edge, styles[size]]`,
        ),
        errors: [{ messageId: 'composedProperty' }],
      },
    ],
  },
);

const compositionFile = (name: string, code: string) => {
  const filename = path.join(DIR, name + '.tsx');
  fs.writeFileSync(filename, code);
  return { filename, code };
};

fs.writeFileSync(
  path.join(DIR, 'defaultStyles.ts'),
  `import * as css from '@plumeria/core';
const defaults = css.create({ edge: { paddingTop: 4 } });
export default defaults;`,
);

composedTester.run(
  'no-order-dependent-overlap composition inputs',
  noOrderDependentOverlap,
  {
    valid: [
      compositionFile(
        'Unresolved',
        `
      import * as tokens from './shared';
      import { absent } from './shared';
      import missing from './missing';
      const plain = {};
      export function App(props) {
        return <div sx={[unknown.edge, props.edge, plain.edge, tokens.edge,
          missing.edge, absent.edge, tokens[props.key].edge, getStyles().edge]} />;
      }
    `,
      ),
      compositionFile(
        'NonStyles',
        `
      import { bp } from './breakpoints';
      import { shared } from './shared';
      class View {
        #edge;
        render() {
          return <div title="view" sx={[bp.medium, shared.absent, shared.#edge]} />;
        }
      }
    `,
      ),
      compositionFile(
        'IgnoredAttributes',
        `
      import { shared } from './shared';
      export const App = () => <div data:styles={[shared.edge, shared.edge]} sx={shared.edge} />;
    `,
      ),
      component(
        'DistinctContainerProperties',
        `{
      first: { '@container (min-width: 600px) and (max-width: 900px)': { color: 'red', '--tone': 'red' } },
      second: { '@container (min-width: 700px) and (max-width: 1000px)': { margin: 0, '--tone': 'blue' } }
    }`,
        '[styles.first, styles.second]',
      ),
    ],
    invalid: [
      {
        ...compositionFile(
          'NamedFactory',
          `
        import { create } from '@plumeria/core';
        import defaults from './defaultStyles';
        const styles = create({ box: { paddingBlockStart: 10 } });
        export const App = () => <div sx={[defaults['edge'] || null, styles.box]} />;
      `,
        ),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...compositionFile(
          'QuotedImport',
          `
        import { "shared" as shared } from './shared';
        import * as css from '@plumeria/core';
        const styles = css.create({ box: { paddingBlockStart: 10 } });
        export const App = () => <div sx={[shared.edge, styles.box]} />;
      `,
        ),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...component(
          'ContainerAliases',
          `{
        first: { '@container (min-width: 600px) and (max-width: 900px)': { paddingTop: 4 } },
        second: { '@container (min-width: 700px) and (max-width: 1000px)': { paddingBlockStart: 10 } }
      }`,
          '[styles.first, styles.second]',
        ),
        errors: [{ messageId: 'composedCondition' }],
      },
    ],
  },
);

const receiver = (name: string, local: string, jsx: string) =>
  compositionFile(
    name,
    `import * as css from '@plumeria/core';
const styles = css.create(${local});
export const ${name} = ${jsx};
`,
  );

const caller = (name: string, callee: string, local: string) =>
  compositionFile(
    name,
    `import * as css from '@plumeria/core';
import { ${callee} } from './${callee}';
const styles = css.create(${local});
export const ${name} = () => <${callee} sx={styles.edge} />;
`,
  );

const destructured = receiver(
  'Destructured',
  `{ base: { paddingBlockStart: 10 } }`,
  `({ sx }) => <button sx={[styles.base, sx]} />`,
);
caller('DestructuredPage', 'Destructured', `{ edge: { paddingTop: 4 } }`);

const member = receiver(
  'Member',
  `{ base: { paddingBlockStart: 10 } }`,
  `(props) => <button sx={[styles.base, props.sx]} />`,
);
caller('MemberPage', 'Member', `{ edge: { paddingTop: 4 } }`);

const sameName = receiver(
  'SameName',
  `{ base: { paddingTop: 10 } }`,
  `({ sx }) => <button sx={[styles.base, sx]} />`,
);
caller('SameNamePage', 'SameName', `{ edge: { paddingTop: 4 } }`);

const uncalled = receiver(
  'Uncalled',
  `{ base: { paddingBlockStart: 10 } }`,
  `({ sx }) => <button sx={[styles.base, sx]} />`,
);

const pair = receiver('Pair', `{}`, `({ a, b }) => <div sx={[a, b]} />`);
compositionFile(
  'PairPage',
  `import * as css from '@plumeria/core';
import { Pair } from './Pair';
const styles = css.create({ top: { paddingTop: 4 }, blockStart: { paddingBlockStart: 10 } });
export const First = () => <Pair a={styles.top} />;
export const Second = () => <Pair b={styles.blockStart} />;
`,
);

const together = receiver(
  'Together',
  `{}`,
  `({ a, b }) => <div sx={[a, b]} />`,
);
compositionFile(
  'TogetherPage',
  `import * as css from '@plumeria/core';
import { Together } from './Together';
const styles = css.create({ top: { paddingTop: 4 }, blockStart: { paddingBlockStart: 10 } });
export const Both = () => <Together a={styles.top} b={styles.blockStart} />;
`,
);

const exclusive = receiver(
  'Exclusive',
  `{}`,
  `({ a, b }) => <div sx={[a, b]} />`,
);
compositionFile(
  'ExclusivePage',
  `import * as css from '@plumeria/core';
import { Exclusive } from './Exclusive';
const styles = css.create({ top: { paddingTop: 4 }, blockStart: { paddingBlockStart: 10 } });
export const Either = ({ active }) => (
  <Exclusive a={active && styles.top} b={!active && styles.blockStart} />
);
export const Branches = ({ active }) => (
  <Exclusive a={active ? styles.top : null} b={active ? null : styles.blockStart} />
);
export const InArray = ({ active }) => (
  <Exclusive a={[active && styles.top]} b={!active && styles.blockStart} />
);
const cache = {};
export const Indexed = ({ active }) => {
  cache[active ? 'on' : 'off'] = 1;
  return <Exclusive a={active && styles.top} b={!active && styles.blockStart} />;
};
export const Shadowed = ({ active }) => (
  <Exclusive a={active && styles.top} b={!active && styles.blockStart} />
);
export const toggle = () => {
  let active = false;
  active = true;
  return active;
};
`,
);

const keyed = receiver('Keyed', `{}`, `({ a, b }) => <div sx={[a, b]} />`);
compositionFile(
  'KeyedPage',
  `import * as css from '@plumeria/core';
import { Keyed } from './Keyed';
const left = css.create({ on: { paddingTop: 4 }, off: { marginTop: 0 } });
const right = css.create({ off: { paddingBlockStart: 10 }, on: { marginTop: 8 } });
export const Pick = ({ k }) => <Keyed a={left[k]} b={right[k]} />;
`,
);

const keyedSame = receiver(
  'KeyedSame',
  `{}`,
  `({ a, b }) => <div sx={[a, b]} />`,
);
compositionFile(
  'KeyedSamePage',
  `import * as css from '@plumeria/core';
import { KeyedSame } from './KeyedSame';
const left = css.create({ on: { paddingTop: 4 }, off: { marginTop: 0 } });
const right = css.create({ off: { marginTop: 8 }, on: { paddingBlockStart: 10 } });
export const Pick = ({ k }) => <KeyedSame a={left[k]} b={right[k]} />;
`,
);

const mutable = receiver('Mutable', `{}`, `({ a, b }) => <div sx={[a, b]} />`);
compositionFile(
  'MutablePage',
  `import * as css from '@plumeria/core';
import { Mutable } from './Mutable';
const styles = css.create({ top: { paddingTop: 4 }, blockStart: { paddingBlockStart: 10 } });
let active = true;
export const Reset = () => (
  <Mutable a={active && styles.top} reset={(active = false)} b={!active && styles.blockStart} />
);
`,
);

const slotted = receiver(
  'Slotted',
  `{ base: { paddingBlockStart: 10 } }`,
  `({ sx }) => <button sx={[styles.base, sx]} />`,
);
compositionFile(
  'SlottedPage',
  `import * as css from '@plumeria/core';
import { Slotted } from './Slotted';
const styles = css.create({ tone: { color: 'red' }, top: { paddingTop: 4 } });
export const Page = ({ active }) => <Slotted sx={[styles.tone, active && styles.top]} />;
`,
);

const slottedApart = receiver(
  'SlottedApart',
  `{ base: { paddingBlockStart: 10 } }`,
  `({ sx }) => <button sx={[styles.base, sx]} />`,
);
compositionFile(
  'SlottedApartPage',
  `import * as css from '@plumeria/core';
import { SlottedApart } from './SlottedApart';
const styles = css.create({ tone: { color: 'red' }, gap: { marginTop: 4 } });
export const Page = ({ active }) => <SlottedApart sx={[styles.tone, active && styles.gap]} />;
`,
);

composedTester.run(
  'no-order-dependent-overlap received styles',
  noOrderDependentOverlap,
  {
    valid: [
      sameName,
      uncalled,
      pair,
      exclusive,
      keyed,
      slottedApart,
      compositionFile(
        'UnresolvedReceiver',
        `
        export function View({ nested: { edge }, 1: numeric, ...rest }) {
          const child = (props) => <div sx={[props.sx, edge]} />;
          return <div sx={[rest, numeric, child().sx]} />;
        }
        export function Other(props) {
          return <div sx={[props, props['sx']]} />;
        }
      `,
      ),
    ],
    invalid: [
      { ...destructured, errors: [{ messageId: 'composedProperty' }] },
      { ...member, errors: [{ messageId: 'composedProperty' }] },
      { ...together, errors: [{ messageId: 'composedProperty' }] },
      { ...mutable, errors: [{ messageId: 'composedProperty' }] },
      { ...keyedSame, errors: [{ messageId: 'composedProperty' }] },
      { ...slotted, errors: [{ messageId: 'composedProperty' }] },
    ],
  },
);

describe('received styles with optional scan metadata', () => {
  const view = receiver(
    'PartialMetadata',
    `{ base: { paddingTop: 4 } }`,
    `({ sx }) => <div sx={[sx, styles.base]} />`,
  );

  beforeAll(() => {
    const actual = jest.requireActual<typeof import('../../src/util/scan')>(
      '../../src/util/scan',
    );
    jest.mocked(scanTables).mockImplementation((cwd, styleProp) => {
      const tables = actual.scanTables(cwd, styleProp);
      return {
        ...tables,
        componentPropsTable: {
          ...tables.componentPropsTable,
          [fs.realpathSync(view.filename) + '-PartialMetadata']: {
            sx: [
              { key: 'unknown' },
              { key: 'edge', styleObj: { paddingBlockStart: 8 } },
            ],
          },
        },
      };
    });
  });

  afterAll(() => {
    jest
      .mocked(scanTables)
      .mockImplementation(jest.requireActual('../../src/util/scan').scanTables);
  });

  composedTester.run('no-order-dependent-overlap', noOrderDependentOverlap, {
    valid: [],
    invalid: [{ ...view, errors: [{ messageId: 'composedProperty' }] }],
  });
});

const useFile = (name: string, call: string, imports = '') =>
  compositionFile(
    name,
    `import * as css from '@plumeria/core';
${imports}import { shared } from './shared';
const styles = css.create({ box: { paddingBlockStart: 10 }, same: { paddingTop: 10 } });
export const App = ({ active }) => <div className={${call}} />;
`,
  );

composedTester.run(
  'no-order-dependent-overlap css.use',
  noOrderDependentOverlap,
  {
    valid: [
      useFile('UseSame', 'css.use(shared.edge, styles.same)'),
      useFile('UseSingle', 'css.use(shared.edge)'),
      useFile(
        'UseExclusive',
        'css.use(active && shared.edge, !active && styles.box)',
      ),
      compositionFile(
        'UseShadowed',
        `import * as css from '@plumeria/core';
import { use } from '@plumeria/core';
import { shared } from './shared';
const styles = css.create({ box: { paddingBlockStart: 10 } });
export function runUse(use) {
  return use(shared.edge, styles.box);
}
export function runCss(css) {
  return css.use(shared.edge, styles.box);
}
`,
      ),
    ],
    invalid: [
      {
        ...useFile('UseAlias', 'css.use(shared.edge, styles.box)'),
        errors: [{ messageId: 'composedProperty' }],
      },
      {
        ...useFile(
          'UseNamed',
          'use(shared.edge, styles.box)',
          `import { use } from '@plumeria/core';\n`,
        ),
        errors: [{ messageId: 'composedProperty' }],
      },
    ],
  },
);
