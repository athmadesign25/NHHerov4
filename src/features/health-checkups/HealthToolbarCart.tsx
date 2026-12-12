"use client";

import HealthCartGlow from "./HealthCartGlow";

import { ShoppingBag } from "lucide-react";
import { dismissBookingSheet } from "@/features/booking/shared/dismissBookingSheet";
import { cartTotal, money, type HealthItem } from "./catalog";
import HealthCartItems from "./HealthCartItems";
import HealthDialog from "./HealthDialog";
import cartStyles from "./HealthCartDock.module.css";
import styles from "./HealthToolbarCart.module.css";

export function HealthCartButton({ count, open, onOpen }: {
  count: number; open: boolean; onOpen: () => void;
}) {
  const label = `${count} ${count === 1 ? "item" : "items"}`;
  return <button className={styles.trigger} type="button" aria-label={`Your cart, ${label}`}
    aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
    <HealthCartGlow />
    <span className={styles.bag} data-health-cart-target>
      <ShoppingBag aria-hidden />
      {count > 0 && <span className={styles.count} aria-hidden>{count}</span>}
    </span>
    <span className={styles.summary} aria-hidden><strong>Your cart</strong></span>
  </button>;
}

export function HealthCartPanel({ items, centre, onRemove, onClose, onContinue }: {
  items: HealthItem[]; centre: string; onRemove: (id: string) => void; onClose: () => void; onContinue: () => void;
}) {
  return <HealthDialog title="Your cart" sidePanel onClose={onClose} footer={items.length ? <div className={styles.footer}>
    <div className={cartStyles.total} aria-live="polite" aria-atomic="true"><span>Total payable</span><strong>{money(cartTotal(items))}</strong></div>
    <button className={cartStyles.primary} type="button" onClick={onContinue}>Continue</button>
  </div> : <button className={styles.browse} type="button" onClick={event => dismissBookingSheet(event.currentTarget.closest("dialog"), onClose)}>Browse packages and tests</button>}>
    <p className={styles.centre}>{centre}</p>
    <HealthCartItems items={items} onRemove={onRemove} />
  </HealthDialog>;
}
