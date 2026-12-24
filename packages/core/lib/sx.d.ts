import type { Register } from '@plumeria/core';
import type { Style } from '#types';

type StyleProp = Register extends { styleProp: infer P extends string }
  ? P
  : 'sx';

type StyleAttributes = { [K in StyleProp]?: Style };

declare global {
  namespace React {
    interface HTMLAttributes<T> extends StyleAttributes {}
    interface SVGAttributes<T> extends StyleAttributes {}
  }
}
