import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Bloom — a plumeria built from 5 petals × 8 flat planes, no canvas, no WebGL.
// Six typed numbers move the whole rig through one sequence:
//   view   tilt of the flower toward the viewer
//   fold   how far each petal curls back (−26° · fold)
//   gap    distance between the planes of a petal (3px + 15px · gap)
//   spread how far the petals fly apart
//   twist  rotation of the flower, and the angle of the iridescent sheen
//   idle   how much of the slow 60s spin is mixed in
// Plane i of petal k sits at depth −i · step; the front plane catches a sheen of
//   h = max(sin twist, 0) · 0.5

const view = css.varType({ syntax: '<angle>', initialValue: '58deg', inherits: true });
const twist = css.varType({ syntax: '<angle>', initialValue: '0deg', inherits: true });
const spin = css.varType({ syntax: '<angle>', initialValue: '0deg', inherits: true });
const fold = css.varType({ syntax: '<number>', initialValue: '1', inherits: true });
const gap = css.varType({ syntax: '<number>', initialValue: '0', inherits: true });
const spread = css.varType({ syntax: '<number>', initialValue: '0', inherits: true });
const idle = css.varType({ syntax: '<number>', initialValue: '1', inherits: true });

const sequence = css.keyframes({
  '0%': {
    [view]: '58deg',
    [fold]: '1',
    [gap]: '0',
    [spread]: '0',
    [twist]: '0deg',
    [idle]: '1',
  },
  '24%': {
    [view]: '66deg',
    [fold]: '.3',
    [gap]: '1',
    [spread]: '1',
    [twist]: '50deg',
    [idle]: '.5',
  },
  '42%': {
    [view]: '66deg',
    [fold]: '.3',
    [gap]: '1',
    [spread]: '1',
    [twist]: '90deg',
    [idle]: '0',
  },
  '60%': {
    [view]: '50deg',
    [fold]: '.8',
    [gap]: '0',
    [spread]: '0',
    [twist]: '200deg',
    [idle]: '0',
  },
  '78%': {
    [view]: '0deg',
    [fold]: '0',
    [gap]: '0',
    [spread]: '0',
    [twist]: '360deg',
    [idle]: '0',
  },
  '100%': {
    [view]: '0deg',
    [fold]: '0',
    [gap]: '0',
    [spread]: '0',
    [twist]: '360deg',
    [idle]: '0',
  },
});

const turn = css.keyframes({
  to: {
    [spin]: '360deg',
  },
});

const echo = css.keyframes({
  '0%': {
    transform: 'scale(1.5)',
    opacity: 0,
  },
  '18%': {
    opacity: 1,
  },
  '100%': {
    transform: 'scale(.15)',
    opacity: 0,
  },
});

const Stage = styled.div({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(ellipse at 50% 55%, #0c1a3a, #060a12 70%)',
  perspective: '1800px',
  containerType: 'size',
  '--play': (props: { state: string }) => props.state,
});

// Everything below is drawn in a 600px world and scaled to the tile.
const Rig = styled.div({
  position: 'absolute',
  inset: 0,
  transform: `scale(tan(atan2(100cqmin, 600px))) rotateX(var(${view}))`,
  animationName: sequence,
  animationDuration: '18s',
  animationTimingFunction: 'ease-in-out',
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  animationPlayState: 'var(--play)',
  '--step': `calc(3px + var(${gap}) * 15px)`,
  '--vis': `min(1, calc(sin(var(${view})) * 4))`,
  transformStyle: 'preserve-3d',
});

const Backdrop = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: 0,
  height: 0,
  transform: 'translateZ(-150px)',
  transformStyle: 'preserve-3d',
});

const Echo = styled.div({
  position: 'absolute',
  top: '-300px',
  left: '-300px',
  width: '600px',
  height: '600px',
  border: '1.5px solid rgb(110 231 255 / .5)',
  borderRadius: '50%',
  animationName: echo,
  animationDuration: '7.2s',
  animationTimingFunction: 'linear',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
});

