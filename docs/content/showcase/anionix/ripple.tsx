import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Ripple — 121 dots on an 11 × 11 grid. Each dot's delay is its distance from
// the centre, so one keyframe becomes a circular wave:
//   d(i) = √((i mod 11 − 5)² + (⌊i / 11⌋ − 5)²),   delay = −0.5s · d

const pulse = css.keyframes({
  '0%': {
    background: '#a3e635',
    scale: 0.28,
    opacity: 0.35,
  },
  '50%': {
    background: '#ff6b6b',
    scale: 1.5,
    opacity: 1,
  },
  '100%': {
    background: '#a3e635',
    scale: 0.28,
    opacity: 0.35,
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: '#0a101c',
  containerType: 'size',
});

const Frame = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

const Field = styled.div({
  display: 'grid',
  gridTemplateColumns: 'repeat(11, 1fr)',
  alignItems: 'center',
  justifyItems: 'center',
  width: '56cqi',
  aspectRatio: '1',
  maskImage: 'radial-gradient(circle, #000 52%, transparent 74%)',
});

const Dot = styled.i({
  width: '34%',
  aspectRatio: '1',
  background: '#c6ff4d',
  borderRadius: '50%',
  animationName: pulse,
  animationDuration: '3.4s',
  animationTimingFunction: 'ease-in-out',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
});

const dots = Array.from({ length: 121 }, (_, i) => ({
  i,
  delay: `${(-Math.hypot((i % 11) - 5, Math.floor(i / 11) - 5) * 0.5).toFixed(3)}s`,
}));

export default function Ripple({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Ripple — a circular wave through 121 dots">
      <Frame state={still ? 'paused' : 'running'}>
        <Field>
          {dots.map((d) => (
            <Dot key={d.i} delay={d.delay} />
          ))}
        </Field>
      </Frame>
    </Stage>
  );
}
