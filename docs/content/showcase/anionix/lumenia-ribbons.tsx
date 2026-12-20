import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Ported from Lumenia Planet Museum's surface artwork
// (https://github.com/Anionix/lumenia-planet-museum).
// 24 translucent bands overlap into a softly lit torus.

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

const Ribbon = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: '54cqmin',
  height: '54cqmin',
  borderColor: '#d0eb8633',
  borderStyle: 'solid',
  borderWidth: '2cqmin',
  borderTopColor: '#d0eb867a',
  borderRadius: '50%',
  transform: (props: { place: string }) => props.place,
});

const places = Array.from(
  { length: 24 },
  (_, i) => `translate(-50%, -50%) rotateZ(${i * 15}deg) translateY(calc(27cqmin * 0.4321)) rotateY(-25.6deg)`,
);

export default function LumeniaRibbons({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Lumenia Ribbons — translucent bands overlapping into a torus">
      <Pose>
        <Motion state={still ? 'paused' : 'running'}>
          {places.map((place) => (
            <Ribbon key={place} place={place} />
          ))}
        </Motion>
      </Pose>
    </Stage>
  );
}
