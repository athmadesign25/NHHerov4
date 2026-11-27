import React from "react";
import styles from "./Button.module.css";

export type ButtonVariant =
  /** Solid brand. The default page action. */
  | "primary"
  /** White on a brand band, a photo or a dark hero. */
  | "inverse"
  /** Translucent + blurred, for sitting over imagery. Dark grounds only. */
  | "glass"
  /** Tonal fill with a border, on light surfaces. */
  | "secondary"
  /** No chrome until hover. */
  | "ghost"
  /** Text with a sweeping underline. Does not lift. */
  | "link"
  /** RESERVED for genuine emergency affordances -- see AGENTS.md. */
  | "emergency";

export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonShape = "pill" | "rounded";

export interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Rectangular is the more common treatment in this codebase, so it is the
   *  default. The previous version forced a pill on every variant. */
  shape?: ButtonShape;
  fullWidth?: boolean;
  /** Point the focus ring at its light counterpart. Set this on any dark
   *  ground -- the brand-blue ring is invisible there. */
  onDark?: boolean;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
}

export type ButtonAsButton = BaseButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> & {
    href?: undefined;
  };

export type ButtonAsAnchor = BaseButtonProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor;

export const Button = React.forwardRef<HTMLElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      shape = "rounded",
      fullWidth = false,
      onDark = false,
      iconStart,
      iconEnd,
      children,
      ...props
    },
    ref,
  ) => {
    const classNames = [
      styles.button,
      styles[variant],
      styles[size],
      // `link` carries no chrome, so a radius would be meaningless on it.
      variant === "link" ? "" : styles[shape],
      fullWidth ? styles.fullWidth : "",
      onDark ? styles.onDark : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const content = (
      <>
        {iconStart}
        {children}
        {iconEnd}
        {/* The underline is the link variant's whole hover gesture. */}
        {variant === "link" && <span className={styles.underline} aria-hidden="true" />}
      </>
    );

    if ("href" in props && props.href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={classNames}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        className={classNames}
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {content}
      </button>
    );
  },
);

Button.displayName = "Button";
