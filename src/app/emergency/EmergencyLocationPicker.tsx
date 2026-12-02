"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, type LucideIcon } from "lucide-react";
import styles from "./EmergencyPage.module.css";

interface LocationOption { value: string; label: string }
interface Props { value: string; options: LocationOption[]; onChange: (value: string) => void; prompt?: string; icon?: LucideIcon; fullWidth?: boolean }

/** One custom selector for emergency sections, hospital locations and city pages. */
export default function EmergencyLocationPicker({ value, options, onChange, prompt = "Choose location", icon: Icon = MapPin, fullWidth = false }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [opensUp, setOpensUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = options.find(option => option.value === value)?.label ?? value;
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  const focusOption = (index: number) => {
    const items = root.current?.querySelectorAll<HTMLButtonElement>('[role="option"]');
    if (!items?.length) return;
    const item = items[(index + items.length) % items.length];
    item.focus({ preventScroll: true });
    const list = root.current?.querySelector<HTMLElement>('[role="listbox"]');
    if (!list) return;
    const bounds = item.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    if (bounds.top < viewport.top) list.scrollTop += bounds.top - viewport.top;
    else if (bounds.bottom > viewport.bottom) list.scrollTop += bounds.bottom - viewport.bottom;
  };
  const show = (index = options.findIndex(option => option.value === value)) => {
    const bounds = trigger.current?.getBoundingClientRect();
    if (bounds) {
      const below = window.innerHeight - bounds.bottom;
      const navEdge = document.querySelector("nav")?.getBoundingClientRect().bottom ?? 0;
      const tabEdge = document.querySelector("[data-emergency-tabs]")?.getBoundingClientRect().bottom ?? 0;
      const above = Math.max(0, bounds.top - Math.max(0, navEdge, tabEdge));
      const upward = below < Math.min(options.length * bounds.height, window.innerHeight * 0.4) && above > below;
      setOpensUp(upward);
      root.current?.style.setProperty("--emergency-picker-space", `${Math.max(bounds.height * 2, (upward ? above : below) - bounds.height * 2)}px`);
    }
    setOpen(true);
    requestAnimationFrame(() => focusOption(Math.max(0, index)));
  };
  return <div ref={root} className={`${styles.citySwitcher} ${fullWidth ? styles.sectionSwitcher : ""}`} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  }} onKeyDown={event => {
    if (event.key === "Escape" && open) {
      event.preventDefault(); setOpen(false); trigger.current?.focus({ preventScroll: true });
    }
  }}>
    <button ref={trigger} type="button" className={styles.cityTrigger} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-options`} aria-label={`${prompt}: ${label}`} onClick={() => open ? setOpen(false) : show()} onKeyDown={event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault(); show(event.key === "ArrowUp" ? options.length - 1 : undefined);
      }
    }}><Icon aria-hidden="true" /><span>{label}</span><ChevronDown aria-hidden="true" /></button>
    {open && <div className={`${styles.cityDropdown} ${opensUp ? styles.cityDropdownAbove : ""}`}>
      <div id={`${id}-label`} className={styles.cityDropdownTitle}>{prompt}</div>
      <ul id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`} className={styles.cityOptions} data-lenis-prevent>
        {options.map((option, index) => <li key={option.value} role="none"><button type="button" role="option" aria-selected={value === option.value} tabIndex={-1} onClick={() => {
          setOpen(false); trigger.current?.focus({ preventScroll: true }); onChange(option.value);
        }} onKeyDown={event => {
          const next = event.key === "ArrowDown" ? index + 1 : event.key === "ArrowUp" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : null;
          if (next !== null) { event.preventDefault(); focusOption(next); }
        }}><Icon aria-hidden="true" /><span>{option.label}</span>{value === option.value && <Check aria-hidden="true" />}</button></li>)}
      </ul>
    </div>}
  </div>;
}
