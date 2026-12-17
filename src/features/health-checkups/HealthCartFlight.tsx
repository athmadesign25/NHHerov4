"use client";

import { useLayoutEffect, useRef } from "react";
import { animate } from "framer-motion";
import Image from "next/image";
import { healthPackageArtwork } from "./healthCardContent";
import { createPortal } from "react-dom";
import { FlaskConical, Package } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import { cartArrivalEvent } from "./HealthCartGlow";
import type { HealthItem } from "./catalog";
import styles from "./HealthCartDock.module.css";

export interface CartFlight {
  key: number;
  item: HealthItem;
  origin?: DOMRectReadOnly | null;
}

/** A visual copy travels to the bag. Selection and keyboard focus update immediately. */
export default function HealthCartFlight({ flight, active, onFinish, showArtwork = false }: {
  flight: CartFlight;
  active: boolean;
  showArtwork?: boolean;
  onFinish: (key: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const done = () => onFinish(flight.key);
    const visible = (element: Element) => {
      const r = element.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    };
    const findIcon = () => Array.from(document.querySelectorAll<HTMLElement>("[data-health-cart-target]"))
      .find(icon => !icon.closest("[inert], [aria-hidden=true]") && visible(icon));
    let icon = findIcon();
    if (!active || !node || !icon || reduced.matches) { done(); return; }

    const card = showArtwork && flight.origin
      ? document.querySelector<HTMLElement>(`[data-catalogue-results] article[data-health-item="${CSS.escape(flight.item.id)}"]`)
      : null;
    const origin = card?.getBoundingClientRect() ?? flight.origin;
    if (!origin?.width || origin.bottom <= 0 || origin.top >= innerHeight) {
      icon.dispatchEvent(new Event(cartArrivalEvent, { bubbles: true }));
      done();
      return;
    }

    // Carry a noninteractive copy of the rendered card. Keep its grid slot and
    // focused Add button in place throughout the flight.
    let copy: HTMLElement | undefined;
    if (card) {
      copy = card.cloneNode(true) as HTMLElement;
      copy.removeAttribute("aria-labelledby");
      copy.removeAttribute("data-health-item");
      copy.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));
      node.append(copy);
      node.dataset.cardFlight = "";
      node.style.width = `${origin.width}px`;
      node.style.height = `${origin.height}px`;
    }

    const startX = origin.left + origin.width / 2;
    const startY = origin.top + origin.height / 2;
    const width = node.offsetWidth;
    const height = node.offsetHeight;
    const progress = animate(0, 1, {
      duration: duration.slowest, ease: ease.standard,
      onUpdate(t) {
        // The search rail can move while the user scrolls. Land on the glyph
        // at its current position, including when the rail becomes sticky.
        if (!icon?.isConnected || !visible(icon)) icon = findIcon();
        if (!icon) { node.style.opacity = "0"; return; }
        const target = icon.getBoundingClientRect();
        const dx = target.left + target.width / 2 - startX;
        const dy = target.top + target.height / 2 - startY;
        const arc = Math.min(Math.abs(dx) + Math.abs(dy), height) * .25;
        const x = startX + dx * t;
        const y = startY + dy * t - 4 * arc * t * (1 - t);
        const endScale = Math.min(1, target.width / width, target.height / height) * .42;
        const scale = endScale + (1 - endScale) * (1 - t) ** 2;
        node.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
        node.style.opacity = String(Math.min(1, (1 - t) / .05));
      },
      onComplete() {
        if (icon && visible(icon)) icon.dispatchEvent(new Event(cartArrivalEvent, { bubbles: true }));
        done();
      },
    });
    reduced.addEventListener("change", done);
    return () => {
      progress.stop();
      reduced.removeEventListener("change", done);
      copy?.remove();
      delete node.dataset.cardFlight;
      node.style.removeProperty("width");
      node.style.removeProperty("height");
    };
  }, [active, flight, onFinish, showArtwork]);

  const Icon = flight.item.kind === "package" ? Package : FlaskConical;
  return createPortal(<div ref={ref} className={styles.flight} aria-hidden="true" inert>
    {showArtwork && flight.item.kind === "package"
      ? <Image className={styles.flightPhoto} src={healthPackageArtwork(flight.item)} alt="" width={24} height={24} sizes="24px" />
      : <Icon />}<span>{flight.item.name}</span>
  </div>, document.body);
}
