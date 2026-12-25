'use client';

import * as css from '@plumeria/core';
import { lazy, Suspense, useState } from 'react';
import { homeTheme } from 'lib/theme';

const Inspector = lazy(() => import('@plumeria/inspector/production').then((m) => ({ default: m.Inspector })));

const styles = css.create({
  toggle: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 42,
    height: 42,
    color: homeTheme.muted,
    cursor: 'pointer',
    borderColor: homeTheme.buttonBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 8,
    transitionDuration: '0.2s',
    transitionProperty: 'color, background-color, border-color, scale',
    ':hover': {
      color: homeTheme.inspect,
      borderColor: homeTheme.inspect,
      scale: '1.05',
    },
    '@media (hover: none)': {
      display: 'none',
    },
  },
  active: {
    color: homeTheme.inspect,
    background: homeTheme.inspectSoft,
    borderColor: homeTheme.inspect,
  },
});

export const HomeInspector = () => {
  const [active, setActive] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Inspect styles"
        aria-pressed={active}
        data-plumeria-inspector-ignore
        sx={[styles.toggle, active && styles.active]}
        onClick={() => setActive((prev) => !prev)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z" />
          <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" />
        </svg>
      </button>
      {active && (
        <Suspense>
          <Inspector initial within="[data-inspect]" />
        </Suspense>
      )}
    </>
  );
};
