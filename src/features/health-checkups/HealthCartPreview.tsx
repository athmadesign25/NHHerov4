"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import type { HealthCartLayout } from "./healthDesigns";
import styles from "./HealthDesignPreview.module.css";

export default function HealthCartPreview({ layout, floating = false }: { layout: HealthCartLayout; floating?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const changingLayout = useRef(false);
  useEffect(() => {
    const control = root.current;
    if (!floating || !control) return;
    // Keep the control in the native dialog's focus scope, outside its animated surface.
    control.showPopover();
    if (changingLayout.current) {
      control.querySelector("select")?.focus({ preventScroll: true });
      changingLayout.current = false;
    }
    return () => control.hidePopover();
  }, [floating, layout]);

  return <div ref={root} className={floating ? styles.floating : undefined} popover={floating ? "manual" : undefined}>
    <label className={styles.cartTrigger}>
      <span>Cart · {layout === "centred" ? "Centred modal" : "Side drawer"}</span><ChevronDown aria-hidden />
      <select aria-label="Cart preview" value={layout} onChange={event => {
        changingLayout.current = floating;
        const url = new URL(window.location.href);
        url.searchParams.set("cartPreview", event.currentTarget.value);
        window.history.replaceState(null, "", url);
      }}>
        <option value="drawer">Side drawer</option>
        <option value="centred">Centred modal</option>
      </select>
    </label>
  </div>;
}
