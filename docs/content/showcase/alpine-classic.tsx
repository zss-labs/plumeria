'use client';

import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';
import { useId } from 'react';

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(ellipse at 50% 35%, #c7dfdf, #74979e 75%)',
  containerType: 'size',
});

const warmth = css.varType({ syntax: '<number>', initialValue: '1', inherits: true });
const styles = css.create({
  sunrise: {
    opacity: `var(${warmth})`,
  },
});

const Card = styled.div({
  position: 'relative',
  width: 'min(64cqw, 54cqh)',
  aspectRatio: '5 / 7',
  overflow: 'hidden',
  borderRadius: '5%',
  boxShadow: '0 5cqmin 7cqmin #03071299, 0 0 0 0.2cqmin #e3ffffaa',
  transition: `${warmth} 1.2s ease-in-out`,
  ':hover': {
    [warmth]: '0',
  },
});

export default function AlpineClassic() {
  const sky = useId();
  const daylight = useId();
  return (
    <Stage>
      <Card>
        <svg viewBox="0 0 400 560" width="100%" height="100%" role="img" aria-label="Alpine — sunrise over Mont Blanc">
          <defs>
            <linearGradient id={daylight} x2="0" y2="1">
              <stop stopColor="#70bde5" />
              <stop offset=".55" stopColor="#e5f8ff" />
            </linearGradient>
            <linearGradient id={sky} x2="0" y2="1">
              <stop stopColor="#8fcbe2" />
              <stop offset=".32" stopColor="#ffebd5" />
              <stop offset=".55" stopColor="#ffc19c" />
              <stop offset="1" stopColor="#fff1bd" />
            </linearGradient>
          </defs>
          <rect width="400" height="560" fill={`url(#${daylight})`} />
          <circle cx="252" cy="271" r="77" fill="#fffef5" />
          <g sx={styles.sunrise}>
            <rect width="400" height="560" fill={`url(#${sky})`} />
            <circle cx="252" cy="271" r="77" fill="#ff9579" />
          </g>
          <g fill="none" stroke="#fff6da" opacity=".65">
            <circle cx="252" cy="271" r="88" />
            <circle cx="252" cy="271" r="92" />
          </g>
          <path fill="#c1b2ad" d="M-40 223 0 250 58 289 95 272 210 338 329 256 348 265 400 223 440 188V600H-40Z" />
          <path
            fill="#fffbf0"
            d="M-40 417 0 380 86 301 114 295 178 194 212 237 230 242 316 343 400 376 440 392V600H-40Z"
          />
          <path
            fill="#77a8b2"
            d="M178 194 212 237 230 242 316 343 400 376 440 392V600H-40V435L0 403L116 339 162 266 155 310 193 252Z"
          />
          <path fill="#b4d9d8" d="M178 194 193 252 155 310 168 274 101 347 142 274 117 291Z" />
          <path fill="#488296" d="M178 194 212 237 230 242 275 296 223 265 248 314 209 282Z" />
          <path fill="#346775" d="M-40 283 0 304 58 335 89 330 162 373 230 390 400 292 440 269V600H-40Z" />
          <path fill="#143f48" d="M-40 342 0 358 136 411 236 381 283 353 317 350 400 303 440 280V600H-40Z" />
          <g fill="#fff5de" fontFamily="Arial, sans-serif">
            <text fill="#143f48" x="27" y="98" fontSize="91" fontWeight="900" letterSpacing="-6">
              ALPINE
            </text>
            <text x="35" y="520" fontSize="14" letterSpacing="3">
              MONT BLANC
            </text>
            <text x="365" y="520" fontSize="14" textAnchor="end" letterSpacing="2">
              45°50′ N
            </text>
            <path d="M35 486H365V487H35Z M200 423Q201 448 225 449Q201 450 200 475Q199 450 175 449Q199 448 200 423" />
          </g>
          <rect x="13" y="13" width="374" height="534" rx="11" fill="none" stroke="#fff5de" opacity=".65" />
        </svg>
      </Card>
    </Stage>
  );
}
