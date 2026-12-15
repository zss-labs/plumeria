import type { ComponentType } from 'react';

type Author = { name: string; url: string };

export type ShowcaseItem =
  | { kind: 'link'; title: string; url: string; image: string; author?: Author; light?: boolean }
  | { kind: 'css'; title: string; slug: string; author?: Author; light?: boolean };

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
    author: { name: 'Anionix', url: 'https://github.com/Anionix' },
  },
];

type Work = ComponentType<{ still?: boolean }>;

const works = import.meta.glob<Work>('../content/showcase/*.tsx', { import: 'default', eager: true });

export const workOf = (slug: string): Work | undefined => works[`../content/showcase/${slug}.tsx`];

export const cssWorks = showcase.filter((item) => item.kind === 'css');
