import React from "react";
import styles from "./Button.module.css";

/** How much this action matters, relative to the others around it. */
export type ButtonEmphasis = "primary" | "secondary" | "tertiary";

/**
 * What the button sits on. This is not styling -- it is a fact about the
 * ground, and the fill follows from it. `media` means a photograph, video or
 * gradient whose content is unknown, which is the only situation where the
 * translucent treatment earns its blur.
 */
export type ButtonSurface = "light" | "dark" | "media";

/** RESERVED for genuine emergency affordances. See AGENTS.md. */
export type ButtonTone = "brand" | "emergency";

export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonShape = "pill" | "rounded";

export interface BaseButtonProps {
  emphasis?: ButtonEmphasis;
  surface?: ButtonSurface;
  tone?: ButtonTone;
  size?: ButtonSize;
  shape?: ButtonShape;
  fullWidth?: boolean;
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
      emphasis = "primary",
      surface = "light",
      tone = "brand",
      size = "md",
      shape = "rounded",
      fullWidth = false,
      iconStart,
      iconEnd,
      children,
      ...props
    },
    ref,
  ) => {
    const classNames = [
      styles.button,
      // tertiary carries no chrome, so size and radius have nothing to act on.
      emphasis === "tertiary" ? "" : styles[size],
      emphasis === "tertiary" ? "" : styles[shape],
      fullWidth ? styles.fullWidth : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    // The matrix lives in CSS attribute selectors rather than nine class
    // names, so the stylesheet reads as the grid it actually is.
    const axes = {
      "data-emphasis": emphasis,
      "data-surface": surface,
      "data-tone": tone,
    };

    const content = (
      <>
        {iconStart}
        {children}
        {iconEnd}
        {emphasis === "tertiary" && (
          <span className={styles.underline} aria-hidden="true" />
        )}
      </>
    );

    if ("href" in props && props.href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={classNames}
          {...axes}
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
        {...axes}
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {content}
      </button>
    );
  },
);

Button.displayName = "Button";
