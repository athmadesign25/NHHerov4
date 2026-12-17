import { Check } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";
import type { HealthItem } from "./catalog";

interface Props extends ComponentPropsWithoutRef<"button"> {
  item: HealthItem;
  selected: boolean;
  included?: boolean;
}

/** An included test belongs to its package and cannot be removed individually. */
export default function HealthCartItemButton({ item, selected, included, ...button }: Props) {
  const label = included ? "In your package" : selected ? "Added" : "Add to cart";
  const removeLabel = `Remove ${item.name} from cart`;
  return <button {...button} type="button" data-selected={selected || undefined} data-included={included || undefined}
    aria-pressed={included ? undefined : selected}
    aria-label={selected && !included ? `Added. ${removeLabel}` : `${label}, ${item.name}`}
    title={selected && !included ? removeLabel : undefined}
    disabled={included || (!selected && (!Number.isFinite(item.price) || item.price < 0))}>
    {selected && !included && <Check size="1em" aria-hidden />}
    {label}
  </button>;
}
