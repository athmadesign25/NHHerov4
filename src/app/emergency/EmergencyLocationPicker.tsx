"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, ChevronDown, MapPin, type LucideIcon } from "lucide-react";
import styles from "./EmergencyPage.module.css";

interface LocationOption { value: string; label: string }
interface Props { value: string; options: LocationOption[]; onChange: (value: string) => void; prompt?: string; icon?: LucideIcon; fullWidth?: boolean; variant?: "location" | "section" }
interface PopupPosition { left: number; top: number; width: number; listHeight: number }

/** One viewport-bounded selector for emergency sections and locations. */
export default function EmergencyLocationPicker({ value, options, onChange, prompt = "Choose location", icon: Icon = MapPin, fullWidth = false, variant = "location" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<PopupPosition | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const initialFocus = useRef(0);
  const optionFocused = useRef(false);
  const label = options.find(option => option.value === value)?.label ?? value;

  const focusOption = useCallback((index: number) => {
    const items = popup.current?.querySelectorAll<HTMLButtonElement>('[role="option"]');
    if (!items?.length) return;
    const item = items[(index + items.length) % items.length];
    item.focus({ preventScroll: true });
    const list = popup.current?.querySelector<HTMLElement>('[role="listbox"]');
    if (!list) return;
    const bounds = item.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    if (bounds.top < viewport.top) list.scrollTop += bounds.top - viewport.top;
    else if (bounds.bottom > viewport.bottom) list.scrollTop += bounds.bottom - viewport.bottom;
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      if (!root.current || !trigger.current || !popup.current) return;
      const tokens = getComputedStyle(root.current);
      const space = (size: number) => Number.parseFloat(tokens.getPropertyValue(`--space-${size}`));
      const bounds = trigger.current.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
      const gutter = space(16);
      const gap = space(8);
      const width = Math.min(fullWidth ? bounds.width : space(128) * 2 + space(32), window.innerWidth - gutter * 2);
      const below = Math.max(0, viewportBottom - bounds.bottom - gap - gutter);
      const navEdge = document.querySelector("nav")?.getBoundingClientRect().bottom ?? 0;
      const tabs = document.querySelector("[data-emergency-tabs]");
      const tabEdge = tabs?.contains(root.current) ? 0 : tabs?.getBoundingClientRect().bottom ?? 0;
      const topEdge = Math.max(viewportTop + gutter, navEdge, tabEdge);
      const above = Math.max(0, bounds.top - gap - topEdge);
      const header = space(56);
      const maxListHeight = space(64) * (variant === "section" ? 6 : 4);
      const rowHeight = space(variant === "section" ? 56 : 48);
      const rowsHeight = options.length * rowHeight + (variant === "section" ? Math.max(0, options.length - 1) * space(8) + space(24) : space(16));
      const desired = header + Math.min(maxListHeight, rowsHeight);
      const upward = below < desired && above > below;
      const available = Math.min(upward ? above : below, viewportBottom - viewportTop - gutter * 2);
      const listHeight = Math.max(0, Math.min(maxListHeight, available - header));
      const height = Math.min(popup.current.scrollHeight, header + listHeight);
      const next = {
        width,
        left: Math.max(gutter, Math.min(bounds.left + (bounds.width - width) / 2, window.innerWidth - width - gutter)),
        top: Math.max(viewportTop + gutter, Math.min(upward ? bounds.top - gap - height : bounds.bottom + gap, viewportBottom - gutter - height)),
        listHeight,
      };
      setPosition(current => current && Object.keys(next).every(key => current[key as keyof PopupPosition] === next[key as keyof PopupPosition]) ? current : next);
    };
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    const resize = new ResizeObserver(measure);
    if (popup.current) resize.observe(popup.current);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
      resize.disconnect();
    };
  }, [open, fullWidth, options.length, variant]);

  // The portalled popup starts hidden until it has viewport coordinates.
  // Focus an option only after that visible placement has been committed.
  useLayoutEffect(() => {
    if (!open || !position || optionFocused.current) return;
    focusOption(initialFocus.current);
    optionFocused.current = true;
  }, [open, position, focusOption]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target) && !popup.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  const show = (index = options.findIndex(option => option.value === value)) => {
    initialFocus.current = Math.max(0, index);
    optionFocused.current = false;
    setPosition(null);
    setOpen(true);
  };
  const escape = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && open) {
      event.preventDefault(); setOpen(false); trigger.current?.focus({ preventScroll: true });
    }
  };
  const popupStyle = {
    left: position?.left,
    top: position?.top,
    width: position?.width,
    visibility: position ? "visible" : "hidden",
    "--emergency-picker-space": position ? `${position.listHeight}px` : undefined,
  } as CSSProperties;

  return <div ref={root} className={`${styles.citySwitcher} ${fullWidth ? styles.sectionSwitcher : ""}`} onKeyDown={escape}>
    <button ref={trigger} type="button" className={`${styles.cityTrigger} ${variant === "section" ? styles.sectionTrigger : ""}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-options` : undefined} aria-label={`${prompt}: ${label}`} onClick={() => open ? setOpen(false) : show()} onKeyDown={event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault(); show(event.key === "ArrowUp" ? options.length - 1 : undefined);
      }
    }}><Icon aria-hidden="true" /><span>{label}</span><ChevronDown aria-hidden="true" /></button>
    {open && createPortal(<div ref={popup} className={`${styles.cityDropdown} ${styles.cityDropdownPortal} ${variant === "section" ? styles.sectionDropdown : ""}`} style={popupStyle} onKeyDown={escape}>
      <div id={`${id}-label`} className={styles.cityDropdownTitle}>{prompt}</div>
      <ul id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`} className={styles.cityOptions} data-lenis-prevent>
        {options.map((option, index) => <li key={option.value} role="none"><button type="button" role="option" aria-selected={value === option.value} tabIndex={-1} onClick={() => {
          setOpen(false); trigger.current?.focus({ preventScroll: true }); onChange(option.value);
        }} onKeyDown={event => {
          const next = event.key === "ArrowDown" ? index + 1 : event.key === "ArrowUp" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : null;
          if (next !== null) { event.preventDefault(); focusOption(next); }
        }}>{variant === "location" && <Icon className={styles.optionIcon} aria-hidden="true" />}<span>{option.label}</span>{variant === "section" ? <span className={styles.optionArrow}><ArrowRight aria-hidden="true" /></span> : value === option.value && <Check aria-hidden="true" />}</button></li>)}
      </ul>
    </div>, document.body)}
  </div>;
}
