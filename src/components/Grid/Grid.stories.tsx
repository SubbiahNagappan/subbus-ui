import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Grid } from './Grid';
import { GridItem } from './GridItem';

/* ---------- demo-only helpers (not part of the library) ---------- */

// Tints of the accent tokens, so demo cells stay on-palette.
const palette = [15, 35, 55, 25, 45, 65].map(
  (pct) => `color-mix(in srgb, var(--color-accent) ${pct}%, var(--color-surface))`
);

const Cell = ({
  children,
  tone = 0,
  minHeight = 64,
}: {
  children: React.ReactNode;
  tone?: number;
  minHeight?: number;
}) => (
  <div
    style={{
      background: palette[tone % palette.length],
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--space-2)',
      padding: 'var(--space-3)',
      minHeight,
      height: '100%',
      boxSizing: 'border-box',
      fontFamily: 'var(--font-family-sans)',
      fontSize: 'var(--font-size-xs)',
      fontWeight: 'var(--font-weight-medium)',
      lineHeight: 'var(--line-height-snug)',
      color: 'var(--color-text)',
    }}
  >
    {children}
  </div>
);

const queries = [
  ['xl', '(min-width: 1280px)'],
  ['lg', '(min-width: 1024px)'],
  ['md', '(min-width: 768px)'],
  ['sm', '(min-width: 640px)'],
] as const;

const read = () => queries.find(([, q]) => window.matchMedia(q).matches)?.[0] ?? 'base';

