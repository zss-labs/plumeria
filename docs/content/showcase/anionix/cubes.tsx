import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Cubes — three nested wireframe cubes, eighteen faces.
// Each turns at its own whole-number rate of one shared angle θ,
// so after one turn of θ every cube is home again and the loop closes without a seam.
//   outer  rotateX(1θ)  rotateY(2θ)
//   middle rotateX(−2θ) rotateY(3θ)
//   inner  rotateX(3θ)  rotateY(−1θ)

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
  background: 'radial-gradient(circle at 50% 50%, #101626, #05060a 70%)',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  perspective: '110cqi',
  animationName: turn,
  animationDuration: '18s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  containerType: 'inline-size',
});

const Cube = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: 0,
  height: 0,
  transform: `rotateX(calc(var(${theta}) * var(--rx))) rotateY(calc(var(${theta}) * var(--ry)))`,
  transformStyle: 'preserve-3d',
  '--rx': (p: { rx: number }) => String(p.rx),
  '--ry': (p: { ry: number }) => String(p.ry),
});

const Face = styled.div({
  position: 'absolute',
  top: (p: { size: string }) => `calc(${p.size} / -2)`,
  left: (p: { size: string }) => `calc(${p.size} / -2)`,
  boxSizing: 'border-box',
  width: (p: { size: string }) => p.size,
  height: (p: { size: string }) => p.size,
  background: (p: { fill: string }) => p.fill,
  border: (p: { ink: string }) => `1.5px solid ${p.ink}`,
  transform: (p: { face: string; size: string }) => `${p.face} translateZ(calc(${p.size} / 2))`,
});

const faces = [
  'rotateY(0deg)',
  'rotateY(180deg)',
  'rotateY(90deg)',
  'rotateY(-90deg)',
  'rotateX(90deg)',
  'rotateX(-90deg)',
];

const cubes = [
  { size: '30cqi', rx: 1, ry: 2, ink: '#6ee7ff', fill: 'rgb(110 231 255 / .04)' },
  { size: '19cqi', rx: -2, ry: 3, ink: '#ff7ad9', fill: 'rgb(255 122 217 / .05)' },
  { size: '10cqi', rx: 3, ry: -1, ink: '#ffffff', fill: 'rgb(255 255 255 / .08)' },
];

export default function Cubes({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Cubes — three nested cubes turning at whole-number rates">
      <Frame state={still ? 'paused' : 'running'}>
        {cubes.map((c) => (
          <Cube key={c.size} rx={c.rx} ry={c.ry}>
            {faces.map((f) => (
              <Face key={f} face={f} size={c.size} ink={c.ink} fill={c.fill} />
            ))}
          </Cube>
        ))}
      </Frame>
    </Stage>
  );
}
