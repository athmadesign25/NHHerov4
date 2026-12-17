// Session-only history. Never persist member identifiers or test selections in browser storage.
let history: Readonly<Record<string, readonly string[]>> = {};
const listeners = new Set<() => void>();
const empty: Readonly<Record<string, readonly string[]>> = {};
export const getHealthBookingHistory = () => history;
export const getServerHealthBookingHistory = () => empty;
export function subscribeHealthBookingHistory(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
const bookedUnitKey = "nh:health:last-booked-unit";
export function lastBookedHealthUnit() {
  try { return window.sessionStorage.getItem(bookedUnitKey); } catch { return null; }
}
export function rememberHealthBooking(memberId: string, itemIds: string[], unitId?: string) {
  if (unitId) {
    try { window.sessionStorage.setItem(bookedUnitKey, unitId); } catch { /* Storage is optional. */ }
  }
  history = { ...history, [memberId]: [...new Set([...(history[memberId] ?? []), ...itemIds])] };
  listeners.forEach(listener => listener());
}
export function clearHealthBookingHistory() {
  try { window.sessionStorage.removeItem(bookedUnitKey); } catch { /* Storage is optional. */ }
  history = {};
  listeners.forEach(listener => listener());
}
