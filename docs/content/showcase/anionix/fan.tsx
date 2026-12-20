import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Fan — five swatches hinged at the bottom. One opening factor drives them all:
//   f(θ) = (1 + sin θ) / 2
//   rotate(i) = (i − 2) · f · 15°,   lift(i) = |i − 2| · f · 2cqi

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
  background: 'radial-gradient(ellipse at 50% 100%, rgb(122 92 255 / .3), transparent 60%), #0a101c',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  animationName: turn,
  animationDuration: '7s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  containerType: 'inline-size',
});

const Hinge = styled.div({
  position: 'absolute',
  top: '78%',
  left: '50%',
  width: 0,
  height: 0,
  '--f': `calc((1 + sin(var(${theta}))) / 2)`,
});

const Swatch = styled.div({
  position: 'absolute',
  top: '-32cqi',
  left: '-11cqi',
  boxSizing: 'border-box',
  width: '22cqi',
  height: '32cqi',
  padding: '1.6cqi',
  font: "500 1.7cqi/1 'JetBrains Mono', ui-monospace, monospace",
  color: (p: { fg: string }) => p.fg,
  letterSpacing: '.06em',
  background: (p: { bg: string }) => p.bg,
  borderRadius: '2cqi',
  boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / .35), 0 2cqi 4cqi rgb(0 0 0 / .4)',
  transformOrigin: '50% 100%',
  rotate: 'calc((var(--i) - 2) * var(--f) * 15deg)',
  translate: '0 calc(var(--d) * var(--f) * 2cqi)',
  '--i': (p: { i: number }) => String(p.i),
  '--d': (p: { i: number }) => String(Math.abs(p.i - 2)),
});

const swatches = [
  { i: 0, bg: 'linear-gradient(160deg, #6ef0ff, #a3e635)', fg: '#04102a', hex: '#a3e635' },
  { i: 1, bg: 'linear-gradient(160deg, #3aa9ff, #269efa)', fg: '#04102a', hex: '#269efa' },
  { i: 2, bg: 'linear-gradient(160deg, #3d7bff, #ff4f2b)', fg: '#ffffff', hex: '#ff4f2b' },
  { i: 3, bg: 'linear-gradient(160deg, #a68bff, #7a5cff)', fg: '#ffffff', hex: '#7a5cff' },
  { i: 4, bg: 'linear-gradient(160deg, #ffa3e6, #ff6b6b)', fg: '#04102a', hex: '#ff6b6b' },
];

export default function Fan({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Fan — five colour swatches opening and closing">
      <Frame state={still ? 'paused' : 'running'}>
        <Hinge>
          {swatches.map((s) => (
            <Swatch key={s.i} i={s.i} bg={s.bg} fg={s.fg}>
              {s.hex}
            </Swatch>
          ))}
        </Hinge>
      </Frame>
    </Stage>
  );
}
