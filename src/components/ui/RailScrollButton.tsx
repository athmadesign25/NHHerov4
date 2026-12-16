import type { ComponentPropsWithRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./RailScrollButton.module.css";

type Props = Omit<ComponentPropsWithRef<"button">, "children" | "type"> & {
  direction: "previous" | "next";
  placement?: "top" | "edge";
  "aria-label": string;
};

export default function RailScrollButton({ direction, placement, className, ...props }: Props) {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  return (
    <button {...props} type="button" className={`${styles.button} ${className ?? ""}`} data-direction={direction} data-placement={placement}>
      <span className={styles.face} aria-hidden="true"><Icon /></span>
    </button>
  );
}
