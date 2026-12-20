import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Truchet — one tile with two quarter-circle arcs, laid down 160 times.
//   r(i) ∈ {0, 1} from a seeded linear congruential generator (seed 7):
//     sₙ₊₁ = (1664525·sₙ + 1013904223) mod 2³²
//   tile (x, y) turns a quarter at a time, delayed by −0.3s · (x + y)

const quarter = css.varType({ syntax: '<number>', initialValue: '0' });

const flip = css.keyframes({
  '0%': {
    rotate: `calc(var(${quarter}) * 90deg)`,
  },
  '40%': {
    rotate: `calc(var(${quarter}) * 90deg)`,
  },
  '50%': {
    rotate: `calc(var(${quarter}) * 90deg + 90deg)`,
  },
  '90%': {
    rotate: `calc(var(${quarter}) * 90deg + 90deg)`,
  },
  '100%': {
    rotate: `calc(var(${quarter}) * 90deg + 180deg)`,
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: '#12202a',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

const Grid = styled.div({
  position: 'absolute',
  top: '1.25cqi',
  left: '2cqi',
  display: 'grid',
  gridTemplateColumns: 'repeat(16, 1fr)',
  width: '96cqi',
});

const Tile = styled.i({
  aspectRatio: '1',
  background: (p: { c: string }) =>
    `radial-gradient(circle at 0 0, transparent 0 2.6cqi, ${p.c} 2.6cqi 3.4cqi, transparent 3.4cqi), radial-gradient(circle at 100% 100%, transparent 0 2.6cqi, ${p.c} 2.6cqi 3.4cqi, transparent 3.4cqi)`,
  rotate: `calc(var(${quarter}) * 90deg)`,
  animationName: flip,
  animationDuration: '8s',
  animationTimingFunction: 'cubic-bezier(.6, 0, .2, 1)',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
  [quarter]: (p: { r: number }) => String(p.r),
});

let seed = 7;
const random = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

const tiles = Array.from({ length: 160 }, (_, i) => {
  const x = i % 16;
  const y = Math.floor(i / 16);
  return {
    i,
    r: random() < 0.5 ? 0 : 1,
    c: (x + y) % 2 ? '#f4d8a8' : '#ff6b57',
    delay: `${((x + y) * -0.3).toFixed(1)}s`,
  };
});

export default function Truchet({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Truchet — quarter-circle tiles that keep turning">
      <Frame state={still ? 'paused' : 'running'}>
        <Grid>
          {tiles.map((t) => (
            <Tile key={t.i} r={t.r} c={t.c} delay={t.delay} />
          ))}
        </Grid>
      </Frame>
    </Stage>
  );
}
