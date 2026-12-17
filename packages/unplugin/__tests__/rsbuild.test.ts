jest.mock('../src/rspack', () => ({
  __esModule: true,
  default: jest.fn(() => ({ apply: jest.fn() })),
}));

import rsbuild from '../src/rsbuild';
import rspack from '../src/rspack';

it('registers a separate Rspack plugin for each Rsbuild environment', async () => {
  const options = { styleProp: 'styles' };
  const plugin = rsbuild(options);
  const modifyRspackConfig = jest.fn();
  await plugin.setup!({ modifyRspackConfig } as any);

  const [configure] = modifyRspackConfig.mock.calls[0];
  const existing = { apply: jest.fn() };
  const client = { plugins: [existing] };
  const server = { plugins: [] };
  configure(client);
  configure(server);

  expect(rspack).toHaveBeenCalledTimes(2);
  expect(rspack).toHaveBeenCalledWith(options);
  expect(client.plugins).toHaveLength(2);
  expect(client.plugins[0]).toBe(existing);
  expect(server.plugins).toHaveLength(1);
  expect(client.plugins[1]).not.toBe(server.plugins[0]);
});

it('keeps Plumeria stylesheets out of split chunks', async () => {
  const plugin = rsbuild();
  const modifyRspackConfig = jest.fn();
  await plugin.setup!({ modifyRspackConfig } as any);
  const [configure] = modifyRspackConfig.mock.calls[0];

  const byFunction = jest.fn(() => true);
  const config = {
    plugins: [],
    optimization: {
      splitChunks: {
        cacheGroups: {
          vendors: { test: /[\\/]node_modules[\\/]/ },
          custom: { test: byFunction },
          named: { test: 'react' },
          all: {},
          off: false,
        },
      },
    },
  };
  configure(config);

  const { vendors, custom, named, all, defaultVendors } = config.optimization
    .splitChunks.cacheGroups as any;
  const sheet = {
    nameForCondition: () =>
      '/app/node_modules/.virtual/%2Fapp%2Fsrc%2FApp.zero.css%3Ft%3D1',
  };
  const library = { resource: '/app/node_modules/react/index.js' };
  const source = { nameForCondition: () => null };

  expect(vendors.test(sheet)).toBe(false);
  expect(vendors.test(library)).toBe(true);
  expect(vendors.test(source)).toBe(false);
  expect(custom.test).toBe(byFunction);
  expect(named.test).toBe('react');
  expect(all.test).toBeUndefined();
  expect(defaultVendors).toMatchObject({
    idHint: 'vendors',
    reuseExistingChunk: true,
    priority: -10,
  });
  expect(defaultVendors.test(sheet)).toBe(false);
  expect(defaultVendors.test(library)).toBe(true);
});

it('keeps a disabled default vendor group and fills in missing groups', async () => {
  const plugin = rsbuild();
  const modifyRspackConfig = jest.fn();
  await plugin.setup!({ modifyRspackConfig } as any);
  const [configure] = modifyRspackConfig.mock.calls[0];

  const disabled = {
    plugins: [],
    optimization: { splitChunks: { cacheGroups: { defaultVendors: false } } },
  };
  configure(disabled);
  expect(disabled.optimization.splitChunks.cacheGroups.defaultVendors).toBe(
    false,
  );

  const bare = { plugins: [], optimization: { splitChunks: {} as any } };
  configure(bare);
  expect(
    bare.optimization.splitChunks.cacheGroups.defaultVendors.test({
      resource: '/app/node_modules/.virtual/App.zero.css',
    }),
  ).toBe(false);
});

it('leaves a config without split chunks alone', async () => {
  const plugin = rsbuild();
  const modifyRspackConfig = jest.fn();
  await plugin.setup!({ modifyRspackConfig } as any);
  const [configure] = modifyRspackConfig.mock.calls[0];
  const config = { plugins: [], optimization: { splitChunks: false } };
  configure(config);
  expect(config.plugins).toHaveLength(1);
  expect(config.optimization.splitChunks).toBe(false);
});
