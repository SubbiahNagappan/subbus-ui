import React from 'react';
import styles from './Button.module.scss';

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

const variantClassMap = {
  primary: styles.buttonPrimary,
  secondary: styles.buttonSecondary,
  danger: styles.buttonDanger,
};

const sizeClassMap = {
  small: styles.buttonSmall,
  medium: styles.buttonMedium,
  large: styles.buttonLarge,
};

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
    const classes = [
      styles.button,
      variantClassMap[variant],
      sizeClassMap[size],
      disabled ? styles.buttonDisabled : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled}
        onClick={onClick}
      >
        {label}
      </button>
    );
  }
);

Button.displayName = 'Button';
