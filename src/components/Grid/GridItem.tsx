import React from 'react';
import styles from './Grid.module.scss';
import { BREAKPOINTS, Breakpoint, Responsive, resolveResponsive, toCssVars } from './responsive';

/** Columns to span; `'full'` spans the whole row, `'auto'` takes one track. */
export type GridSpan = number | 'full' | 'auto';
/** 1-based grid line to start at, or `'auto'` for normal placement. */
export type GridLine = number | 'auto';

export interface GridItemProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Columns to span. Responsive, mobile-first:
   * `span={{ base: 12, md: 6, lg: 4 }}`.
   * @default 'auto'
   */
  span?: Responsive<GridSpan>;
  /** Column line to start at, for offsets and asymmetric layouts. */
  colStart?: Responsive<GridLine>;
  /**
   * Rows to span.
   * @default 1
   */
  rowSpan?: Responsive<number>;
  /** Row line to start at. */
  rowStart?: Responsive<GridLine>;
  /**
   * Element to render.
   * @default 'div'
   */
  as?: keyof JSX.IntrinsicElements;
}

const gridColumn = (span: GridSpan, start: GridLine): string => {
  if (span === 'full') return '1 / -1';
  if (span === 'auto') return `${start} / auto`;
  return `${start} / span ${span}`;
};

const mapBreakpoints = (fn: (bp: Breakpoint) => string): Record<Breakpoint, string> =>
  Object.fromEntries(BREAKPOINTS.map((bp) => [bp, fn(bp)])) as Record<Breakpoint, string>;

export const GridItem = React.forwardRef<HTMLElement, GridItemProps>(
  (
    { span, colStart, rowSpan, rowStart, as = 'div', className, style, children, ...rest },
    ref
  ) => {
    const spans = resolveResponsive<GridSpan>(span, 'auto');
    const colStarts = resolveResponsive<GridLine>(colStart, 'auto');
    const rowSpans = resolveResponsive(rowSpan, 1);
    const rowStarts = resolveResponsive<GridLine>(rowStart, 'auto');

    // Every breakpoint variable is always written, so an item inside a nested
    // grid never inherits placement from an outer GridItem.
    const cssVars = {
      ...toCssVars('grid-item-col', mapBreakpoints((bp) => gridColumn(spans[bp], colStarts[bp]))),
      ...toCssVars(
        'grid-item-row',
        mapBreakpoints((bp) => `${rowStarts[bp]} / span ${rowSpans[bp]}`)
      ),
    } as React.CSSProperties;

    return React.createElement(
      as,
      {
        ...rest,
        ref,
        className: [styles.gridItem, className].filter(Boolean).join(' '),
        style: { ...cssVars, ...style },
      },
      children
    );
  }
);

GridItem.displayName = 'GridItem';
