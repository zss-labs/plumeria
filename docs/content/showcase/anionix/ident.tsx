import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Ident — five petals bloom on a spring curve, rings ripple outward,
// and the name rises letter by letter.
//   petal k: rotate 72°·k, delay 90ms·k, overshoot from a sampled damped spring
//   ring g:  scale .25 → 1.7, delay −1.5s·g
//   letter i: delay 55ms·i

const bloom = css.keyframes({
  '0%': {
    rotate: 'calc(var(--k) * 72deg - 60deg)',
    scale: 0,
    animationTimingFunction: 'linear(0, .2 8%, .62 18%, 1.02 30%, 1.14 38%, 1.06 48%, .99 62%, 1)',
  },
  '30%': {
    rotate: 'calc(var(--k) * 72deg)',
    scale: 1,
  },
  '80%': {
    rotate: 'calc(var(--k) * 72deg)',
    scale: 1,
  },
  '92%': {
    rotate: 'calc(var(--k) * 72deg + 40deg)',
    scale: 0,
  },
  '100%': {
    rotate: 'calc(var(--k) * 72deg + 40deg)',
    scale: 0,
  },
});

const ripple = css.keyframes({
  '0%': {
    scale: 0.25,
    opacity: 0.8,
  },
  '100%': {
    scale: 1.7,
    opacity: 0,
  },
});

const rise = css.keyframes({
  '0%': {
    translate: '0 105%',
  },
  '10%': {
    translate: '0 0',
  },
  '80%': {
    translate: '0 0',
  },
  '90%': {
    translate: '0 -105%',
  },
  '100%': {
    translate: '0 -105%',
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: 'radial-gradient(circle at 50% 42%, #1c1a22, #0a0a0c 70%)',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

const Ring = styled.i({
  position: 'absolute',
  top: '42%',
  left: '50%',
  width: '36cqi',
  aspectRatio: '1',
  border: '1px solid rgb(249 210 122 / .6)',
  borderRadius: '50%',
  translate: '-50% -50%',
  animationName: ripple,
  animationDuration: '4.5s',
  animationTimingFunction: 'cubic-bezier(.2, .6, .3, 1)',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
});

// The petal path is drawn in a 136 × 168 box; the flower is scaled to 22cqi.
const Flower = styled.div({
  position: 'absolute',
  top: '42%',
  left: '50%',
  width: 0,
  height: 0,
  scale: 'tan(atan2(22cqi, 336px))',
});

const Petal = styled.div({
  position: 'absolute',
  top: '-168px',
  left: '-68px',
  width: '136px',
  height: '168px',
  background: 'linear-gradient(200deg, #fff1c2, #f9d27a 45%, #ff8fa3)',
  clipPath:
    "path('M 68 168 C 62 158 32 150 20 118 C 8 86 16 30 60 18 C 104 6 124 44 118 88 C 112 128 92 152 68 168 Z')",
  transformOrigin: '50% 100%',
  animationName: bloom,
  animationDuration: '6s',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationFillMode: 'both',
  animationPlayState: 'var(--play)',
  '--k': (p: { k: number }) => String(p.k),
});

const Word = styled.div({
  position: 'absolute',
  top: '68%',
  right: 0,
  left: 0,
  display: 'flex',
  justifyContent: 'center',
  font: "italic 400 6.4cqi/1.1 'Instrument Serif', Georgia, serif",
  color: '#f6efe0',
  letterSpacing: '.01em',
});

const Slot = styled.span({
  display: 'inline-block',
  paddingBottom: '.12em',
  overflow: 'hidden',
});

const Letter = styled.span({
  display: 'inline-block',
  animationName: rise,
  animationDuration: '6s',
  animationTimingFunction: 'cubic-bezier(.2, .8, .2, 1)',
  animationDelay: (p: { delay: string }) => p.delay,
  animationIterationCount: 'infinite',
  animationPlayState: 'var(--play)',
});

const rings = [0, 1, 2].map((g) => ({ g, delay: `${g * -1.5}s` }));
const petals = [0, 1, 2, 3, 4].map((k) => ({ k, delay: `${k * 90 - 2400}ms` }));
const letters = 'plumeria'.split('').map((ch, i) => ({ ch, i, delay: `${i * 55 - 2400}ms` }));

export default function Ident({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Ident — five petals bloom and the name rises">
      <Frame state={still ? 'paused' : 'running'}>
        {rings.map((r) => (
          <Ring key={r.g} delay={r.delay} />
        ))}
        <Flower>
          {petals.map((p) => (
            <Petal key={p.k} k={p.k} delay={p.delay} />
          ))}
        </Flower>
        <Word>
          {letters.map((l) => (
            <Slot key={l.i}>
              <Letter delay={l.delay}>{l.ch}</Letter>
            </Slot>
          ))}
        </Word>
      </Frame>
    </Stage>
  );
}
