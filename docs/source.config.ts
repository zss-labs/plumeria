import { defineConfig } from 'fumadocs-mdx/config';
import { createShikiHighlighter } from 'fumadocs-core/highlight/shiki';
import { rehypeCodeFromHighlighter } from 'fumadocs-core/mdx-plugins/rehype-code.core';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { createHighlighter } from 'shiki';

const noTranslate = (n: any) =>
  /^(pre|code)$/.test(n.tagName) ? (n.properties.translate = 'no') : n.children?.forEach(noTranslate);

const highlighter = createShikiHighlighter(() => createHighlighter({ themes: [], langs: [] }), {
  themes: {
    light: 'laserwave',
    dark: 'laserwave',
  },
  defaultColor: false,
});

const highlightCode = () =>
  rehypeCodeFromHighlighter(
    ({ transformers }) =>
      highlighter.override({
        transformers: [
          ...transformers,
          {
            pre(node) {
              node.properties['data-language'] = this.options.lang;
            },
          },
        ],
      }),
    { inline: 'tailing-curly-colon' },
  );

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkMath],
    rehypePlugins: (v) => [rehypeKatex, highlightCode, ...v, () => noTranslate],
    rehypeCodeOptions: false,
  },
});
