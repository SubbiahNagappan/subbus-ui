import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Carousel } from './Carousel';

const title: CSSProperties = {
  margin: 0,
  fontFamily: 'var(--font-family-sans)',
  fontSize: 'var(--font-size-lg)',
  fontWeight: 'var(--font-weight-semibold)' as CSSProperties['fontWeight'],
  lineHeight: 'var(--line-height-tight)',
  color: 'var(--color-text)',
};

const body: CSSProperties = {
  margin: 'var(--space-2) 0 0',
  fontFamily: 'var(--font-family-sans)',
  fontSize: 'var(--font-size-sm)',
  lineHeight: 'var(--line-height-normal)',
  color: 'var(--color-text)',
};

const makeTiles = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <div key={i}>
      <p style={title}>Tile {i + 1}</p>
      <p style={body}>of {count}</p>
    </div>
  ));

const spaceOptions = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16];

const meta = {
  title: 'Components/Carousel',
  component: Carousel,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    layout: { control: { type: 'number', min: 1, max: 6 } },
    navigation: { control: 'inline-radio', options: ['hover', 'always', 'none'] },
    peek: { control: 'inline-radio', options: ['none', 'min', 'max'] },
    step: { control: 'inline-radio', options: ['page', 'tile'] },
    spacing: { control: 'select', options: spaceOptions },
    maxWidth: { control: 'text' },
    borderRadius: { control: 'select', options: ['none', 'sm', 'md', 'lg', 'xl'] },
    padding: { control: 'select', options: spaceOptions },
    height: { control: 'text' },
    aspectRatio: { control: 'text' },
    children: { control: false },
  },
  args: {
    'aria-label': 'Example carousel',
    layout: 3,
    navigation: 'hover',
    peek: 'none',
    step: 'page',
    spacing: 2,
    aspectRatio: '4 / 3',
    children: makeTiles(8),
  },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hover to reveal the arrows. The left arrow stays hidden at the start, the right one at the end. */
export const Default: Story = {};

/** 24px of the next tile at an end; about 12px on each side in between. */
export const PeekMin: Story = {
  args: { peek: 'min' },
};

/** Half of the next tile at an end; about a quarter on each side in between. */
export const PeekMax: Story = {
  args: { peek: 'max' },
};

export const NavigationAlwaysVisible: Story = {
  args: { navigation: 'always' },
};

/** Arrows step one tile instead of a full page. */
export const StepByTile: Story = {
  args: { step: 'tile', navigation: 'always', peek: 'min' },
};

/** With `layout` tiles or fewer: no scrolling, no arrows and no peek, even with `peek="max"`. */
export const NotScrollable: Story = {
  args: { peek: 'max', navigation: 'always', children: makeTiles(3) },
};

export const FourUpWithWideSpacing: Story = {
  args: { layout: 4, spacing: 6, peek: 'min', children: makeTiles(10) },
};

/** `maxWidth` caps the carousel; tile widths follow the capped width. */
export const MaxWidth: Story = {
  args: { maxWidth: 640, layout: 2, peek: 'max' },
};

/** TileContainer props (border, radius, padding, height) apply to every tile. */
export const TileStyling: Story = {
  args: {
    border: { width: 2, color: 'var(--color-accent)' },
    borderRadius: 'xl',
    padding: 6,
    aspectRatio: undefined,
    height: 180,
    peek: 'min',
  },
};
