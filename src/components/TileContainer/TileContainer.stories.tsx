import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TileContainer } from './TileContainer';
import { Grid, GridItem } from '../Grid';

const text: CSSProperties = {
  fontFamily: 'var(--font-family-sans)',
  fontSize: 'var(--font-size-sm)',
  lineHeight: 'var(--line-height-normal)',
  color: 'var(--color-text)',
  margin: 0,
};
const spaceOptions = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16];

const meta = {
  title: 'Layout/TileContainer',
  component: TileContainer,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    border: { control: 'object' },
    borderRadius: { control: 'select', options: ['none', 'sm', 'md', 'lg', 'xl', 'full'] },
    padding: { control: 'select', options: spaceOptions },
    paddingX: { control: 'select', options: [undefined, ...spaceOptions] },
    paddingY: { control: 'select', options: [undefined, ...spaceOptions] },
    height: { control: 'text' },
    aspectRatio: { control: 'text' },
    overflow: { control: 'inline-radio', options: ['visible', 'hidden', 'auto'] },
  },
  args: {
    children: <p style={text}>Tile content</p>,
  },
} satisfies Meta<typeof TileContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { border: true, borderRadius: 'md', padding: 4 },
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <TileContainer {...args} />
    </div>
  ),
};

/** `border` accepts `true`, `false`, or `{ width, style, color }`. */
export const Borders: Story = {
  render: () => (
    <Grid minItemWidth="12rem" gap={4}>
      <TileContainer>
        <p style={text}>border (default)</p>
      </TileContainer>
      <TileContainer border={{ width: 2, color: 'var(--color-primary)' }}>
        <p style={text}>2px --color-primary</p>
      </TileContainer>
      <TileContainer border={{ style: 'dashed', color: 'var(--color-accent)' }}>
        <p style={text}>dashed</p>
      </TileContainer>
      <TileContainer border={false} style={{ background: 'var(--color-accent-subtle)' }}>
        <p style={text}>border=false</p>
      </TileContainer>
    </Grid>
  ),
};

export const Radii: Story = {
  render: () => (
    <Grid minItemWidth="8rem" gap={4}>
      {(['none', 'sm', 'md', 'lg', 'xl', 'full', '24px 0'] as const).map((r) => (
        <TileContainer key={r} borderRadius={r} aspectRatio={1}>
          <p style={text}>{r}</p>
        </TileContainer>
      ))}
    </Grid>
  ),
};

/** `padding` uses spacing tokens; `paddingX` / `paddingY` override one axis. */
export const Padding: Story = {
  render: () => (
    <Grid minItemWidth="12rem" gap={4}>
      <TileContainer padding={2}>
        <p style={text}>padding=2</p>
      </TileContainer>
      <TileContainer padding={8}>
        <p style={text}>padding=8</p>
      </TileContainer>
      <TileContainer paddingX={8} paddingY={2}>
        <p style={text}>paddingX=8 paddingY=2</p>
      </TileContainer>
      <TileContainer padding={{ base: 2, md: 6, lg: 10 }}>
        <p style={text}>padding=&#123;&#123; base: 2, md: 6, lg: 10 &#125;&#125;</p>
      </TileContainer>
    </Grid>
  ),
};

/** Fixed `height` (numbers are px) or `aspectRatio`, both responsive. */
export const HeightAndAspectRatio: Story = {
  render: () => (
    <Grid minItemWidth="14rem" gap={4}>
      <TileContainer height={120}>
        <p style={text}>height=120</p>
      </TileContainer>
      <TileContainer height={{ base: 96, md: 200 }}>
        <p style={text}>height=&#123;&#123; base: 96, md: 200 &#125;&#125;</p>
      </TileContainer>
      <TileContainer aspectRatio={1}>
        <p style={text}>aspectRatio=1</p>
      </TileContainer>
      <TileContainer aspectRatio="16 / 9">
        <p style={text}>aspectRatio=&quot;16 / 9&quot;</p>
      </TileContainer>
      <TileContainer aspectRatio={{ base: 1, md: '4 / 3', xl: '21 / 9' }}>
        <p style={text}>aspectRatio=&#123;&#123; base: 1, md: &apos;4 / 3&apos;, xl: &apos;21 / 9&apos; &#125;&#125;</p>
      </TileContainer>
    </Grid>
  ),
};

/** Tiles as Grid cells: a dashboard of mixed sizes. */
export const InGrid: Story = {
  render: () => (
    <Grid gap={4}>
      <GridItem span={{ base: 12, md: 8 }} rowSpan={{ base: 1, md: 2 }}>
        <TileContainer borderRadius="lg" padding={6} style={{ height: '100%' }}>
          <p style={text}>
            <strong>Revenue</strong>
          </p>
        </TileContainer>
      </GridItem>
      {['Users', 'Churn', 'NPS', 'Tickets'].map((title) => (
        <GridItem key={title} span={{ base: 6, md: 4, lg: 2 }}>
          <TileContainer borderRadius="lg" aspectRatio={1}>
            <p style={text}>
              <strong>{title}</strong>
            </p>
          </TileContainer>
        </GridItem>
      ))}
    </Grid>
  ),
};
