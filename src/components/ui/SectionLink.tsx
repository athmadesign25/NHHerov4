import type { ComponentProps } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import styles from "./SectionLink.module.css";

interface Appearance {
  surface?: "light" | "dark" | "media";
}

type SectionLinkProps = Appearance & (
  | ComponentProps<typeof Link>
  | (ComponentProps<"button"> & { href?: never })
);

export default function SectionLink({ children, className, surface = "light", ...props }: SectionLinkProps) {
  const classes = className ? `${styles.action} ${className}` : styles.action;
  const content = <SectionLinkContent>{children}</SectionLinkContent>;

  if (props.href !== undefined) {
    return <Link {...props} className={classes} data-section-link data-surface={surface}>{content}</Link>;
  }

  return <button type="button" {...props} className={classes} data-section-link data-surface={surface}>{content}</button>;
}

export function SectionLinkContent({ children }: Pick<ComponentProps<"span">, "children">) {
  return <>
    <span className={styles.label}>{children}</span>
    <ChevronRight className={styles.chevron} aria-hidden="true" />
  </>;
}
