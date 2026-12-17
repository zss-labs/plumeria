import type { RsbuildPlugin, RspackPluginInstance } from 'unplugin';
import type { PluginOptions } from './core';
import rspack from './rspack';

type ChunkModule = { nameForCondition?(): string | null; resource?: string };
type CacheGroupTest =
  | RegExp
  | ((module: ChunkModule, context: unknown) => boolean);
type CacheGroup = { test?: CacheGroupTest | string; [key: string]: unknown };
type Config = {
  plugins: { push(plugin: RspackPluginInstance): unknown };
  optimization?: {
    splitChunks?: false | { cacheGroups?: Record<string, CacheGroup | false> };
  };
};
type Api = { modifyRspackConfig(handler: (config: Config) => void): void };

const isSheetModule = (module: ChunkModule): boolean =>
  (module.nameForCondition?.() ?? module.resource ?? '').includes('.zero.css');

const isVendorTest = (test: CacheGroup['test']): test is RegExp =>
  test instanceof RegExp && test.source.includes('node_modules');

const skipSheets = (test: RegExp): CacheGroupTest => {
  return (module) =>
    !isSheetModule(module) &&
    test.test(module.nameForCondition?.() ?? module.resource ?? '');
};

export default function rsbuild(options?: PluginOptions): RsbuildPlugin {
  return {
    name: '@plumeria/unplugin',
    enforce: 'pre',
    setup(api) {
      (api as Api).modifyRspackConfig((config) => {
        config.plugins.push(rspack(options));
        const splitChunks = config.optimization?.splitChunks;
        if (!splitChunks) return;
        const cacheGroups = (splitChunks.cacheGroups ??= {});
        if (cacheGroups.defaultVendors === undefined) {
          cacheGroups.defaultVendors = {
            idHint: 'vendors',
            reuseExistingChunk: true,
            test: /[\\/]node_modules[\\/]/i,
            priority: -10,
          };
        }
        for (const group of Object.values(cacheGroups)) {
          if (group && isVendorTest(group.test)) {
            group.test = skipSheets(group.test);
          }
        }
      });
    },
  };
}
