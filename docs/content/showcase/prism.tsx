'use client';

import { styled } from '@plumeria/react';
import type { PointerEvent } from 'react';

type Point = [number, number, number];

const Stage = styled.div({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  touchAction: 'pan-y',
  background: 'radial-gradient(ellipse at 50% 35%, #d9dbe4, #9ea3b6 85%)',
  containerType: 'size',
});

const Scene = styled.div({
  position: 'relative',
  width: 'min(44cqw, 56cqh)',
  aspectRatio: (props: { ratio: string }) => props.ratio,
});

const Shadow = styled.div({
  position: 'absolute',
  top: '86%',
  left: (props: { contact: string }) => props.contact,
  width: '78%',
  height: '20%',
  background: 'radial-gradient(closest-side, #14122c77, #14122c22 55%, transparent)',
  translate: '-50% 0',
});

const Gem = styled.svg({
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  overflow: 'visible',
  pointerEvents: 'none',
});

const Facet = styled.path({
  pointerEvents: 'auto',
  fill: (props: { tone: string }) => props.tone,
  stroke: (props: { edge: string }) => props.edge,
  strokeWidth: 0.004,
  strokeLinejoin: 'round',
  transition: 'fill 400ms ease-out, stroke 400ms ease-out',
});

const Glimpse = styled(Facet)({
  opacity: 0.4,
});

const tilt = (14 * Math.PI) / 180;
const roll = -Math.atan2(0.86, 1);

function at(radius: number, degree: number, y: number): Point {
  const angle = (degree * Math.PI) / 180;
  return [radius * Math.sin(angle), y, radius * Math.cos(angle)];
}

function view([px, py, z]: Point): Point {
  const x = px * Math.cos(roll) - py * Math.sin(roll);
  const y = px * Math.sin(roll) + py * Math.cos(roll);
  return [x, -(y * Math.cos(tilt) - z * Math.sin(tilt)), z * Math.cos(tilt) + y * Math.sin(tilt)];
}

function cut(): Point[][] {
  const crown = 0.32;
  const girdle = 0.015;
  const step = (i: number) => ((i % 8) + 8) % 8;
  const table = Array.from({ length: 8 }, (_, i) => at(0.55, i * 45, crown));
  const star = Array.from({ length: 8 }, (_, i) => at(0.775, i * 45 + 22.5, crown / 2));
  const main = Array.from({ length: 8 }, (_, i) => at(1, i * 45, girdle));
  const half = Array.from({ length: 8 }, (_, i) => at(1, i * 45 + 22.5, girdle));
  const lowMain = Array.from({ length: 8 }, (_, i) => at(1, i * 45, -girdle));
  const lowHalf = Array.from({ length: 8 }, (_, i) => at(1, i * 45 + 22.5, -girdle));
  const lower = Array.from({ length: 8 }, (_, i) => at(0.22, i * 45 + 22.5, -0.68));
  const culet: Point = [0, -0.86, 0];

  const faces: Point[][] = [table];
  for (let i = 0; i < 8; i++) {
    const next = step(i + 1);
    const prev = step(i - 1);
    faces.push(
      [table[i], star[i], table[next]],
      [table[i], star[prev], main[i], star[i]],
      [star[i], main[i], half[i]],
      [star[i], half[i], main[next]],
      [main[i], half[i], lowHalf[i], lowMain[i]],
      [half[i], main[next], lowMain[next], lowHalf[i]],
      [culet, lower[prev], lowMain[i], lower[i]],
      [lowMain[i], lowHalf[i], lower[i]],
      [lowHalf[i], lowMain[next], lower[i]],
    );
  }
  return faces;
}

const round = (value: number) => Math.round(value * 1000) / 1000;

