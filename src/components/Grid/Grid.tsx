import React from 'react';
import styles from './Grid.module.scss';
import {
  Responsive,
  SpaceToken,
  resolveResponsive,
  spaceVar,
  toCssVars,
} from './responsive';

export interface GridProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Number of equal-width columns, or a raw `grid-template-columns` value
   * (e.g. `'240px 1fr'`). Responsive: `{ base: 4, md: 8, lg: 12 }`.
   * Ignored when `minItemWidth` is set.
   * @default 12
   */
  columns?: Responsive<number | string>;
  /**
   * Switches to an intrinsic auto layout: as many columns as fit, each at
   * least this wide (e.g. `'16rem'`). Items never overflow narrow containers.
   */
  minItemWidth?: string;
  /**
   * With `minItemWidth`: `fit` stretches items to fill the row, `fill` keeps
   * empty tracks so items stay the same width.
   * @default 'fit'
   */
  autoRepeat?: 'fit' | 'fill';
  /**
   * Row and column gap, as a spacing token (`--space-<n>`).
   * @default 4
   */
  gap?: Responsive<SpaceToken>;
  /** Row gap; overrides `gap` for rows. */
  rowGap?: Responsive<SpaceToken>;
  /** Column gap; overrides `gap` for columns. */
  columnGap?: Responsive<SpaceToken>;
  /** `align-items` for all cells. */
  alignItems?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  /** `justify-items` for all cells. */
  justifyItems?: 'start' | 'center' | 'end' | 'stretch';
  /**
   * Element to render.
   * @default 'div'
   */
  as?: keyof JSX.IntrinsicElements;
}

const columnsTemplate = (columns: number | string): string =>
  typeof columns === 'number' ? `repeat(${columns}, minmax(0, 1fr))` : columns;

export const Grid = React.forwardRef<HTMLElement, GridProps>(
  (
    {
      columns = 12,
      minItemWidth,
      autoRepeat = 'fit',
      gap = 4,
      rowGap,
      columnGap,
      alignItems,
      justifyItems,
      as = 'div',
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const template = minItemWidth
      ? resolveResponsive<string>(
          `repeat(auto-${autoRepeat}, minmax(min(${minItemWidth}, 100%), 1fr))`,
          ''
        )
      : (() => {
          const resolved = resolveResponsive<number | string>(columns, 12);
          return {
            base: columnsTemplate(resolved.base),
            sm: columnsTemplate(resolved.sm),
            md: columnsTemplate(resolved.md),
            lg: columnsTemplate(resolved.lg),
            xl: columnsTemplate(resolved.xl),
          };
        })();

    const gaps = resolveResponsive<SpaceToken>(gap, 4);
    const rows = resolveResponsive<SpaceToken | undefined>(rowGap, undefined);
    const cols = resolveResponsive<SpaceToken | undefined>(columnGap, undefined);
    const gapVars = (pick: typeof rows) => ({
      base: spaceVar(pick.base ?? gaps.base),
      sm: spaceVar(pick.sm ?? gaps.sm),
      md: spaceVar(pick.md ?? gaps.md),
      lg: spaceVar(pick.lg ?? gaps.lg),
      xl: spaceVar(pick.xl ?? gaps.xl),
    });

    const cssVars = {
      ...toCssVars('grid-cols', template),
      ...toCssVars('grid-row-gap', gapVars(rows)),
      ...toCssVars('grid-col-gap', gapVars(cols)),
    } as React.CSSProperties;

    return React.createElement(
      as,
      {
        ...rest,
        ref,
        className: [styles.grid, className].filter(Boolean).join(' '),
        style: { ...cssVars, alignItems, justifyItems, ...style },
      },
      children
    );
  }
);

Grid.displayName = 'Grid';
