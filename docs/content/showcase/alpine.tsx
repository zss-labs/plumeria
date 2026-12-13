'use client';

import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';
import { useId, type PointerEvent } from 'react';

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(ellipse at 50% 30%, #44516b, #101522 80%)',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(68cqw, 55cqh)',
  aspectRatio: '5 / 7',
  overflow: 'hidden',
  touchAction: 'pan-y',
  userSelect: 'none',
  background: 'linear-gradient(#142f69, #758dda 30%, #ffa887 53%, #ffe1aa 70%)',
  borderRadius: '4% / 3%',
  boxShadow: '0 4cqmin 7cqmin #03081899, 0 0 0 0.2cqmin #d3ecff99',
  isolation: 'isolate',
  '::before': {
    position: 'absolute',
    inset: 0,
    zIndex: -1,
    content: '""',
    background: 'linear-gradient(#24164a, #bf608f 32%, #ff824c 51%, #ffda80 65%)',
    transition: 'opacity 750ms ease-out',
    opacity: 'var(--dusk, 0)',
  },
});

function updateSunset(event: PointerEvent<HTMLDivElement>) {
  const { style } = event.currentTarget;
  const rect = event.currentTarget.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  style.setProperty('--dusk', String(0.12 + 0.36 * y + 0.14 * x));
}

function release(event: PointerEvent<HTMLDivElement>) {
  if (event.type === 'pointerup' && event.pointerType === 'mouse') return;
  event.currentTarget.style.removeProperty('--dusk');
}

export default function Alpine({ still = false }: { still?: boolean }) {
  const sun = useId();
  return (
    <Stage>
      <Frame
        role="img"
        aria-label="Alpine — move across the print to change the sunset"
        onPointerMove={still ? undefined : updateSunset}
        onPointerDown={still ? undefined : updateSunset}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
      >
        <svg viewBox="0 0 400 560" width="100%" height="100%">
          <defs>
            <linearGradient id={sun} x2="0" y2="1">
              <stop stopColor="#fffbd8" />
              <stop offset="1" stopColor="#ffbe82" />
            </linearGradient>
          </defs>
          <circle cx="253" cy="243" r="97" fill={`url(#${sun})`} />
          <circle cx="253" cy="243" r="108" fill="none" stroke="#fff4ca" />
          <path fill="#fff8dd" d="M78 141Q79 160 96 161Q79 162 78 181Q77 162 60 161Q77 160 78 141" />
          <path fill="#a585ab" d="M-40 240 58 289 95 272 210 338 329 256 348 265 440 199V580H-40Z" />
          <path fill="#fff1db" d="M-40 411 86 301 114 295 178 194 212 237 230 242 316 343 440 394V580H-40Z" />
          <path
            fill="#485aa0"
            d="M178 194 212 237 230 242 316 343 440 394V580H-40V435L116 339 162 266 155 310 193 252Z"
          />
          <path fill="#9ab5ea" d="M178 194 193 252 155 310 168 274 101 347 142 274 117 291Z" />
          <path fill="#263777" d="M178 194 212 237 230 242 275 296 223 265 248 314 209 282Z" />
          <path fill="#24336b" d="M-40 279 58 335 89 330 162 373 230 390 440 270V600H-40Z" />
          <path fill="#0b183a" d="M-40 342 0 358 136 411 236 381 283 353 317 350 400 303 440 280V600H-40Z" />
          <g fill="#fff5de" fontFamily="Arial, sans-serif">
            <text x="200" y="101" textAnchor="middle" fontSize="90" fontWeight="900" letterSpacing="-5">
              ALPINE
            </text>
            <path d="M35 482H365V483H35Z" />
            <text x="35" y="518" fontSize="14" letterSpacing="3">
              MONT BLANC
            </text>
            <text x="365" y="518" fontSize="14" textAnchor="end" letterSpacing="2">
              45°50′ N
            </text>
            <rect x="12" y="12" width="376" height="536" rx="9" fill="none" stroke="#fff5de" opacity=".65" />
          </g>
        </svg>
      </Frame>
    </Stage>
  );
}
