import * as css from '@plumeria/core';
import { styled } from '@plumeria/react';

// Bitmap — before outlines, a letter was a grid of on and off.
// Four 5 × 7 glyphs, 35 bits each, with a blank column between them:
// 23 columns × 7 rows = 161 lamps. A lit lamp pulses with delay −0.12s · (column + row).

const pulse = css.keyframes({
  '0%': {
    scale: 1,
    opacity: 1,
  },
  '50%': {
    scale: 0.82,
    opacity: 0.45,
  },
  '100%': {
    scale: 1,
    opacity: 1,
  },
});

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: '#0b0907',
  containerType: 'size',
});

const Frame = styled.div({
  position: 'relative',
  width: 'min(100cqw, 160cqh)',
  aspectRatio: '16 / 10',
  containerType: 'inline-size',
  '--play': (props: { state: string }) => props.state,
});

const Board = styled.div({
  position: 'absolute',
  top: '50%',
  left: '50%',
  display: 'grid',
  gridTemplateColumns: 'repeat(23, 1fr)',
  gap: '.7cqi',
  width: '84cqi',
  translate: '-50% -50%',
});

const Off = styled.i({
  aspectRatio: '1',
  background: 'rgb(255 176 0 / .09)',
  borderRadius: '50%',
});

const On = styled.i({
  aspectRatio: '1',
  background: '#ffb000',
  borderRadius: '50%',
  boxShadow: '0 0 .9cqi rgb(255 176 0 / .7)',
  animationName: pulse,
  animationDuration: '2.4s',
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
  color: 'rgb(255 176 0 / .7)',
});

const glyphs: Record<string, string[]> = {
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
};

const word = 'TYPE';
const lamps: { on: boolean; delay: string }[] = [];
for (let row = 0; row < 7; row++) {
  let column = 0;
  word.split('').forEach((letter, li) => {
    for (let x = 0; x < 5; x++) {
      lamps.push({ on: glyphs[letter][row][x] === '1', delay: `${(-(column + row) * 0.12).toFixed(2)}s` });
      column++;
    }
    if (li < word.length - 1) {
      lamps.push({ on: false, delay: '0s' });
      column++;
    }
  });
}

export default function Bitmap({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Bitmap — the word TYPE in 161 amber lamps">
      <Frame state={still ? 'paused' : 'running'}>
        <Board>{lamps.map((lamp, i) => (lamp.on ? <On key={i} delay={lamp.delay} /> : <Off key={i} />))}</Board>
        <Caption>5 × 7 matrix · 35 bits per glyph</Caption>
      </Frame>
    </Stage>
  );
}
