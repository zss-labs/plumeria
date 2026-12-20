import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Moiré — two sets of rings and a fan of rays, offset and subtracted.
// The shapes you see are not drawn anywhere; they are interference.
//   ring centre c(θ) = (50% + 9cqi·cosθ, 50% + 9cqi·sinθ),  θ = 0 → 360°
//   rays turn by −θ

const theta = css.varType({ syntax: '<angle>', initialValue: '0deg', inherits: true });

const turn = css.keyframes({
  to: {
    [theta]: '360deg',
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: '#fff',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  isolation: 'isolate',
  animationName: turn,
  animationDuration: '14s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  containerType: 'inline-size',
});

const Rings = styled.div({
  position: 'absolute',
  inset: '-30% -10%',
  background: 'repeating-radial-gradient(circle at 50% 50%, #000 0 .5cqi, #fff .5cqi 1cqi)',
});

const Orbiting = styled.div({
  position: 'absolute',
  inset: '-30% -10%',
  background: `repeating-radial-gradient(circle at calc(50% + cos(var(${theta})) * 9cqi) calc(50% + sin(var(${theta})) * 9cqi), #fff 0 .5cqi, #000 .5cqi 1cqi)`,
  mixBlendMode: 'difference',
});

const Rays = styled.div({
  position: 'absolute',
  inset: '-30% -10%',
  background: `repeating-conic-gradient(from calc(var(${theta}) * -1) at 50% 50%, #fff 0 1.5deg, #000 1.5deg 3deg)`,
  mixBlendMode: 'difference',
  opacity: 0.9,
});

const Tint = styled.div({
  position: 'absolute',
  inset: '-30% -10%',
  background: 'linear-gradient(115deg, #ff4b2b, #ff9f43 50%, #ffe66d)',
  mixBlendMode: 'multiply',
});

export default function Moire({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Moiré — interference of rings and rays">
      <Frame state={still ? 'paused' : 'running'}>
        <Rings />
        <Orbiting />
        <Rays />
        <Tint />
      </Frame>
    </Stage>
  );
}
