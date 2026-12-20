import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Lissajous — 120 points follow two sine waves in a three-to-two ratio.
//   x(k) = sin(3·t(k) + φ) · 32cqi,   y(k) = sin(2·t(k)) · 21cqi,   t(k) = 3° · k
//   φ turns once every 24s, so the knot slowly unties and ties itself again.
//   hue(k) = 190 + 1.6k  (oklch)

const phase = css.varType({ syntax: '<angle>', initialValue: '0deg', inherits: true });

const turn = css.keyframes({
  to: {
    [phase]: '360deg',
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: '#06070c',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  animationName: turn,
  animationDuration: '24s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  containerType: 'inline-size',
});

const Point = styled.i({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: '1.2cqi',
  aspectRatio: '1',
  background: (p: { k: number }) => `oklch(.86 .15 ${(190 + p.k * 1.6).toFixed(1)})`,
  borderRadius: '50%',
  translate: `calc(-50% + sin(calc(var(--k) * 9deg + var(${phase}))) * 32cqi) calc(-50% + sin(calc(var(--k) * 6deg)) * 21cqi)`,
  '--k': (p: { k: number }) => String(p.k),
});

const Formula = styled.div({
  position: 'absolute',
  bottom: '3cqi',
  left: '3cqi',
  font: "500 1.3cqi/1.5 'JetBrains Mono', ui-monospace, monospace",
  color: 'rgb(255 255 255 / .6)',
});

const points = Array.from({ length: 120 }, (_, k) => k);

export default function Lissajous({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Lissajous — a 3:2 knot of 120 points">
      <Frame state={still ? 'paused' : 'running'}>
        {points.map((k) => (
          <Point key={k} k={k} />
        ))}
        <Formula>
          x = sin(3t + φ)
          <br />y = sin(2t)
        </Formula>
      </Frame>
    </Stage>
  );
}
