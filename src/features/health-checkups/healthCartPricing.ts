import { cartTotal, type HealthItem } from "./catalog";
import { originalItemPrice } from "./healthCardContent";

/** Use the same resolved items and paise rounding as checkout, before patient benefits or fees. */
export function healthCartPricing(items: readonly HealthItem[], priceFrom = false) {
  const total = cartTotal(items);
  if (priceFrom) return { total };

  // A full-price item contributes equally to both totals.
  const originalPaise = items.reduce((sum, item) =>
    sum + Math.round((originalItemPrice(item) ?? item.price) * 100), 0);
  const savedPaise = originalPaise - Math.round(total * 100);
  return savedPaise > 0
    ? { total, original: originalPaise / 100, savings: savedPaise / 100 }
    : { total };
}
