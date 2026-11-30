import React from "react";
import buttonStyles from "./Button.module.css";
import styles from "./IconButton.module.css";
import type { ButtonEmphasis, ButtonSurface, ButtonTone } from "./Button";

/**
 * Three sizes, not eight. The codebase had icon-only buttons at 28, 32, 34,
 * 38, 40, 42, 44 and 76px across 56 distinct class names -- a spread wide
 * enough that no two were deliberately different, only independently guessed.
 * These collapse onto the nearest of three; 76px was the video play button,
 * which is VideoFeature's own affordance and not an icon button at all.
 */
export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The icon. Sized by CSS, so pass it without a size prop where possible. */
  children: React.ReactNode;
  /**
   * Required. An icon-only control has no accessible name otherwise, and
   * "add an aria-label" is the single most-skipped review comment, so the
   * type system asks for it instead.
   */
  label: string;
  size?: IconButtonSize;
  emphasis?: ButtonEmphasis;
  surface?: ButtonSurface;
  tone?: ButtonTone;
  shape?: "circle" | "rounded";
  /** Renders an <a>. Same axes, same states. */
  href?: string;
  target?: string;
  rel?: string;
}

export const IconButton = React.forwardRef<HTMLElement, IconButtonProps>(
  (
    {
      children,
      label,
      className = "",
      size = "md",
      emphasis = "secondary",
      surface = "light",
      tone = "brand",
      shape = "circle",
      href,
      ...props
    },
    ref,
  ) => {
    // Composes Button's base and state rules rather than restating them, so
    // the hover lift, the focus ring and the disabled treatment can only ever
    // be defined once. The [data-*] matrix keys off .button, which composes
    // brings along.
    const classNames = [
      buttonStyles.button,
      styles.iconButton,
      styles[size],
      styles[shape],
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const axes = {
      "data-emphasis": emphasis,
      "data-surface": surface,
      "data-tone": tone,
    };

    if (href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          className={classNames}
          aria-label={label}
          {...axes}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </a>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        className={classNames}
        aria-label={label}
        {...axes}
        {...props}
      >
        {children}
      </button>
    );
  },
);

IconButton.displayName = "IconButton";
