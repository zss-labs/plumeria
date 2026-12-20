import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Tunnel — twelve rounded frames on a line into the screen. One number z runs
// 0 → 1 and every frame n is placed at depth (n − z), so when z reaches 1 the
// picture is identical to z = 0 shifted by one frame: a seamless loop.
//   translateZ = −150 · (n − z),  rotate = 8° · (n − z),  hue = 212 + 14 · (n − z)
//   opacity    = min(n − z, 1) · (1 − (n − z) / 11)

const z = css.varType({ syntax: '<number>', initialValue: '0', inherits: true });

const travel = css.keyframes({
  to: {
    [z]: '1',
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(circle at 50% 50%, #12306e 0, #070b16 55%)',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  perspective: '80cqi',
  animationName: travel,
  animationDuration: '1.9s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  containerType: 'inline-size',
});

const Ring = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  boxSizing: 'border-box',
  width: '42cqi',
  aspectRatio: '1',
  border: '.3cqi solid oklch(.84 .14 calc(212 + var(--d) * 14))',
  borderRadius: '14%',
  transform: 'translateZ(calc(var(--d) * -23cqi)) rotate(calc(var(--d) * 8deg))',
  translate: '-50% -50%',
  '--n': (p: { n: number }) => String(p.n),
  '--d': `calc(var(--n) - var(${z}))`,
  opacity: 'calc(min(var(--d), 1) * (1 - var(--d) / 11))',
});

const frames = Array.from({ length: 12 }, (_, n) => n);

export default function Tunnel({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Tunnel — twelve frames flowing endlessly into the screen">
      <Frame state={still ? 'paused' : 'running'}>
        {frames.map((n) => (
          <Ring key={n} n={n} />
        ))}
      </Frame>
    </Stage>
  );
}
