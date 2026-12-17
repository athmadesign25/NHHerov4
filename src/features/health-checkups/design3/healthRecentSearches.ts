import { getDemoSession, subscribeDemoSession } from "@/features/auth/demo-session";

const empty: readonly string[] = [];
let recent = empty;
const listeners = new Set<() => void>();
let stopWatchingSession: (() => void) | undefined;

export const getRecentSearches = () => recent;
export const getServerRecentSearches = () => empty;
export function subscribeRecentSearches(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function clearRecentSearches() {
  stopWatchingSession?.();
  stopWatchingSession = undefined;
  recent = empty;
  listeners.forEach(listener => listener());
}

export function rememberSearch(value: string) {
  const term = value.trim().replace(/\s+/g, " ");
  if (!term) return;
  // Keep this tab's history across client-side routes, including sign-out away from the catalogue.
  stopWatchingSession ??= subscribeDemoSession(() => {
    if (!getDemoSession()) clearRecentSearches();
  });
  recent = [term, ...recent.filter(previous => previous.toLowerCase() !== term.toLowerCase())].slice(0, 4);
  listeners.forEach(listener => listener());
}
