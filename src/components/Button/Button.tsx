import React from 'react';
import './Button.css';

export interface ButtonProps {
  /**
   * The button label
   */
  label: string;
  /**
   * Button variant
   */
  variant?: 'primary' | 'secondary' | 'danger';
  /**
   * Button size
   */
  size?: 'small' | 'medium' | 'large';
  /**
   * Is the button disabled?
   */
  disabled?: boolean;
  /**
   * Click handler
   */
  onClick?: () => void;
}

/**
 * A customizable button component
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      label,
      variant = 'primary',
      size = 'medium',
      disabled = false,
      onClick,
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={`button button--${variant} button--${size}`}
        disabled={disabled}
        onClick={onClick}
      >
        {label}
      </button>
    );
  }
);

Button.displayName = 'Button';
