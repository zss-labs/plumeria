import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Ported from Lumenia Planet Museum's solid artwork
// (https://github.com/Anionix/lumenia-planet-museum).
// 288 flat panels (24 × 12) are placed and lit once at module scope to form a solid torus.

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

const Panel = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: (props: { w: string }) => props.w,
  height: (props: { h: string }) => props.h,
  backgroundColor: (props: { color: string }) => props.color,
  transform: (props: { place: string }) => props.place,
  backfaceVisibility: 'hidden',
});

const majorSegments = 24;
const minorSegments = 12;
const ratio = 0.7 / 1.62;
const length = (k: number) => `calc(26cqmin * ${k.toFixed(6)})`;

const panels = Array.from({ length: majorSegments * minorSegments }, (_, index) => {
  const major = (Math.floor(index / minorSegments) * 2 * Math.PI) / majorSegments;
  const minor = ((index % minorSegments) * 2 * Math.PI) / minorSegments;
  const radial = 1 + ratio * Math.cos(minor);
  const depth = ratio * Math.sin(minor);
  const normal = [Math.cos(major) * Math.cos(minor), Math.sin(major) * Math.cos(minor), Math.sin(minor)];
  const light = Math.max(0, normal[0] * -0.4 + normal[1] * -0.3 + normal[2] * 0.8660254);
  const brightness = 0.28 + 0.72 * light;
  const outerEdge = radial + Math.abs(Math.sin(minor)) * ratio * Math.tan(Math.PI / minorSegments);
  return {
    key: index,
    color: `rgb(${[208, 235, 134].map((c) => Math.round(c * brightness)).join(', ')})`,
    w: length(2 * outerEdge * Math.tan(Math.PI / majorSegments) * 1.025),
    h: length(2 * ratio * Math.tan(Math.PI / minorSegments) * 1.025),
    place: `translate(-50%, -50%) rotateZ(${(major * 180) / Math.PI}deg) translateX(${length(radial)}) translateZ(${length(depth)}) rotateY(${90 - (minor * 180) / Math.PI}deg) rotateZ(90deg)`,
  };
});

export default function LumeniaTorus({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Lumenia Torus — a solid ring built from 288 lit panels">
      <Pose>
        <Motion state={still ? 'paused' : 'running'}>
          {panels.map(({ key, ...panel }) => (
            <Panel key={key} {...panel} />
          ))}
        </Motion>
      </Pose>
    </Stage>
  );
}
