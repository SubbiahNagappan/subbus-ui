import React from 'react';
import styles from './Carousel.module.scss';
import { TileContainer, TileContainerProps } from '../TileContainer';
import type { SpaceToken } from '../Grid/responsive';

/** TileContainer props applied to every tile in the carousel. */
export type CarouselTileProps = Pick<
  TileContainerProps,
  'border' | 'borderRadius' | 'padding' | 'paddingX' | 'paddingY' | 'height' | 'aspectRatio' | 'overflow'
>;

export interface CarouselProps
  extends CarouselTileProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** One tile per child; each is wrapped in a TileContainer. */
  children: React.ReactNode;
  /**
   * Number of fully visible tiles. With this many tiles or fewer, the
   * carousel does not scroll, shows no buttons and no peek.
   * @default 3
   */
  layout?: number;
  /**
   * Arrow buttons: `hover` shows them while the carousel is hovered or has
   * keyboard focus, `always` keeps them visible, `none` removes them
   * (swipe, trackpad and keyboard scrolling still work).
   * @default 'hover'
   */
  navigation?: 'hover' | 'always' | 'none';
  /**
   * Space between tiles, as a spacing token (`--space-<n>`).
   * @default 2 (8px)
   */
  spacing?: SpaceToken;
  /**
   * Partially show the next hidden tile.
   * `min`: 24px at an end, 12px each side in between.
   * `max`: 50% of a tile at an end, 25% each side in between.
   * Ignored when the carousel cannot scroll.
   * @default 'none'
   */
  peek?: 'none' | 'min' | 'max';
  /**
   * What the arrow buttons move by: a full `page` (`layout` tiles) or one `tile`.
   * @default 'page'
   */
  step?: 'page' | 'tile';
  /** Maximum width of the carousel; numbers are px. */
  maxWidth?: number | string;
  /** Accessible label for the previous button. @default 'Previous' */
  previousLabel?: string;
  /** Accessible label for the next button. @default 'Next' */
  nextLabel?: string;
}

const peekClass = {
  none: styles.carouselPeekNone,
  min: styles.carouselPeekMin,
  max: styles.carouselPeekMax,
};

const Chevron = ({ direction }: { direction: 'left' | 'right' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={styles.carouselIcon}>
    <path
      d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Carousel = React.forwardRef<HTMLDivElement, CarouselProps>(
  (
    {
      children,
      layout: layoutProp = 3,
      navigation = 'hover',
      spacing = 2,
      peek = 'none',
      step = 'page',
      maxWidth,
      previousLabel = 'Previous',
      nextLabel = 'Next',
      border,
      borderRadius,
      padding,
      paddingX,
      paddingY,
      height,
      aspectRatio,
      overflow,
      className,
      style,
      ...rest
    },
    ref
  ) => {
    const layout = Math.max(1, Math.floor(layoutProp));
    const tiles = React.Children.toArray(children);
    const scrollable = tiles.length > layout;
    const effectivePeek = scrollable ? peek : 'none';

    const trackRef = React.useRef<HTMLDivElement>(null);
    const prevRef = React.useRef<HTMLButtonElement>(null);
    const nextRef = React.useRef<HTMLButtonElement>(null);
    const trackId = React.useId();
    const [canPrev, setCanPrev] = React.useState(false);
    const [canNext, setCanNext] = React.useState(false);

    const updateEdges = React.useCallback(() => {
      const track = trackRef.current;
      if (!track || !scrollable) {
        setCanPrev(false);
        setCanNext(false);
        return;
      }
      const max = track.scrollWidth - track.clientWidth;
      // 1px tolerance for sub-pixel scroll positions.
      const nextCanPrev = track.scrollLeft > 1;
      const nextCanNext = track.scrollLeft < max - 1;

      // A button that is about to hide (at an end) would drop keyboard focus
      // to the page; hand focus to the opposite button first.
      const active = document.activeElement;
      if (!nextCanPrev && active && active === prevRef.current) nextRef.current?.focus();
      if (!nextCanNext && active && active === nextRef.current) prevRef.current?.focus();

      setCanPrev(nextCanPrev);
      setCanNext(nextCanNext);
    }, [scrollable]);

    React.useEffect(() => {
      updateEdges();
      const track = trackRef.current;
      if (!track || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(updateEdges);
      observer.observe(track);
      return () => observer.disconnect();
    }, [updateEdges, tiles.length, layout, effectivePeek, spacing]);

    const scrollByStep = (direction: -1 | 1) => {
      const track = trackRef.current;
      const tileEls = track?.children;
      if (!track || !tileEls || tileEls.length < 2) return;

      const first = tileEls[0] as HTMLElement;
      const tileWidth = first.offsetWidth;
      const stride = (tileEls[1] as HTMLElement).offsetLeft - first.offsetLeft;
      const gap = stride - tileWidth;
      // Offset of the leading full tile from the left edge when both sides peek.
      const inset = Math.max(0, (track.clientWidth - layout * tileWidth - (layout - 1) * gap) / 2);

      const lead = Math.round((track.scrollLeft + inset) / stride);
      const count = step === 'page' ? layout : 1;
      const target = Math.min(Math.max(lead + direction * count, 0), tileEls.length - 1);
      const max = track.scrollWidth - track.clientWidth;
      const left = Math.min(Math.max(target * stride - inset, 0), max);

      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    const rootClasses = [
      styles.carousel,
      navigation === 'always' ? styles.carouselNavAlways : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const trackClasses = [
      styles.carouselTrack,
      peekClass[effectivePeek],
      scrollable ? styles.carouselScrollable : '',
    ]
      .filter(Boolean)
      .join(' ');

    const rootStyle = {
      '--carousel-layout': layout,
      '--carousel-gap': `var(--space-${spacing})`,
      maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth,
      ...style,
    } as React.CSSProperties;

    const showButtons = scrollable && navigation !== 'none';

    return (
      <div
        {...rest}
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        className={rootClasses}
        style={rootStyle}
      >
        <div
          ref={trackRef}
          id={trackId}
          className={trackClasses}
          onScroll={updateEdges}
          tabIndex={scrollable ? 0 : undefined}
        >
          {tiles.map((child, index) => (
            <TileContainer
              key={React.isValidElement(child) && child.key != null ? child.key : index}
              className={styles.carouselTile}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${tiles.length}`}
              border={border}
              borderRadius={borderRadius}
              padding={padding}
              paddingX={paddingX}
              paddingY={paddingY}
              height={height}
              aspectRatio={aspectRatio}
              overflow={overflow}
            >
              {child}
            </TileContainer>
          ))}
        </div>

        {showButtons && canPrev && (
          <button
            ref={prevRef}
            type="button"
            className={`${styles.carouselButton} ${styles.carouselButtonPrev}`}
            aria-label={previousLabel}
            aria-controls={trackId}
            onClick={() => scrollByStep(-1)}
          >
            <Chevron direction="left" />
          </button>
        )}
        {showButtons && canNext && (
          <button
            ref={nextRef}
            type="button"
            className={`${styles.carouselButton} ${styles.carouselButtonNext}`}
            aria-label={nextLabel}
            aria-controls={trackId}
            onClick={() => scrollByStep(1)}
          >
            <Chevron direction="right" />
          </button>
        )}
      </div>
    );
  }
);

Carousel.displayName = 'Carousel';
