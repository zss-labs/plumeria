import { Link } from 'waku';
import type { JSX } from 'react';
import * as css from '@plumeria/core';
import { showcase, workOf } from 'lib/showcase';
import { homeTheme } from 'lib/theme';

const styles = css.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    alignContent: 'start',
    minHeight: 'calc(100dvh - 56px)',
    background: homeTheme.background,
  },
  tile: {
    position: 'relative',
    display: 'block',
    aspectRatio: '4 / 3',
    overflow: 'hidden',
    transition: 'filter 0.2s',
    ':hover': {
      filter: 'brightness(1.15)',
    },
  },
  image: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  live: {
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
});

export default function Page(): JSX.Element {
  return (
    <main sx={styles.grid}>
      <title>Showcase | Plumeria</title>
      {showcase.map((item) => {
        if (item.kind === 'link') {
          return (
            <a key={item.url} href={item.url} target="_blank" rel="noopener" aria-label={item.title} sx={styles.tile}>
              <img src={item.image} alt="" loading="lazy" sx={styles.image} />
            </a>
          );
        }
        const Work = workOf(item.slug);
        return (
          <Link key={item.slug} to={`/showcase/${item.slug}`} aria-label={item.title} sx={styles.tile}>
            <div sx={styles.live} aria-hidden="true">
              {Work && <Work still />}
            </div>
          </Link>
        );
      })}
    </main>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
