import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Tessellation — regular hexagons, one of only three regular polygons that tile
// the plane without gaps. 12 columns × 7 rows:
//   centre(col, row) = (0.75·col, 0.866·row + 0.433·(col mod 2)) · w
//   hue(col, row) = 190 + 14·col + 18·row,  delay = −0.35s · (col + row)

const hue = css.varType({ syntax: '<number>', initialValue: '0' });

const breathe = css.keyframes({
  '0%': {
    background: `oklch(.8 .12 var(${hue}))`,
    scale: 0.94,
  },
  '50%': {
    background: `oklch(.5 .22 calc(var(${hue}) + 70))`,
    scale: 0.8,
  },
  '100%': {
    background: `oklch(.8 .12 var(${hue}))`,
    scale: 0.94,
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: '#0f1020',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

const Comb = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: 'calc(var(--w) * 9.25)',
  height: 'calc(var(--w) * 6.5)',
  translate: '-50% -50%',
  '--w': '8cqi',
});

const Hex = styled.i({
  position: 'absolute',
  top: (p: { y: number }) => `calc(var(--w) * ${p.y})`,
  left: (p: { x: number }) => `calc(var(--w) * ${p.x})`,
  width: 'var(--w)',
  height: 'calc(var(--w) * .866)',
  background: `oklch(.8 .12 var(${hue}))`,
  clipPath: 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)',
  animationName: breathe,
  animationDuration: '6s',
  animationTimingFunction: 'ease-in-out',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
  [hue]: (p: { h: number }) => String(p.h),
});

const hexes = Array.from({ length: 84 }, (_, i) => {
  const col = Math.floor(i / 7);
  const row = i % 7;
  return {
    i,
    x: col * 0.75,
    y: +(row * 0.866 + (col % 2) * 0.433).toFixed(3),
    h: 190 + col * 14 + row * 18,
    delay: `${(-(col + row) * 0.35).toFixed(2)}s`,
  };
});

export default function Tessellation({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Tessellation — a honeycomb with a travelling hue wave">
      <Frame state={still ? 'paused' : 'running'}>
        <Comb>
          {hexes.map((c) => (
            <Hex key={c.i} x={c.x} y={c.y} h={c.h} delay={c.delay} />
          ))}
        </Comb>
      </Frame>
    </Stage>
  );
}
