import React from 'react';
import styles from './Modal.module.scss';
import { BREAKPOINTS, Breakpoint, Responsive, resolveResponsive, toCssVars } from '../Grid/responsive';

/** Why the modal asked to close. */
export type ModalCloseReason = 'escape' | 'backdrop' | 'closeButton' | 'dialog';

export interface ModalProps extends Omit<React.HTMLAttributes<HTMLDialogElement>, 'title'> {
  /** Whether the modal is shown. The modal is controlled: update this from `onClose`. */
  open: boolean;
  /**
   * Called when the user asks to close the modal (Escape, backdrop click, the
   * close button, or a `<form method="dialog">` inside it).
   */
  onClose?: (reason: ModalCloseReason) => void;
  /** Heading shown in the header; also labels the dialog for assistive tech. */
  title?: React.ReactNode;
  /** Content of the footer row, typically action buttons. */
  footer?: React.ReactNode;
  /**
   * Width; numbers are px, strings are any CSS length (`'50vw'`, `'40rem'`).
   * Never exceeds the viewport. Responsive: `{ base: '100%', md: 640 }`.
   * @default 560
   */
  width?: Responsive<number | string>;
  /**
   * Height; numbers are px. `'auto'` fits the content. Never exceeds the
   * viewport; the body scrolls when content is taller. Responsive.
   * @default 'auto'
   */
  height?: Responsive<number | string>;
  /** @default true */
  closeOnBackdropClick?: boolean;
  /** @default true */
  closeOnEscape?: boolean;
  /** @default true */
  showCloseButton?: boolean;
  /** Accessible label for the close button. @default 'Close' */
  closeLabel?: string;
}

const toLength = (value: number | string): string =>
  typeof value === 'number' ? `${value}px` : value;

const mapBreakpoints = (fn: (bp: Breakpoint) => string): Record<Breakpoint, string> =>
  Object.fromEntries(BREAKPOINTS.map((bp) => [bp, fn(bp)])) as Record<Breakpoint, string>;

/**
 * A modal dialog built on the native `<dialog>` element, which provides the
 * top layer, focus containment and inert background.
 */
export const Modal = React.forwardRef<HTMLDialogElement, ModalProps>(
  (
    {
      open,
      onClose,
      title,
      footer,
      width = 560,
      height = 'auto',
      closeOnBackdropClick = true,
      closeOnEscape = true,
      showCloseButton = true,
      closeLabel = 'Close',
      className,
      style,
      children,
      onMouseDown,
      onClick,
      ...rest
    },
    ref
  ) => {
    const dialogRef = React.useRef<HTMLDialogElement>(null);
    React.useImperativeHandle(ref, () => dialogRef.current as HTMLDialogElement);

    const titleId = React.useId();
    const pressStartedOnBackdrop = React.useRef(false);

    // Latest props for the native event listeners below.
    const latest = React.useRef({ open, onClose, closeOnEscape });
    latest.current = { open, onClose, closeOnEscape };

    React.useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return undefined;
      if (open && !dialog.open) dialog.showModal();
      if (!open && dialog.open) dialog.close();
      if (!open) return undefined;

      const { overflow } = document.body.style;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = overflow;
      };
    }, [open]);

    // Close a still-open dialog on unmount so it leaves the top layer.
    React.useEffect(() => () => dialogRef.current?.close(), []);

    React.useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return undefined;

      // Escape: keep the dialog open and let the parent decide.
      const handleCancel = (event: Event) => {
        event.preventDefault();
        if (latest.current.closeOnEscape) latest.current.onClose?.('escape');
      };
      // Closed natively (e.g. `<form method="dialog">`) while `open` is still true.
      const handleClose = () => {
        if (latest.current.open) latest.current.onClose?.('dialog');
      };

      dialog.addEventListener('cancel', handleCancel);
      dialog.addEventListener('close', handleClose);
      return () => {
        dialog.removeEventListener('cancel', handleCancel);
        dialog.removeEventListener('close', handleClose);
      };
    }, []);

    // The header, body and footer cover the whole dialog box, so a press whose
    // target is the dialog itself landed on the backdrop. Both mousedown and
    // click must be there, so a drag that ends outside doesn't close it.
    const handleMouseDown = (event: React.MouseEvent<HTMLDialogElement>) => {
      pressStartedOnBackdrop.current = event.target === event.currentTarget;
      onMouseDown?.(event);
    };
    const handleClick = (event: React.MouseEvent<HTMLDialogElement>) => {
      if (
        closeOnBackdropClick &&
        pressStartedOnBackdrop.current &&
        event.target === event.currentTarget
      ) {
        onClose?.('backdrop');
      }
      pressStartedOnBackdrop.current = false;
      onClick?.(event);
    };

    const widths = resolveResponsive<number | string>(width, 560);
    const heights = resolveResponsive<number | string>(height, 'auto');
    const cssVars = {
      ...toCssVars('modal-width', mapBreakpoints((bp) => toLength(widths[bp]))),
      ...toCssVars('modal-height', mapBreakpoints((bp) => toLength(heights[bp]))),
    } as React.CSSProperties;

    const hasHeader = title !== undefined || showCloseButton;
    const classes = [styles.modal, className].filter(Boolean).join(' ');

    return (
      <dialog
        {...rest}
        ref={dialogRef}
        className={classes}
        style={{ ...cssVars, ...style }}
        aria-labelledby={title !== undefined ? titleId : rest['aria-labelledby']}
        onMouseDown={handleMouseDown}
        onClick={handleClick}
      >
        {hasHeader && (
          <header className={styles.modalHeader}>
            {title !== undefined && (
              <h2 id={titleId} className={styles.modalTitle}>
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                type="button"
                className={styles.modalCloseButton}
                aria-label={closeLabel}
                onClick={() => onClose?.('closeButton')}
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </header>
        )}
        <div className={styles.modalBody}>{children}</div>
        {footer !== undefined && <footer className={styles.modalFooter}>{footer}</footer>}
      </dialog>
    );
  }
);

Modal.displayName = 'Modal';
