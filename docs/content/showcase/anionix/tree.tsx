import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Tree — a binary tree of eight generations, 255 branches.
//   branch(x, y, a, l, d): a line from (x, y) at angle a with length l
//   children: branch(x', y', a ∓ 26°, 0.74·l, d + 1)   until d = 7
// Branches grow in order, trunk first, blossom last: delay = 0.45s·d − 4s

const grow = css.keyframes({
  '0%': {
    scale: '0 1',
  },
  '12%': {
    scale: '1 1',
  },
  '88%': {
    scale: '1 1',
  },
  '100%': {
    scale: '0 1',
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'linear-gradient(#1a120c, #0d0907)',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

const Canopy = styled.div({
  position: 'absolute',
  bottom: '4%',
  left: '50%',
  width: '56cqi',
  aspectRatio: '1',
  translate: '-50% 0',
});

const Branch = styled.i({
  position: 'absolute',
  top: (p: { y: string }) => p.y,
  left: (p: { x: string }) => p.x,
  width: (p: { l: string }) => p.l,
  height: (p: { t: string }) => p.t,
  marginTop: (p: { t: string }) => `calc(${p.t} / -2)`,
  background: (p: { c: string }) => p.c,
  borderRadius: '99px',
  transformOrigin: '0 50%',
  rotate: (p: { a: string }) => p.a,
  animationName: grow,
  animationDuration: '9s',
  animationTimingFunction: 'cubic-bezier(.2, .8, .2, 1)',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationFillMode: 'both',
  animationPlayState: 'var(--play)',
});

const Caption = styled.div({
  position: 'absolute',
  bottom: '3cqi',
  left: '3cqi',
  font: "500 1.3cqi/1.5 'JetBrains Mono', ui-monospace, monospace",
  color: 'rgb(255 255 255 / .55)',
});

const colours = ['#8a5a3a', '#94623f', '#a06b45', '#a8714a', '#6fa05c', '#7bc47f', '#9bd88a', '#ff9fb5'];

type Line = { x: string; y: string; l: string; t: string; a: string; c: string; delay: string };
const branches: Line[] = [];
const sprout = (x: number, y: number, a: number, l: number, d: number) => {
  branches.push({
    x: `${x.toFixed(2)}%`,
    y: `${y.toFixed(2)}%`,
    l: `${l.toFixed(2)}%`,
    t: `${Math.max(0.28, 1.5 - d * 0.19).toFixed(2)}cqi`,
    a: `${a}deg`,
    c: colours[d],
    delay: `${(d * 0.45 - 4).toFixed(2)}s`,
  });
  if (d >= 7) return;
  const rad = (a * Math.PI) / 180;
  const nx = x + l * Math.cos(rad);
  const ny = y + l * Math.sin(rad);
  sprout(nx, ny, a - 26, l * 0.74, d + 1);
  sprout(nx, ny, a + 26, l * 0.74, d + 1);
};
sprout(50, 100, -90, 22, 0);

export default function Tree({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Tree — 255 branches growing from trunk to blossom">
      <Frame state={still ? 'paused' : 'running'}>
        <Canopy>
          {branches.map((b, i) => (
            <Branch key={i} {...b} />
          ))}
        </Canopy>
        <Caption>ratio 0.74 · angle 26° · 255 branches</Caption>
      </Frame>
    </Stage>
  );
}
