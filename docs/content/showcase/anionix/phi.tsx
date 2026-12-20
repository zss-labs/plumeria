import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Phi — squares of 1, 1, 2, 3, 5, 8 and 13, each holding one quarter-turn of
// the golden spiral. The ratio of neighbours closes in on φ = (1 + √5) / 2.
//   square n:  side Fₙ,  arc radius Fₙ centred on one corner
//   appears at t = 0.35s·n − 3.2s

const grow = css.keyframes({
  '0%': {
    scale: 0,
    opacity: 0,
  },
  '14%': {
    scale: 1,
    opacity: 1,
  },
  '86%': {
    scale: 1,
    opacity: 1,
  },
  '100%': {
    scale: 0,
    opacity: 0,
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(circle at 50% 50%, #1a2c22, #0b120e 75%)',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

// one golden unit; the whole board is 21 × 13 units
const Board = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: 'calc(var(--g) * 21)',
  height: 'calc(var(--g) * 13)',
  translate: '-50% -50%',
  '--g': '3.4cqi',
});

const Square = styled.div({
  position: 'absolute',
  top: (p: { y: number }) => `calc(var(--g) * ${p.y})`,
  left: (p: { x: number }) => `calc(var(--g) * ${p.x})`,
  width: (p: { s: number }) => `calc(var(--g) * ${p.s})`,
  height: (p: { s: number }) => `calc(var(--g) * ${p.s})`,
  overflow: 'hidden',
  background: (p: { bg: string }) => p.bg,
  boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / .25)',
  transformOrigin: (p: { origin: string }) => p.origin,
  animationName: grow,
  animationDuration: '9s',
  animationTimingFunction: 'cubic-bezier(.2, .8, .2, 1)',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationFillMode: 'both',
  animationPlayState: 'var(--play)',
});

const Arc = styled.i({
  position: 'absolute',
  top: (p: { ay: number }) => `calc(var(--g) * ${p.ay})`,
  left: (p: { ax: number }) => `calc(var(--g) * ${p.ax})`,
  width: (p: { d: number }) => `calc(var(--g) * ${p.d})`,
  height: (p: { d: number }) => `calc(var(--g) * ${p.d})`,
  border: 'max(1.5px, calc(var(--g) * .09)) solid #15130f',
  borderRadius: '50%',
});

const Size = styled.span({
  position: 'absolute',
  top: '6%',
  left: '8%',
  font: "500 max(8px, calc(var(--g) * .75))/1 'JetBrains Mono', ui-monospace, monospace",
  color: '#15130f',
});

const Formula = styled.div({
  position: 'absolute',
  bottom: '3cqi',
  left: '3cqi',
  font: "500 1.3cqi/1.4 'JetBrains Mono', ui-monospace, monospace",
  color: 'rgb(243 234 212 / .72)',
});

const palette = ['#f3ead4', '#c4663a', '#e3b341'];

// Each square: top-left (x, y), side s, and the corner its arc is centred on.
// The arc is a circle of diameter 2s offset so one quarter lands in the square.
const squares = [
  { x: 15, y: 9, s: 1, corner: [0, 0] },
  { x: 15, y: 8, s: 1, corner: [0, 1] },
  { x: 13, y: 8, s: 2, corner: [1, 1] },
  { x: 13, y: 10, s: 3, corner: [1, 0] },
  { x: 16, y: 8, s: 5, corner: [0, 0] },
  { x: 13, y: 0, s: 8, corner: [0, 1] },
  { x: 0, y: 0, s: 13, corner: [0, 0] },
].map(({ x, y, s, corner: [cx, cy] }, i) => ({
  i,
  x,
  y,
  s,
  bg: palette[i % 3],
  origin: `${cx * 100}% ${cy * 100}%`,
  delay: `${(i * 0.35 - 3.2).toFixed(2)}s`,
  ax: cx * s - s,
  ay: cy * s - s,
  d: 2 * s,
}));

export default function Phi({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Phi — Fibonacci squares holding the golden spiral">
      <Frame state={still ? 'paused' : 'running'}>
        <Board>
          {squares.map((q) => (
            <Square key={q.i} x={q.x} y={q.y} s={q.s} bg={q.bg} origin={q.origin} delay={q.delay}>
              <Arc ax={q.ax} ay={q.ay} d={q.d} />
              <Size>{q.s}</Size>
            </Square>
          ))}
        </Board>
        <Formula>φ = (1 + √5) / 2 ≈ 1.618</Formula>
      </Frame>
    </Stage>
  );
}
