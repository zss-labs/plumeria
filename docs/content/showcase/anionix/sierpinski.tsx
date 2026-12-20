import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Sierpinski — three copies of itself, five times over: 3⁵ = 243 triangles.
//   T(x, y, s, 0) = one triangle
//   T(x, y, s, n) = T(x + s/4, y, s/2, n−1) ∪ T(x, y + s/2, s/2, n−1) ∪ T(x + s/2, y + s/2, s/2, n−1)
// A wave of light travels down the figure: delay = −6s · (x + 1.5y) / 125

const shine = css.keyframes({
  '0%': {
    background: '#0f3d3e',
  },
  '50%': {
    background: '#7fe8c4',
  },
  '100%': {
    background: '#0f3d3e',
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(circle at 50% 30%, #0b3a3c, #04181a 75%)',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

const Figure = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: '58cqi',
  aspectRatio: '1 / .866',
  translate: '-50% -50%',
});

const Triangle = styled.i({
  position: 'absolute',
  top: (p: { y: string }) => p.y,
  left: (p: { x: string }) => p.x,
  width: (p: { s: string }) => p.s,
  height: (p: { s: string }) => p.s,
  background: '#0f3d3e',
  clipPath: 'polygon(50% 0, 0 100%, 100% 100%)',
  animationName: shine,
  animationDuration: '6s',
  animationTimingFunction: 'ease-in-out',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
});

const Caption = styled.div({
  position: 'absolute',
  bottom: '3cqi',
  left: '3cqi',
  font: "500 1.3cqi/1.4 'JetBrains Mono', ui-monospace, monospace",
  color: 'rgb(231 255 247 / .7)',
});

const triangles: { x: string; y: string; s: string; delay: string }[] = [];
const divide = (x: number, y: number, s: number, depth: number) => {
  if (depth === 0) {
    triangles.push({
      x: `${x.toFixed(3)}%`,
      y: `${y.toFixed(3)}%`,
      s: `${s.toFixed(3)}%`,
      delay: `${(-((x + y * 1.5) / 125) * 6).toFixed(2)}s`,
    });
    return;
  }
  divide(x + s / 4, y, s / 2, depth - 1);
  divide(x, y + s / 2, s / 2, depth - 1);
  divide(x + s / 2, y + s / 2, s / 2, depth - 1);
};
divide(0, 0, 100, 5);

export default function Sierpinski({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Sierpinski — 243 triangles lit by a travelling wave">
      <Frame state={still ? 'paused' : 'running'}>
        <Figure>
          {triangles.map((t) => (
            <Triangle key={`${t.x}-${t.y}`} x={t.x} y={t.y} s={t.s} delay={t.delay} />
          ))}
        </Figure>
        <Caption>3⁵ = 243 triangles</Caption>
      </Frame>
    </Stage>
  );
}
