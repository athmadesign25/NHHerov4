"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Image from "next/image";
import { Check, Layers, X } from "lucide-react";
import styles from "./LibraryFilterSheet.module.css";

interface FilterOption<Value extends string> {
  value: Value;
  label: string;
  image?: string;
  icon?: ReactNode;
  count?: number;
}

interface Props<Value extends string> {
  title: string;
  allLabel: string;
  allCount?: number;
  options: readonly FilterOption<Value>[];
  selected: Value | null;
  onSelect: (value: Value | null) => void;
  onDismiss: () => void;
}

export default function LibraryFilterSheet<Value extends string>({
  title, allLabel, allCount, options, selected, onSelect, onDismiss,
}: Props<Value>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, []);

  function choose(value: Value | null) {
    onSelect(value);
    onDismiss();
  }

  function option(value: Value | null, label: string, icon: ReactNode, count?: number) {
    return (
      <button type="button" key={value ?? "all-options"} className={styles.option}
        aria-pressed={value === selected} onClick={() => choose(value)}>
        {icon}<span>{label}</span>
        {count !== undefined && <small>{count}</small>}
        {value === selected && <Check size={16} aria-hidden="true" />}
      </button>
    );
  }

  return (
    <dialog ref={dialogRef} className={styles.sheet} aria-labelledby={titleId} data-lenis-prevent
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
      <div className={styles.content}>
        <header>
          <h3 id={titleId}>{title}</h3>
          <button type="button" aria-label="Close filters" className={styles.close} onClick={onDismiss}><X size={20} aria-hidden /></button>
        </header>
        <div className={styles.options} role="group" aria-labelledby={titleId}>
          {option(null, allLabel, <Layers size={18} aria-hidden="true" />, allCount)}
          {options.map(({ value, label, image, icon, count }) =>
            option(value, label, image ? <Image src={image} alt="" width={24} height={24} /> : icon, count)
          )}
        </div>
      </div>
    </dialog>
  );
}
