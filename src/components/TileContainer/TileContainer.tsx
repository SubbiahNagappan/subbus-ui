import React from 'react';
import styles from './TileContainer.module.scss';
import {
  BREAKPOINTS,
  Breakpoint,
  Responsive,
  SpaceToken,
  resolveResponsive,
  spaceVar,
  toCssVars,
} from '../Grid/responsive';

export interface TileBorder {
  /** Border width; numbers are px. @default 1 */
  width?: number | string;
  /** @default 'solid' */
  style?: 'solid' | 'dashed' | 'dotted' | 'double';
  /** Any CSS color, ideally a token such as `'var(--color-accent)'`. @default `--color-border` */
  color?: string;
}

/** Named radii map to spacing tokens; any other string is used as-is. */
export type TileRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full' | (string & NonNullable<unknown>);

export interface TileContainerProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * `true` for the default 1px solid border, `false` for none, or an object
   * to configure width, style and color.
   * @default true
   */
  border?: boolean | TileBorder;
  /**
   * Corner radius: `sm` | `md` | `lg` | `xl` (= `--space-1` … `--space-4`),
   * `none`, `full` (pill/circle), or any CSS length.
   * @default 'md'
   */
  borderRadius?: TileRadius;
  /**
   * Inner padding as a spacing token (`--space-<n>`). Responsive.
   * @default 4
   */
  padding?: Responsive<SpaceToken>;
  /** Horizontal padding; overrides `padding` left/right. Responsive. */
  paddingX?: Responsive<SpaceToken>;
  /** Vertical padding; overrides `padding` top/bottom. Responsive. */
  paddingY?: Responsive<SpaceToken>;
  /**
   * Fixed height; numbers are px. Takes precedence over `aspectRatio`. Responsive.
   * @default 'auto'
   */
  height?: Responsive<number | string>;
  /**
   * Width-to-height ratio, e.g. `1`, `'16 / 9'`, `'4/3'`. Responsive:
   * `{ base: 1, md: '16 / 9' }`. Content taller than the ratio grows the tile
   * unless `overflow` is `hidden` or `auto`.
   */
  aspectRatio?: Responsive<number | string>;
  /** @default 'visible' */
  overflow?: 'visible' | 'hidden' | 'auto';
  /**
   * Element to render.
   * @default 'div'
   */
  as?: keyof JSX.IntrinsicElements;
}

const RADII: Record<string, string> = {
  none: '0',
  sm: 'var(--space-1)',
  md: 'var(--space-2)',
  lg: 'var(--space-3)',
  xl: 'var(--space-4)',
  full: '9999px',
};

const toLength = (value: number | string): string =>
  typeof value === 'number' ? `${value}px` : value;

const mapBreakpoints = (fn: (bp: Breakpoint) => string): Record<Breakpoint, string> =>
  Object.fromEntries(BREAKPOINTS.map((bp) => [bp, fn(bp)])) as Record<Breakpoint, string>;

export const TileContainer = React.forwardRef<HTMLElement, TileContainerProps>(
  (
    {
      border = true,
      borderRadius = 'md',
      padding = 4,
      paddingX,
      paddingY,
      height,
      aspectRatio,
      overflow = 'visible',
      as = 'div',
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const pad = resolveResponsive<SpaceToken>(padding, 4);
    const padX = resolveResponsive<SpaceToken | undefined>(paddingX, undefined);
    const padY = resolveResponsive<SpaceToken | undefined>(paddingY, undefined);
    const heights = resolveResponsive<number | string>(height, 'auto');
    const ratios = resolveResponsive<number | string>(aspectRatio, 'auto');

    const borderVars: Record<string, string> = {};
    if (typeof border === 'object') {
      if (border.width !== undefined) borderVars['--tile-border-width'] = toLength(border.width);
      if (border.style) borderVars['--tile-border-style'] = border.style;
      if (border.color) borderVars['--tile-border-color'] = border.color;
    }

    // Every breakpoint variable is always written, so a nested tile never
    // inherits sizing from an outer one.
    const cssVars = {
      ...borderVars,
      '--tile-radius': RADII[borderRadius] ?? borderRadius,
      '--tile-overflow': overflow,
      ...toCssVars('tile-pad-x', mapBreakpoints((bp) => spaceVar(padX[bp] ?? pad[bp]))),
      ...toCssVars('tile-pad-y', mapBreakpoints((bp) => spaceVar(padY[bp] ?? pad[bp]))),
      ...toCssVars('tile-height', mapBreakpoints((bp) => toLength(heights[bp]))),
      ...toCssVars('tile-ratio', mapBreakpoints((bp) => String(ratios[bp]))),
    } as React.CSSProperties;

    const classes = [styles.tileContainer, border === false ? styles.tileContainerNoBorder : '', className]
      .filter(Boolean)
      .join(' ');

    return React.createElement(
      as,
      { ...rest, ref, className: classes, style: { ...cssVars, ...style } },
      children
    );
  }
);

TileContainer.displayName = 'TileContainer';
