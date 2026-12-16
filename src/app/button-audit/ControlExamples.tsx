"use client";

import { useState } from "react";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import RailScrollButton from "@/components/ui/RailScrollButton";
import CarouselPagination from "@/components/ui/CarouselPagination";
import chip from "@/components/ui/LibrarySubFilterTabs.module.css";
import auth from "@/features/auth/LoginModal.module.css";
import styles from "./ButtonAudit.module.css";

export function RailExample({ placement, surface = "light" }: { placement: "top" | "edge"; surface?: "light" | "dark" }) {
  const [index, setIndex] = useState(1);
  return <div className={styles.rail} data-surface={surface}>
    <RailScrollButton direction="previous" placement={placement} aria-label="Previous item" disabled={index === 0} onClick={() => setIndex(index - 1)} />
    <CarouselPagination count={4} activeIndex={index} onSelect={setIndex} label="item" surface={surface} />
    <RailScrollButton direction="next" placement={placement} aria-label="Next item" disabled={index === 3} onClick={() => setIndex(index + 1)} />
  </div>;
}

export function FilterExample() {
  const [selected, setSelected] = useState(false);
  return <div className={styles.controls}>
    <button type="button" className={chip.chip} aria-pressed={!selected} onClick={() => setSelected(false)}>All</button>
    <button type="button" className={chip.chip} aria-pressed={selected} onClick={() => setSelected(true)}><SlidersHorizontal aria-hidden="true" /> Cardiac</button>
  </div>;
}

export function SegmentedExample() {
  const [email, setEmail] = useState(false);
  return <div className={auth.methodSwitch} role="group" aria-label="Sign-in method">
    {(["Mobile", "Email"] as const).map(method => {
      const pressed = (method === "Email") === email;
      return <button key={method} type="button" className={auth.methodOption} aria-pressed={pressed} onClick={() => setEmail(method === "Email")}>
        {pressed && <span className={auth.methodFill} aria-hidden="true" />}<span>{method}</span>
      </button>;
    })}
  </div>;
}

export function DisclosureExample({ className }: { className: string }) {
  return <details className={styles.disclosure}>
    <summary className={className}>Read full biography <ChevronRight aria-hidden="true" /></summary>
    <p>The disclosure expands in place.</p>
  </details>;
}
