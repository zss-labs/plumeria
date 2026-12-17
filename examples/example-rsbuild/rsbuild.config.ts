import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import plumeria from '@plumeria/unplugin';

export default defineConfig({
  plugins: [pluginReact(), plumeria.rsbuild()],
  html: { title: 'Plumeria + Rsbuild' },
  server: { port: 3000 },
});
