import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

const spin = css.keyframes({
  to: {
    transform: 'rotate(1turn)',
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(circle, #1d0f1c, #07040a 70%)',
  containerType: 'size',
});

const Ring = styled.div({
  gridArea: '1 / 1',
  width: (props: { size: string }) => props.size,
  aspectRatio: '1',
  background: 'conic-gradient(transparent 0 65%, #d653bb)',
  borderRadius: '50%',
  mask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))',
  animationName: spin,
  animationDuration: (props: { duration: string }) => props.duration,
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  animationDirection: (props: { direction: string }) => props.direction,
  animationPlayState: (props: { state: string }) => props.state,
});

const Core = styled.div({
  gridArea: '1 / 1',
  width: '8cqmin',
  aspectRatio: '1',
  background: '#f3b6e6',
  borderRadius: '50%',
  boxShadow: '0 0 6cqmin #d653bb',
});

export default function Orbit({ still = false }: { still?: boolean }) {
  const state = still ? 'paused' : 'running';
  return (
    <Stage>
      <Ring size="84cqmin" duration="12s" direction="normal" state={state} />
      <Ring size="64cqmin" duration="8s" direction="reverse" state={state} />
      <Ring size="44cqmin" duration="5s" direction="normal" state={state} />
      <Ring size="26cqmin" duration="3s" direction="reverse" state={state} />
      <Core />
    </Stage>
  );
}
