import type { ComponentType } from 'react';

type Author = { name: string; url: string };

export type ShowcaseItem =
  | { kind: 'link'; title: string; url: string; image: string; author?: Author; light?: boolean }
  | { kind: 'css'; title: string; slug: string; author?: Author; light?: boolean };

const anionix: Author = { name: 'Anionix', url: 'https://github.com/Anionix' };

export const showcase: ShowcaseItem[] = [
  { kind: 'css', title: 'Orbit', slug: 'orbit' },
  { kind: 'css', title: 'Prism', slug: 'prism' },
  { kind: 'css', title: 'Alpine', slug: 'alpine' },
  { kind: 'css', title: 'Alpine Classic', slug: 'alpine-classic', light: true },
  {
    kind: 'link',
    title: 'Lumenia',
    url: 'https://lumenia-planet-museum.vercel.app/compare/css/',
    image: '/showcase/lumenia.avif',
    author: anionix,
  },
  { kind: 'css', title: 'Lumenia Torus', slug: 'lumenia-torus', author: anionix },
  { kind: 'css', title: 'Lumenia Ribbons', slug: 'lumenia-ribbons', author: anionix },
  { kind: 'css', title: 'Lumenia Rings', slug: 'lumenia-rings', author: anionix },
  { kind: 'css', title: 'Bloom', slug: 'bloom', author: anionix },
  { kind: 'css', title: 'Phi', slug: 'phi', author: anionix },
  { kind: 'css', title: 'Sierpinski', slug: 'sierpinski', author: anionix },
  { kind: 'css', title: 'Lissajous', slug: 'lissajous', author: anionix },
  { kind: 'css', title: 'Moiré', slug: 'moire', author: anionix },
  { kind: 'css', title: 'Trail', slug: 'trail', author: anionix },
  { kind: 'css', title: 'Cubes', slug: 'cubes', author: anionix },
  { kind: 'css', title: 'Tree', slug: 'tree', author: anionix },
  { kind: 'css', title: 'Ident', slug: 'ident', author: anionix },
  { kind: 'css', title: 'Tessellation', slug: 'tessellation', author: anionix },
  { kind: 'css', title: 'Bitmap', slug: 'bitmap', author: anionix },
  { kind: 'css', title: 'Tunnel', slug: 'tunnel', author: anionix },
  { kind: 'css', title: 'Truchet', slug: 'truchet', author: anionix },
  { kind: 'css', title: 'Extrude', slug: 'extrude', author: anionix },
  { kind: 'css', title: 'Ripple', slug: 'ripple', author: anionix },
  { kind: 'css', title: 'Fan', slug: 'fan', author: anionix },
];

type Work = ComponentType<{ still?: boolean }>;

const root = '../content/showcase/';

const works = import.meta.glob<Work>('../content/showcase/**/*.tsx', { import: 'default', eager: true });

export const pathOf = (slug: string): string | undefined =>
  Object.keys(works)
    .find((key) => key.endsWith(`/${slug}.tsx`))
    ?.slice(root.length);

export const workOf = (slug: string): Work | undefined => {
  const path = pathOf(slug);
  return path ? works[root + path] : undefined;
};

export const cssWorks = showcase.filter((item) => item.kind === 'css');
