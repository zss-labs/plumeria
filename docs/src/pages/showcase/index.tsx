import { Link } from 'waku';
import type { JSX } from 'react';
import * as css from '@plumeria/core';
import { showcase, workOf } from 'lib/showcase';
import { homeTheme } from 'lib/theme';
import { Seo } from 'component/Seo';

const styles = css.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    alignContent: 'start',
    minHeight: 'calc(100dvh - 56px)',
    background: homeTheme.background,
  },
  tile: {
    ...css.marker('tile', ':hover'),
    position: 'relative',
    display: 'block',
    aspectRatio: '4 / 3',
    overflow: 'hidden',
    transition: 'filter 0.2s',
    ':hover': {
      filter: 'brightness(1.15)',
    },
  },
  lightTile: {
    ':hover': {
      filter: 'brightness(0.9)',
    },
  },
  join: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: '4 / 3',
    fontSize: 32,
    fontWeight: 200,
    color: homeTheme.muted,
    textDecoration: 'none',
    transition: 'color 0.2s, background-color 0.2s',
    ':hover': {
      color: homeTheme.foreground,
      backgroundColor: homeTheme.accent,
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
  author: {
    position: 'absolute',
    right: 8,
    bottom: 6,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)',
    pointerEvents: 'none',
    transition: 'opacity 0.2s',
    willChange: 'opacity',
    opacity: 0,
    [css.extended('tile', ':hover')]: {
      opacity: 1,
    },
  },
});

export default function Page(): JSX.Element {
  return (
    <main sx={styles.grid}>
      <Seo title="Showcase | Plumeria" path="/showcase" />
      {showcase.map((item) => {
        if (item.kind === 'link') {
          return (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener"
              aria-label={item.title}
              sx={[styles.tile, item.light && styles.lightTile]}
            >
              <img src={item.image} alt="" loading="lazy" sx={styles.image} />
              {item.author && <span sx={styles.author}>{item.author.name}</span>}
            </a>
          );
        }
        const Work = workOf(item.slug);
        return (
          <Link
            key={item.slug}
            to={`/showcase/${item.slug}`}
            aria-label={item.title}
            sx={[styles.tile, item.light && styles.lightTile]}
          >
            <div sx={styles.live} aria-hidden="true">
              {Work && <Work still />}
            </div>
            {item.author && <span sx={styles.author}>{item.author.name}</span>}
          </Link>
        );
      })}
      <a
        href="https://github.com/zss-labs/plumeria/discussions/763"
        target="_blank"
        rel="noopener"
        aria-label="Share your work"
        sx={styles.join}
      >
        +
      </a>
    </main>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
