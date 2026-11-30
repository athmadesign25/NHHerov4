import Link from "next/link";
import styles from "./LabNav.module.css";

const SHEETS = [
  { href: "/ds-lab", label: "Index" },
  { href: "/ds-lab/tokens", label: "Tokens" },
  { href: "/ds-lab/components", label: "Components" },
  { href: "/ds-lab/button", label: "Button" },
  { href: "/ds-lab/dialog", label: "Dialog" },
];

/**
 * Shared nav for the lab sheets, so any one of them is one click from the
 * others. `current` is passed rather than read from usePathname, which would
 * make every sheet that renders it a client component for no other reason.
 */
export function LabNav({ current }: { current: string }) {
  return (
    <nav className={styles.nav} aria-label="Design system sheets">
      {SHEETS.map((s) => {
        const active = s.href === current;
        return (
          <Link
            key={s.href}
            href={s.href}
            className={styles.link}
            data-active={active ? "true" : undefined}
            aria-current={active ? "page" : undefined}
          >
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
