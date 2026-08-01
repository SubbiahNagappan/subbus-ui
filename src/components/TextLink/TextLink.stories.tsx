import type { Meta, StoryObj } from '@storybook/react';
import { TextLink } from './TextLink';

const meta = {
  title: 'Components/TextLink',
  component: TextLink,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    target: {
      control: 'select',
      options: ['_self', '_blank', '_parent', '_top'],
    },
    underline: {
      control: 'boolean',
    },
    disabled: {
      control: 'boolean',
    },
    onClick: { action: 'clicked' },
  },
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Read more',
    href: 'https://example.com',
    target: '_blank',
    underline: true,
  },
};

export const WithoutUnderline: Story = {
  args: {
    label: 'Learn more',
    href: '#',
    underline: false,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Unavailable',
    href: '#',
    disabled: true,
  },
};
