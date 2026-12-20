'use client';

import { useState, useSyncExternalStore } from 'react';
import type { JSX } from 'react';
import * as css from '@plumeria/core';
import { workOf } from 'lib/showcase';

const query = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void) => {
  const media = matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

const styles = css.create({
  toggle: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    display: 'grid',
    placeItems: 'center',
    width: 40,
    height: 40,
    padding: 0,
    color: '#e0dfe1',
    cursor: 'pointer',
    background: 'rgba(0, 0, 0, 0.35)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '50%',
    ':hover': {
      background: 'rgba(0, 0, 0, 0.55)',
    },
  },
});

export function ShowcaseStage({ slug }: { slug: string }): JSX.Element | null {
  const Work = workOf(slug);
  const reduced = useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => true,
  );
  const [choice, setChoice] = useState<boolean | null>(null);
  if (!Work) return null;
  const still = choice ?? reduced;

  return (
    <>
      <Work still={still} />
      <button type="button" aria-label={still ? 'Play' : 'Pause'} sx={styles.toggle} onClick={() => setChoice(!still)}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          {still ? <path d="M3 1.5v11l9.5-5.5z" /> : <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" />}
        </svg>
      </button>
    </>
  );
}
