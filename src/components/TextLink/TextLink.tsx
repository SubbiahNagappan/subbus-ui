import React from 'react';
import styles from './TextLink.module.scss';

export interface TextLinkProps {
  /**
   * The link label
   */
  label: string;
  /**
   * URL for the link
   */
  href?: string;
  /**
   * Link target attribute
   */
  target?: '_self' | '_blank' | '_parent' | '_top';
  /**
   * Whether to show underline
   */
  underline?: boolean;
  /**
   * Whether the link is disabled
   */
  disabled?: boolean;
  /**
   * Click handler
   */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export const TextLink = React.forwardRef<HTMLAnchorElement, TextLinkProps>(
  (
    {
      label,
      href = '#',
      target = '_self',
      underline = true,
      disabled = false,
      onClick,
    },
    ref
  ) => {
    const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (event) => {
      if (disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      onClick?.(event);
    };

    const classes = [
      styles.link,
      disabled ? styles.linkDisabled : '',
      underline && !disabled ? '' : styles.linkNoUnderline,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <a
        ref={ref}
        href={disabled ? undefined : href}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onClick={handleClick}
        className={classes}
      >
        {label}
      </a>
    );
  }
);

TextLink.displayName = 'TextLink';
