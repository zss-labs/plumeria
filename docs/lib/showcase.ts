import type { ComponentType } from 'react';

type Author = { name: string; url: string };

export type ShowcaseItem =
  | { kind: 'link'; title: string; url: string; image: string; author?: Author }
  | { kind: 'css'; title: string; slug: string; author?: Author };

export const showcase: ShowcaseItem[] = [{ kind: 'css', title: 'Orbit', slug: 'orbit' }];

const works = import.meta.glob<ComponentType>('../content/showcase/*.tsx', { import: 'default', eager: true });

export const workOf = (slug: string): ComponentType | undefined => works[`../content/showcase/${slug}.tsx`];

export const cssWorks = showcase.filter((item) => item.kind === 'css');
