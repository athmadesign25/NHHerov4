"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import styles from "./SearchBookingVariantSwitcher.module.css";

export type SearchBookingVariant = "v1" | "v2";

interface SearchBookingVariantContextValue {
  variant: SearchBookingVariant;
  setVariant: (next: SearchBookingVariant) => void;
}

const SearchBookingVariantContext = createContext<SearchBookingVariantContextValue>({
  variant: "v2",
  setVariant: () => undefined,
});

export function SearchBookingVariantProvider({
  initialVariant = "v2",
  children,
}: {
  initialVariant?: SearchBookingVariant;
  children: ReactNode;
}) {
  const [variant, setVariant] = useState<SearchBookingVariant>(initialVariant);
  return (
    <SearchBookingVariantContext.Provider value={{ variant, setVariant }}>
      {children}
    </SearchBookingVariantContext.Provider>
  );
}

export function useSearchBookingVariant() {
  return useContext(SearchBookingVariantContext);
}

export function SearchBookingVariantSwitcher() {
  const { variant, setVariant } = useSearchBookingVariant();
  return (
    <div
      className={styles.switcher}
      data-booking-variant-switcher
      role="group"
      aria-label="Booking flow preview version"
      onMouseDown={(event) => event.stopPropagation()}
    >
      <span className={styles.label}>Booking</span>
      <div className={styles.track}>
        <button
          type="button"
          className={`${styles.btn} ${variant === "v1" ? styles.btnActive : ""}`}
          aria-pressed={variant === "v1"}
          onClick={() => setVariant("v1")}
          title="V1: Standard full slot card with specialty dropdown"
        >
          V1
        </button>
        <button
          type="button"
          className={`${styles.btn} ${variant === "v2" ? styles.btnActive : ""}`}
          aria-pressed={variant === "v2"}
          onClick={() => setVariant("v2")}
          title="V2: Compact specialty selector inside the same pop-up card"
        >
          V2
        </button>
      </div>
    </div>
  );
}
