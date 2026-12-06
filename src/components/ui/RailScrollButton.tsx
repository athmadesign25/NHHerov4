import type { ComponentPropsWithRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./RailScrollButton.module.css";

type Props = Omit<ComponentPropsWithRef<"button">, "children" | "type"> & {
  direction: "previous" | "next";
  "aria-label": string;
};

export default function RailScrollButton({ direction, ...props }: Props) {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  return (
    <button {...props} type="button" className={styles.button} data-direction={direction}>
      <span className={styles.face} aria-hidden="true"><Icon /></span>
    </button>
  );
}
