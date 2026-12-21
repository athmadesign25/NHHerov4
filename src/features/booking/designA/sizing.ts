/** Start at the source-card height; an expanded mobile sheet fills the safe viewport. */
export function bookingPanelHeight(sourceHeight: number, availableHeight: number, expanded = false) {
  return Math.max(0, Math.min(expanded ? availableHeight : sourceHeight, availableHeight));
}

/** Open mobile sheets at full safe height; retain a usable deliberate collapsed state. */
export function mobileBookingPanelHeight(sourceHeight: number, availableHeight: number, expanded = true) {
  return bookingPanelHeight(Math.max(sourceHeight, availableHeight * 0.7), availableHeight, expanded);
}
