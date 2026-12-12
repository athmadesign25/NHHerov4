"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { money, type HealthItem } from "./catalog";
import { healthCardContent, healthCategories, healthPackageArtwork, healthTestArtwork } from "./healthCardContent";
import styles from "./HealthCartDock.module.css";
import light from "./design8/HealthCartSheet.module.css";

export default function HealthCartItems({ items, onRemove, emptyState = "Your cart is empty.", compact = false, animateRows = false }: {
  items: HealthItem[];
  onRemove: (id: string) => void;
  emptyState?: ReactNode;
  compact?: boolean;
  animateRows?: boolean;
}) {
  const reduced = useReducedMotion();
  const list = useRef<HTMLUListElement>(null);
  const empty = useRef<HTMLDivElement>(null);

  function remove(id: string, index: number) {
    onRemove(id);
    requestAnimationFrame(() => {
      const buttons = list.current?.querySelectorAll<HTMLButtonElement>("[data-cart-remove]");
      const next = buttons?.[Math.min(index, buttons.length - 1)];
      (next ?? empty.current)?.focus({ preventScroll: true });
    });
  }

  if (!items.length) return <div ref={empty} className={styles.empty} role="status" tabIndex={-1}>{emptyState}</div>;
  return <ul ref={list} className={compact ? light.list : styles.list}>
    {items.map((item, index) => {
      if (compact) {
        const { originalPrice } = healthCardContent(item);
        return <motion.li key={item.id} className={light.item} layout={animateRows && !reduced ? "position" : false}
          layoutDependency={items.length} transition={{ layout: { duration: duration.emphasis, ease: ease.out } }}>
          <Image className={light.art} data-kind={item.kind} alt="" width={44} height={44} sizes="44px"
            src={item.kind === "package" ? healthPackageArtwork(item) : healthTestArtwork(healthCategories(item)[0])} />
          <div><h4>{item.name}</h4>
            <p className={light.prices}>
              <span>{money(item.price)}</span>
              {originalPrice !== undefined && <del aria-label={`Original price ${money(originalPrice)}`}>{money(originalPrice)}</del>}
            </p>
          </div>
          <button type="button" data-cart-remove className={light.remove} aria-label={`Remove ${item.name} from cart`} title={`Remove ${item.name} from cart`} onClick={() => remove(item.id, index)}><Trash2 aria-hidden /></button>
        </motion.li>;
      }
      return <li key={item.id} className={styles.item}>
        <Image className={styles.itemTile} data-kind={item.kind} alt="" width={48} height={48}
          src={item.kind === "package" ? healthPackageArtwork(item) : healthTestArtwork(healthCategories(item)[0])} />
        <div className={styles.itemInfo}><h3>{item.name}</h3><p>{item.kind === "package" ? "Health package" : "Lab test"}</p></div>
        <div className={styles.itemActions}>
          <span className={styles.itemPrice}>{money(item.price)}</span>
          <button type="button" data-cart-remove className={styles.remove} aria-label={`Remove ${item.name}`} onClick={() => remove(item.id, index)}>Remove</button>
        </div>
      </li>;
    })}
  </ul>;
}