function shade(face: Point[], index: number, glimpse = false) {
  const points = face.map(view);
  const drawn = glimpse ? face.map(([x, , z]) => view([x * 0.5, 0.321, z * 0.5])) : points;
  const [a, b, c] = points;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const center = points.reduce((sum, p) => [sum[0] + p[0], sum[1] + p[1], sum[2] + p[2]], [0, 0, 0]);
  const middle = view([0, -0.2, 0]);
  const outward =
    normal[0] * (center[0] / points.length - middle[0]) +
    normal[1] * (center[1] / points.length - middle[1]) +
    normal[2] * (center[2] / points.length - middle[2]);
  const length = Math.hypot(normal[0], normal[1], normal[2]) * Math.sign(outward);
  normal = normal.map((n) => n / length);
  if (!glimpse && normal[2] <= 0) return undefined;

  const inside = glimpse || normal[1] > 0.1;
  const [lx, ly] = inside ? [-normal[0], -normal[1]] : normal;
  const jitter = ((Math.sin(index * 12.9898) * 43758.5453) % 1) * (inside ? 0.34 : 0.22);
  const light = `(${round(lx)} * var(--lx, 0.45) + ${round(ly)} * var(--ly, -0.7) + ${round(Math.abs(normal[2]) * 0.6)})`;
  const body = `color-mix(in oklab, #8c8ef8, #0b0924 clamp(0%, (${round(1.94 - jitter)} - ${light} * 1.8) * 100%, 97%))`;
  return {
    d: `M${drawn.map((p) => `${round(p[0])} ${round(p[1])}`).join(' ')}Z`,
    depth: glimpse ? 10 + center[2] / points.length : center[2] / points.length,
    tone: body,
    edge: `color-mix(in oklab, #c9c4ff 14%, ${body})`,
  };
}

const faces = cut();

const projected = faces.flat().map(view);
const xs = projected.map((p) => p[0]);
const ys = projected.map((p) => p[1]);
const left = Math.min(...xs) - 0.05;
const top = Math.min(...ys) - 0.05;
const width = Math.max(...xs) + 0.05 - left;
const height = Math.max(...ys) + 0.05 - top;
const floor = projected.reduce((low, p) => (p[1] > low[1] ? p : low));
const box = `${round(left)} ${round(top)} ${round(width)} ${round(height)}`;
const ratio = `${round(width)} / ${round(height)}`;
const contact = `${round(((floor[0] - left) / width) * 100)}%`;

const facets = faces
  .map((face, index) => shade(face, index))
  .filter((facet) => facet !== undefined)
  .sort((a, b) => a.depth - b.depth);

const glimpses = shade(faces[0], 0)
  ? faces
      .filter((face) => face.every((p) => p[1] < 0))
      .map((face, index) => shade(face, index + 7, true))
      .filter((facet) => facet !== undefined)
      .sort((a, b) => a.depth - b.depth)
  : [];

function cast(event: PointerEvent<SVGSVGElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  const { style } = event.currentTarget;
  style.setProperty('--lx', `${0.45 + ((event.clientX - rect.left) / rect.width - 0.5) * 0.9}`);
  style.setProperty('--ly', `${-0.7 + ((event.clientY - rect.top) / rect.height - 0.5) * 0.6}`);
}

function release(event: PointerEvent<SVGSVGElement>) {
  const { style } = event.currentTarget;
  style.removeProperty('--lx');
  style.removeProperty('--ly');
}

export default function Prism({ still = false }: { still?: boolean }) {
  return (
    <Stage role="img" aria-label="Prism — move over the stone to turn the light">
      <Scene ratio={ratio}>
        <Shadow contact={contact} />
        <Gem
          viewBox={box}
          onPointerMove={still ? undefined : cast}
          onPointerDown={still ? undefined : cast}
          onPointerLeave={release}
          onPointerCancel={release}
        >
          {facets.map((facet) => (
            <Facet key={facet.d} d={facet.d} tone={facet.tone} edge={facet.edge} />
          ))}
          {glimpses.map((facet) => (
            <Glimpse key={facet.d} d={facet.d} tone={facet.tone} edge={facet.edge} />
          ))}
        </Gem>
      </Scene>
    </Stage>
  );
}
