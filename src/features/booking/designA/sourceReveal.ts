type Bounds = Pick<DOMRectReadOnly, "left" | "right" | "top" | "bottom">;

/** Captured at activation, before focus, scrolling or dock motion can move the button. */
export function bookingButtonOrigin(button: HTMLButtonElement) {
  return { button, bounds: button.getBoundingClientRect() };
}

export type BookingButtonOrigin = ReturnType<typeof bookingButtonOrigin>;

/** The visible part of the originating card, in viewport coordinates. */
export function visibleBookingSource(source: Bounds, viewport: Bounds) {
  const left = Math.max(source.left, viewport.left);
  const top = Math.max(source.top, viewport.top);
  const width = Math.min(source.right, viewport.right) - left;
  const height = Math.min(source.bottom, viewport.bottom) - top;
  return width > 0 && height > 0 ? { left, top, width, height } : null;
}