const useBreakpoint = () => {
  const [bp, setBp] = React.useState(read);
  React.useEffect(() => {
    const update = () => setBp(read());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return bp;
};

const BreakpointBadge = () => (
  <p style={{ fontFamily: 'var(--font-family-sans)', fontSize: 'var(--font-size-xs)', margin: '0 0 var(--space-4)' }}>
    Active breakpoint: <strong>{useBreakpoint()}</strong> — resize the viewport (or use the
    Storybook viewport toolbar) to see items reflow.
  </p>
);

/* ---------- stories ---------- */

const meta = {
  title: 'Layout/Grid',
  component: Grid,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    columns: { control: 'number' },
    gap: { control: 'select', options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    rowGap: { control: 'select', options: [undefined, 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    columnGap: { control: 'select', options: [undefined, 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    alignItems: { control: 'select', options: ['stretch', 'start', 'center', 'end', 'baseline'] },
    autoRepeat: { control: 'inline-radio', options: ['fit', 'fill'] },
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Twelve columns by default; tweak `columns` and the gaps from the controls. */
export const Playground: Story = {
  args: { columns: 12, gap: 4 },
  render: (args) => (
    <Grid {...args}>
      {Array.from({ length: 12 }, (_, i) => (
        <GridItem key={i}>
          <Cell tone={i}>{i + 1}</Cell>
        </GridItem>
      ))}
    </Grid>
  ),
};

/**
 * `span` takes per-breakpoint values that cascade upward:
 * full width on phones, halves from `md`, thirds from `lg`, quarters from `xl`.
 */
export const ResponsiveSpans: Story = {
  render: () => (
    <>
      <BreakpointBadge />
      <Grid gap={{ base: 2, md: 4, lg: 6 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <GridItem key={i} span={{ base: 12, md: 6, lg: 4, xl: 3 }}>
            <Cell tone={i}>
              span=&#123;&#123; base: 12, md: 6, lg: 4, xl: 3 &#125;&#125;
            </Cell>
          </GridItem>
        ))}
      </Grid>
    </>
  ),
};

/** Responsive `columns`: 4 → 8 → 12 tracks, the common mobile/tablet/desktop setup. */
export const ResponsiveColumns: Story = {
  render: () => (
    <>
      <BreakpointBadge />
      <Grid columns={{ base: 4, md: 8, lg: 12 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <GridItem key={i}>
            <Cell tone={i}>{i + 1}</Cell>
          </GridItem>
        ))}
      </Grid>
    </>
  ),
};

/** `colStart` offsets and `rowSpan` for asymmetric, magazine-style layouts. */
export const Asymmetric: Story = {
  render: () => (
    <Grid gap={4} style={{ gridAutoRows: 'minmax(96px, auto)' }}>
      <GridItem span={{ base: 12, md: 8 }} rowSpan={{ base: 1, md: 2 }}>
        <Cell tone={0}>Feature — span 8, rowSpan 2 (md+)</Cell>
      </GridItem>
      <GridItem span={{ base: 12, md: 4 }}>
        <Cell tone={1}>Side A — span 4</Cell>
      </GridItem>
      <GridItem span={{ base: 12, md: 4 }}>
        <Cell tone={2}>Side B — span 4</Cell>
      </GridItem>
      <GridItem span={{ base: 12, md: 6 }} colStart={{ base: 'auto', md: 4 }}>
        <Cell tone={3}>Offset — colStart 4, span 6 (md+)</Cell>
      </GridItem>
      <GridItem span={{ base: 6, md: 3 }} colStart={{ base: 'auto', md: 1 }}>
        <Cell tone={4}>colStart 1, span 3</Cell>
      </GridItem>
      <GridItem span={{ base: 6, md: 3 }} colStart={{ base: 'auto', md: 10 }}>
        <Cell tone={5}>colStart 10, span 3</Cell>
      </GridItem>
      <GridItem span="full">
        <Cell tone={0}>span=&quot;full&quot; (1 / -1)</Cell>
      </GridItem>
    </Grid>
  ),
};

/**
 * `minItemWidth` switches to `repeat(auto-fit, minmax(…, 1fr))`: the number of
 * columns follows the container width, no breakpoints needed.
 */
export const AutoFitCards: Story = {
  args: { minItemWidth: '14rem', autoRepeat: 'fit', gap: 6 },
  render: (args) => (
    <Grid {...args}>
      {['Analytics', 'Billing', 'Customers', 'Deploys', 'Errors', 'Feature flags', 'Logs'].map(
        (title, i) => (
          <GridItem key={title}>
            <Cell tone={i} minHeight={120}>
              <strong>{title}</strong>
              <p style={{ margin: 'var(--space-2) 0 0', fontWeight: 'var(--font-weight-regular)' }}>
                Card {i + 1}. Switch <code>autoRepeat</code> to <code>fill</code> to keep empty
                tracks when there are few cards.
              </p>
            </Cell>
          </GridItem>
        )
      )}
    </Grid>
  ),
};

/** A Grid inside a GridItem gets its own tracks; outer placement does not leak in. */
export const NestedGrids: Story = {
  render: () => (
    <Grid gap={6}>
      <GridItem span={{ base: 12, lg: 8 }}>
        <Cell tone={0}>
          <div style={{ marginBottom: 'var(--space-3)' }}>Outer item — span 8 (lg+)</div>
          <Grid columns={6} gap={2}>
            <GridItem span={{ base: 6, sm: 3 }}>
              <Cell tone={1}>Inner 3/6</Cell>
            </GridItem>
            <GridItem span={{ base: 6, sm: 3 }}>
              <Cell tone={2}>Inner 3/6</Cell>
            </GridItem>
            <GridItem span={{ base: 3, sm: 2 }}>
              <Cell tone={3}>2/6</Cell>
            </GridItem>
            <GridItem span={{ base: 3, sm: 2 }}>
              <Cell tone={4}>2/6</Cell>
            </GridItem>
            <GridItem span={{ base: 6, sm: 2 }}>
              <Cell tone={5}>2/6</Cell>
            </GridItem>
          </Grid>
        </Cell>
      </GridItem>
      <GridItem span={{ base: 12, lg: 4 }}>
        <Cell tone={1}>
          <div style={{ marginBottom: 'var(--space-3)' }}>Outer item — span 4 (lg+)</div>
          <Grid minItemWidth="6rem" gap={2}>
            {['A', 'B', 'C', 'D'].map((label, i) => (
              <GridItem key={label}>
                <Cell tone={i + 2}>Auto-fit {label}</Cell>
              </GridItem>
            ))}
          </Grid>
        </Cell>
      </GridItem>
    </Grid>
  ),
};

/** A full page shell built from the same primitives. */
export const PageLayout: Story = {
  render: () => (
    <Grid as="main" gap={4} style={{ gridAutoRows: 'minmax(64px, auto)' }}>
      <GridItem as="header" span="full">
        <Cell tone={0}>Header</Cell>
      </GridItem>
      <GridItem as="nav" span={{ base: 12, md: 3, xl: 2 }}>
        <Cell tone={1} minHeight={160}>Sidebar</Cell>
      </GridItem>
      <GridItem as="section" span={{ base: 12, md: 9, xl: 7 }}>
        <Cell tone={2} minHeight={160}>Content</Cell>
      </GridItem>
      <GridItem as="aside" span={{ base: 12, md: 9, xl: 3 }} colStart={{ base: 'auto', md: 4, xl: 'auto' }}>
        <Cell tone={3}>Aside</Cell>
      </GridItem>
      <GridItem as="footer" span="full">
        <Cell tone={4}>Footer</Cell>
      </GridItem>
    </Grid>
  ),
};