const TypeRow = styled.div({
  position: 'absolute',
  top: '-90px',
  left: '-600px',
  width: '1200px',
  font: "italic 400 168px/180px 'Instrument Serif', Georgia, serif",
  color: 'transparent',
  WebkitTextStrokeWidth: '1.5px',
  WebkitTextStrokeColor: 'rgb(110 231 255 / calc(.36 - var(--a) * .07))',
  textAlign: 'center',
  letterSpacing: '-.02em',
  whiteSpace: 'nowrap',
  transform: `translateY(calc(var(--r) * (62px + var(${gap}) * 74px))) scaleY(calc(1 + var(--a) * (.12 + var(${gap}) * .55)))`,
  '--r': (p: { r: number }) => String(p.r),
  '--a': (p: { r: number }) => String(Math.abs(p.r)),
  opacity: 'calc(1 - var(--a) * .18)',
});

const Spinner = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: 0,
  height: 0,
  transform: `rotateZ(calc(var(${twist}) + var(${spin}) * var(${idle})))`,
  animationName: turn,
  animationDuration: '60s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
  transformStyle: 'preserve-3d',
});

const Petal = styled.div({
  position: 'absolute',
  top: '-168px',
  left: '-68px',
  width: '136px',
  height: '168px',
  transform: `rotate(calc(var(--k) * 72deg)) translateY(calc(var(${spread}) * -64px)) translateZ(calc(var(${spread}) * (var(--k) * 22px + 30px))) rotateX(calc(var(${fold}) * -26deg))`,
  transformOrigin: '50% 100%',
  '--k': (p: { k: number }) => String(p.k),
  '--ga': (p: { ga: string }) => p.ga,
  '--c1': (p: { c1: string }) => p.c1,
  '--c2': (p: { c2: string }) => p.c2,
  transformStyle: 'preserve-3d',
});

const Plane = styled.div({
  position: 'absolute',
  inset: 0,
  // sheen, front-plane highlight, depth shade, petal colour
  background: `conic-gradient(from calc(var(${twist}) * 2 + var(--k) * 72deg) at 28% 22%, rgb(255 122 217 / var(--h)), rgb(110 231 255 / var(--h)), rgb(182 255 138 / var(--h)), rgb(255 226 122 / var(--h)), rgb(255 122 217 / var(--h))), linear-gradient(var(--ga), rgb(255 255 255 / calc(var(--front) * .28)) 0%, rgb(255 255 255 / 0) 55%), linear-gradient(rgb(4 10 44 / calc(var(--i) * .09 * (1 - var(${gap}) * .5))) 0 0), linear-gradient(var(--ga), var(--c1), var(--c2))`,
  clipPath:
    "path('M 68 168 C 62 158 32 150 20 118 C 8 86 16 30 60 18 C 104 6 124 44 118 88 C 112 128 92 152 68 168 Z')",
  transform: 'translateZ(calc(var(--i) * var(--step) * -1))',
  '--i': (p: { i: number }) => String(p.i),
  '--front': 'calc(1 - min(var(--i), 1))',
  '--h': `calc(max(sin(var(${twist})), 0) * .5 * var(--front))`,
  opacity: 'calc(1 - (1 - var(--front)) * (1 - var(--vis)))',
});

const petals = [
  { k: 0, ga: '135deg', c1: '#2fd5f7', c2: '#259afb' },
  { k: 1, ga: '63deg', c1: '#269efa', c2: '#1b5ffe' },
  { k: 2, ga: '-9deg', c1: '#2183fc', c2: '#1a56ff' },
  { k: 3, ga: '-81deg', c1: '#28aef9', c2: '#1e6efd' },
  { k: 4, ga: '-153deg', c1: '#2fd5f7', c2: '#27a3fa' },
];
const planes = Array.from({ length: 8 }, (_, i) => i);
const rows = [-3, -2, -1, 0, 1, 2, 3];
const echoes = [0, 1, 2, 3].map((e) => `${e * -1.8}s`);

export default function Bloom({ still = false }: { still?: boolean }) {
  return (
    <Stage
      role="img"
      aria-label="Bloom — a plumeria of 40 CSS planes folding open"
      state={still ? 'paused' : 'running'}
    >
      <Rig>
        <Backdrop>
          {echoes.map((delay) => (
            <Echo key={delay} delay={delay} />
          ))}
          {rows.map((r) => (
            <TypeRow key={r} r={r}>
              PLUMERIA
            </TypeRow>
          ))}
        </Backdrop>
        <Spinner>
          {petals.map((p) => (
            <Petal key={p.k} k={p.k} ga={p.ga} c1={p.c1} c2={p.c2}>
              {planes.map((i) => (
                <Plane key={i} i={i} />
              ))}
            </Petal>
          ))}
        </Spinner>
      </Rig>
    </Stage>
  );
}
