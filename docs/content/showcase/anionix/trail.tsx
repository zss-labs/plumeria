import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Trail — one word and nine echoes on a figure-eight. Echo i runs 9° behind:
//   x(i) = cos(θ − 9°·i) · 22cqi
//   y(i) = sin(2 · (θ − 9°·i)) · 12cqi
// The echoes are outlines whose hue and opacity fall with i.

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
  background: 'radial-gradient(ellipse at 50% 100%, rgb(255 79 43 / .3), transparent 60%), #0a101c',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  animationName: turn,
  animationDuration: '8s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  containerType: 'inline-size',
});

const Echo = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  font: "italic 400 24cqi/1 'Instrument Serif', Georgia, serif",
  color: (p: { fill: string }) => p.fill,
  WebkitTextStrokeWidth: '1.4px',
  WebkitTextStrokeColor: (p: { stroke: string }) => p.stroke,
  letterSpacing: '-.02em',
  whiteSpace: 'nowrap',
  translate: `calc(-50% + cos(calc(var(${theta}) - var(--lag))) * 22cqi) calc(-50% + sin(calc((var(${theta}) - var(--lag)) * 2)) * 12cqi)`,
  '--lag': (p: { i: number }) => `${p.i * 9}deg`,
});

// back to front: echo 9 first, the solid word (i = 0) last
const echoes = Array.from({ length: 10 }, (_, k) => 9 - k).map((i) => ({
  i,
  fill: i === 0 ? '#fff' : 'transparent',
  stroke: i === 0 ? 'transparent' : `oklch(.86 .13 ${205 + i * 13} / ${(0.85 - i * 0.07).toFixed(2)})`,
}));

export default function Trail({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Trail — a word and its echoes on a figure-eight">
      <Frame state={still ? 'paused' : 'running'}>
        {echoes.map((e) => (
          <Echo key={e.i} i={e.i} fill={e.fill} stroke={e.stroke}>
            Trail
          </Echo>
        ))}
      </Frame>
    </Stage>
  );
}
