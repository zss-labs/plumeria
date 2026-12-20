import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Ported from Lumenia Planet Museum's line artwork
// (https://github.com/Anionix/lumenia-planet-museum).
// 48 hairline rings, each tilted around a hidden circle, sweep out a torus of light.

const orbit = css.keyframes({
  from: {
    transform: 'rotate3d(0.2, 1, 0.1, 0turn)',
  },
  to: {
    transform: 'rotate3d(0.2, 1, 0.1, 1turn)',
  },
});

const Stage = styled.div({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(ellipse at 50% 50%, #1b201b, #0b0d0c 72%)',
  perspective: '240cqmin',
  containerType: 'size',
});

const Pose = styled.div({
  position: 'absolute',
  inset: 0,
  transform: 'rotateZ(28deg) rotateX(44deg)',
  transformStyle: 'preserve-3d',
});

const Motion = styled.div({
  position: 'absolute',
  inset: 0,
  animationName: orbit,
  animationDuration: '36s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationPlayState: (props: { state: string }) => props.state,
  transformStyle: 'preserve-3d',
});

const Ring = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: '54cqmin',
  height: '54cqmin',
  border: '0.25cqmin solid #d0eb86',
  borderRadius: '50%',
  transform: (props: { place: string }) => props.place,
});

// Ring radius 27cqmin; each ring sits 0.432 radii off-centre and leans 25.6°.
const places = Array.from(
  { length: 48 },
  (_, i) => `translate(-50%, -50%) rotateZ(${i * 7.5}deg) translateY(calc(27cqmin * 0.4321)) rotateY(-25.6deg)`,
);

export default function LumeniaRings({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Lumenia Rings — 48 lines of light turning as a torus">
      <Pose>
        <Motion state={still ? 'paused' : 'running'}>
          {places.map((place) => (
            <Ring key={place} place={place} />
          ))}
        </Motion>
      </Pose>
    </Stage>
  );
}
