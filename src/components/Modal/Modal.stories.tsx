import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Modal } from './Modal';
import type { ModalProps } from './Modal';
import { Button } from '../Button';

const text: CSSProperties = {
  fontFamily: 'var(--font-family-sans)',
  fontSize: 'var(--font-size-md)',
  lineHeight: 'var(--line-height-normal)',
  color: 'var(--color-text)',
  margin: 0,
};

const meta = {
  title: 'Overlay/Modal',
  component: Modal,
  tags: ['autodocs'],
  argTypes: {
    width: { control: 'text' },
    height: { control: 'text' },
    open: { control: false },
  },
  args: {
    open: false,
    title: 'Modal title',
    width: 560,
    height: 'auto',
    closeOnBackdropClick: true,
    closeOnEscape: true,
    showCloseButton: true,
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens the modal from a button; the story keeps `open` in state. */
const Demo = ({
  trigger = 'Open modal',
  withFooter = true,
  ...args
}: Omit<ModalProps, 'open'> & { trigger?: string; withFooter?: boolean }) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button label={trigger} onClick={() => setOpen(true)} />
      <Modal
        {...args}
        open={open}
        onClose={(reason) => {
          args.onClose?.(reason);
          close();
        }}
        footer={
          withFooter ? (
            <>
              <Button label="Cancel" variant="secondary" onClick={close} />
              <Button label="Confirm" onClick={close} />
            </>
          ) : undefined
        }
      />
    </>
  );
};

export const Default: Story = {
  args: {
    children: <p style={text}>Press Escape, click the backdrop or use a button to close.</p>,
  },
  render: (args) => <Demo {...args} />,
};

/** `width` and `height` take px numbers or any CSS length. Both are capped at the viewport. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gridAutoFlow: 'column', justifyContent: 'start', gap: 'var(--space-3)' }}>
      <Demo trigger="360 × auto" title="Small" width={360}>
        <p style={text}>width=360</p>
      </Demo>
      <Demo trigger="720 × 480" title="Fixed size" width={720} height={480}>
        <p style={text}>width=720 height=480</p>
      </Demo>
      <Demo trigger="80vw × 80vh" title="Viewport units" width="80vw" height="80vh">
        <p style={text}>width=&quot;80vw&quot; height=&quot;80vh&quot;</p>
      </Demo>
      <Demo trigger="Full screen" title="Full screen" width="100vw" height="100dvh">
        <p style={text}>Capped to the viewport minus a --space-4 margin.</p>
      </Demo>
    </div>
  ),
};

/** Per-breakpoint sizes: full width on phones, fixed from `md` up. */
export const Responsive: Story = {
  args: {
    width: { base: '100vw', md: 640, xl: 880 },
    height: { base: '100dvh', md: 'auto' },
    children: (
      <p style={text}>
        width=&#123;&#123; base: &apos;100vw&apos;, md: 640, xl: 880 &#125;&#125; height=&#123;&#123; base:
        &apos;100dvh&apos;, md: &apos;auto&apos; &#125;&#125;
      </p>
    ),
  },
  render: (args) => <Demo {...args} />,
};

/** With a fixed height, the header and footer stay put and the body scrolls. */
export const ScrollingContent: Story = {
  args: {
    height: 400,
    children: (
      <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {Array.from({ length: 20 }, (_, i) => (
          <p key={i} style={text}>
            Paragraph {i + 1}. Long content scrolls inside the body.
          </p>
        ))}
      </div>
    ),
  },
  render: (args) => <Demo {...args} />,
};

/** Only the footer buttons close it. */
export const Blocking: Story = {
  args: {
    title: 'Unsaved changes',
    closeOnBackdropClick: false,
    closeOnEscape: false,
    showCloseButton: false,
    width: 420,
    children: <p style={text}>Discard your changes?</p>,
  },
  render: (args) => <Demo {...args} />,
};
