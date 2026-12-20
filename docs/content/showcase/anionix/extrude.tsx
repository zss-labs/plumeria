import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Extrude — eighteen copies of one word stacked 1cqi apart in depth.
// Lightness falls and hue climbs with depth i; the stack swings on a sine:
//   rotateY = sin θ · 38°,   colour(i) = oklch(0.8 − 0.026i, 0.15, 208 + 3i)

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
  background: 'radial-gradient(ellipse at 50% 100%, rgb(163 230 53 / .25), transparent 60%), #0a101c',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  perspective: '140cqi',
  animationName: turn,
  animationDuration: '10s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  containerType: 'inline-size',
});

const Stack = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: 0,
  height: 0,
  transform: `rotateX(-14deg) rotateY(calc(sin(var(${theta})) * 38deg))`,
  transformStyle: 'preserve-3d',
});

const Layer = styled.div({
  position: 'absolute',
  top: '-20cqi',
  left: '-50cqi',
  width: '100cqi',
  font: "700 34cqi/40cqi 'Instrument Sans', system-ui, sans-serif",
  color: (p: { c: string }) => p.c,
  textAlign: 'center',
  letterSpacing: '-.04em',
  transform: (p: { i: number }) => `translateZ(${-p.i}cqi)`,
});

// back to front: deepest layer first, the white face (i = 0) last
const layers = Array.from({ length: 18 }, (_, k) => 17 - k).map((i) => ({
  i,
  c: i === 0 ? '#fff' : `oklch(${(0.8 - i * 0.026).toFixed(3)} .15 ${208 + i * 3})`,
}));

export default function Extrude({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Extrude — eighteen layers of CSS swinging in depth">
      <Frame state={still ? 'paused' : 'running'}>
        <Stack>
          {layers.map((l) => (
            <Layer key={l.i} i={l.i} c={l.c}>
              CSS
            </Layer>
          ))}
        </Stack>
      </Frame>
    </Stage>
  );
}
