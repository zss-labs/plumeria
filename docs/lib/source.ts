import { loader } from 'fumadocs-core/source';
import type { Node, Root } from 'fumadocs-core/page-tree';
import { pageSchema } from 'fumadocs-core/source/schema';
import { defineCollections, defineDocs } from 'fumadocs-mdx/macro';
import { i18n } from 'lib/i18n';
import { z } from 'zod';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema.extend({
      stability: z.enum(['Frozen', 'Stable', 'Candidate']).optional(),
    }),
  },
});

const blogDocs = defineCollections({
  type: 'doc',
  dir: 'content/blog',
  schema: pageSchema.extend({
    date: z.string(),
  }),
});

const docsSource = docs.toFumadocsSource();
const isTranslation = (path: string) => i18n.languages.some((lang) => path.startsWith(`${lang}/`));
const enFiles = docsSource.files.filter((file) => !isTranslation(file.path));

export const source = loader({
  baseUrl: '/docs',
  source: { files: enFiles },
});

export const localizedSource = loader({
  baseUrl: '/docs',
  i18n,
  source: docsSource,
});

// ai.md is written for AI assistants, so keep it out of the site search index.
export const searchSource = loader({
  baseUrl: '/docs',
  source: { files: enFiles.filter((file) => file.path !== 'ai.md') },
});

export const blog = loader({
  baseUrl: '/blog',
  source: blogDocs.toFumadocsSource(),
  pageTree: {
    idPrefix: 'blog',
    transformers: [
      {
        root(tree: Root) {
          tree.children.sort(compareBlogNodes);
          return tree;
        },
      },
    ],
  },
});

const specialBlogSlugs = ['how-to-plumeria'];

const blogDates = new Map(
  blogDocs.entries.map((doc) => [doc.info.path.replace(/\.mdx?$/, ''), doc.date.replaceAll('/', '-')] as const),
);

function getBlogSlug(node: Node): string {
  if (node.type !== 'page') return '';
  return node.url.split('/').filter(Boolean).at(-1) ?? '';
}

function getBlogVersion(slug: string): number[] | undefined {
  const match = /^plumeria-(\d+)(?:[-.](\d+))?(?:[-.](\d+))?$/.exec(slug);
  if (!match) return undefined;

  return [match[1], match[2], match[3]].map((part) => Number(part ?? 0));
}

function compareBlogNodes(a: Node, b: Node): number {
  const aSlug = getBlogSlug(a);
  const bSlug = getBlogSlug(b);
  const aSpecialIndex = specialBlogSlugs.indexOf(aSlug);
  const bSpecialIndex = specialBlogSlugs.indexOf(bSlug);

  if (aSpecialIndex !== -1 || bSpecialIndex !== -1) {
    if (aSpecialIndex === -1) return 1;
    if (bSpecialIndex === -1) return -1;
    return aSpecialIndex - bSpecialIndex;
  }

  const aVersion = getBlogVersion(aSlug);
  const bVersion = getBlogVersion(bSlug);

  if (!aVersion && !bVersion) {
    return (blogDates.get(bSlug) ?? '').localeCompare(blogDates.get(aSlug) ?? '');
  }
  if (!aVersion) return 1;
  if (!bVersion) return -1;

  for (let index = 0; index < aVersion.length; index += 1) {
    if (aVersion[index] !== bVersion[index]) return bVersion[index] - aVersion[index];
  }

  return aSlug.localeCompare(bSlug);
}
