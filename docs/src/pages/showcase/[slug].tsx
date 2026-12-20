import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHighlighter, createJavaScriptRegexEngine } from 'shiki';
import { unstable_notFound as notFound } from 'waku/router/server';
import type { JSX } from 'react';
import * as css from '@plumeria/core';
import { CopyCode } from 'component/CopyButton';
import { Seo } from 'component/Seo';
import { ShowcaseStage } from 'component/ShowcaseStage';
import { breakpoints } from 'lib/mediaQuery';
import { cssWorks, pathOf } from 'lib/showcase';

const styles = css.create({
  page: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    minHeight: 'calc(100dvh - 56px)',
    background: '#27212e',
    [breakpoints.lg]: {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },
  stage: {
    position: 'sticky',
    top: 56,
    height: 'calc(100dvh - 56px)',
    [breakpoints.lg]: {
      position: 'relative',
      height: '70dvh',
    },
  },
  side: {
    padding: '24px 28px',
    margin: 0,
    color: '#e0dfe1',
  },
  head: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    margin: 0,
    fontSize: 15,
    fontWeight: 600,
  },
  author: {
    fontSize: 13,
    color: '#a09ea4',
    ':hover': {
      color: '#e0dfe1',
    },
  },
  code: {
    margin: '20px 0 0',
    overflowX: 'auto',
    fontSize: 12.5,
    lineHeight: 1.75,
    tabSize: 2,
  },
  line: {
    display: 'block',
    minHeight: '1lh',
  },
});

const highlighter = createHighlighter({
  themes: ['laserwave'],
  langs: ['tsx'],
  engine: createJavaScriptRegexEngine(),
});

export default async function Page({ slug }: { slug: string }): Promise<JSX.Element> {
  const item = cssWorks.find((work) => work.slug === slug);
  const path = pathOf(slug);
  if (!item || !path) notFound();

  const source = readFileSync(join(process.cwd(), 'content', 'showcase', path), 'utf8');
  const { tokens } = (await highlighter).codeToTokens(source, { lang: 'tsx', theme: 'laserwave' });

  return (
    <main sx={styles.page}>
      <Seo title={`${item.title} | Plumeria Showcase`} path={`/showcase/${slug}`} />
      <div sx={styles.stage}>
        <ShowcaseStage slug={slug} />
      </div>
      <figure sx={styles.side}>
        <div sx={styles.head}>
          <div>
            <h1 sx={styles.title}>{item.title}</h1>
            {item.author && (
              <a href={item.author.url} target="_blank" rel="noopener" sx={styles.author}>
                {item.author.name}
              </a>
            )}
          </div>
          <CopyCode />
        </div>
        <pre sx={styles.code}>
          <code>
            {tokens.map((line, i) => (
              <span key={i} sx={styles.line}>
                {line.map((token, j) => (
                  <span key={j} style={{ color: token.color }}>
                    {token.content}
                  </span>
                ))}
              </span>
            ))}
          </code>
        </pre>
      </figure>
    </main>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
    staticPaths: cssWorks.map((work) => work.slug),
  } as const;
};
