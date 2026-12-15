"use client";

import { AnimatePresence } from "framer-motion";
import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import SelectionTick from "@/components/ui/SelectionTick";
import { useId, useLayoutEffect, useRef, useState } from "react";
import DoctorDetailsSheet, { useDoctorDetailsSheet } from "@/app/search/designs/d20/DoctorDetailsSheet";
import styles from "./CountryCodePicker.module.css";

const countries = [
  { code: "+91", name: "India", flag: "🇮🇳" },
  { code: "+880", name: "Bangladesh", flag: "🇧🇩" },
] as const;

/** Shared choices and selection styling in a desktop menu or mobile sheet. */
export default function CountryCodePicker({ className, name, onChange }: {
  className?: string;
  name?: string;
  onChange?: (code: string) => void;
}) {
  const mobile = useDoctorDetailsSheet();
  const [code, setCode] = useState<string>("+91");
  const [open, setOpen] = useState(false);
  const afterSelection = useSelectionDismiss(open);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const selected = countries.find(country => country.code === code) ?? countries[0];
  const choose = (value: string) => {
    setCode(value);
    onChange?.(value);
    afterSelection(value !== code, () => {
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    });
  };

  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || mobile || !element) return;
    element.showPopover();
    const position = () => {
      const anchor = trigger.current?.getBoundingClientRect();
      if (!anchor) return;
      const gap = parseFloat(getComputedStyle(element).getPropertyValue("--space-8"));
      const bounds = element.getBoundingClientRect();
      const top = anchor.bottom + gap + bounds.height <= innerHeight - gap
        ? anchor.bottom + gap : Math.max(gap, anchor.top - bounds.height - gap);
      element.toggleAttribute("data-opens-above", top < anchor.top);
      Object.assign(element.style, { top: `${top}px`, left: `${Math.max(gap, Math.min(anchor.left, innerWidth - bounds.width - gap))}px` });
    };
    const keys = (event: KeyboardEvent) => {
      // Escape dismisses this menu without dismissing the login beneath it.
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const buttons = [...element.querySelectorAll<HTMLButtonElement>("button")];
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
        : (index + (event.key === "ArrowUp" ? -1 : 1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    };
    position();
    element.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    element.addEventListener("keydown", keys);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      element.removeEventListener("keydown", keys);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      if (element.matches(":popover-open")) element.hidePopover();
    };
  }, [open, mobile]);

  const options = <div className={styles.options} role="group" aria-label="Country calling codes">
    {countries.map(country => <button key={country.code} type="button" className={styles.option}
      aria-pressed={country.code === code} onClick={() => choose(country.code)}>
      <span aria-hidden>{country.flag}</span><span className={styles.name}>{country.name}</span>
      <span>{country.code}</span><span className={styles.check} aria-hidden><SelectionTick selected={country.code === code} /></span>
    </button>)}
  </div>;

  return <>
    {name && <input type="hidden" name={name} value={code} />}
    <button ref={trigger} type="button" className={`${className ?? ""} ${styles.trigger}`}
      aria-label={`Country calling code: ${selected.name} ${code}`} aria-haspopup="dialog"
      aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(value => !value)}>
      {selected.flag} {code}
    </button>
    <AnimatePresence>{open && (mobile ? <DoctorDetailsSheet id={id} title="Country calling code" triggerRef={trigger} onClose={() => setOpen(false)}>
      {options}
    </DoctorDetailsSheet> : <div ref={panel} id={id} popover="auto" role="dialog" aria-label="Country calling code" className={styles.popover}
      data-lenis-prevent onToggle={event => { if (event.newState === "closed") setOpen(false); }}
      onBlur={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== trigger.current) setOpen(false); }}>
      {options}
    </div>)}</AnimatePresence>
  </>;
}
