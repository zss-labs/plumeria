import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { implementations } from '../compiler-implementations';

describe.each(implementations)('$name scan exclusions', ({ scanAll }) => {
  let dir: string;

  beforeEach(() => {
    dir = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'plumeria-scan-exclusions-')),
    );
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const write = (file: string, color: string) => {
    const target = path.join(dir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(
      target,
      `import * as css from '@plumeria/core';
export const styles = css.create({ box: { color: '${color}' } });`,
    );
  };

  it('skips build and dist at the root and scans them deeper', () => {
    write('build/root.ts', 'red');
    write('dist/root.ts', 'blue');
    write('components/build/nested.ts', 'green');
    write('components/dist/nested.ts', 'yellow');
    write('node_modules/pkg/index.ts', 'purple');
    write('components/node_modules/pkg/index.ts', 'orange');

    const { createObjectTable } = scanAll(dir, 'sx') as {
      createObjectTable: Record<string, unknown>;
    };
    const scanned = JSON.stringify(createObjectTable);

    expect(scanned).not.toContain('red');
    expect(scanned).not.toContain('blue');
    expect(scanned).toContain('green');
    expect(scanned).toContain('yellow');
    expect(scanned).not.toContain('purple');
    expect(scanned).not.toContain('orange');
  });
});
