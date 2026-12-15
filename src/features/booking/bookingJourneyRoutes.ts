/** Discovery through confirmation is one focused appointment journey. */
export function isBookingJourney(pathname: string, legacySearchTab?: string | null): boolean {
  return pathname === "/appointment"
    || /^\/doctors(?:\/|$)/.test(pathname)
    || /^\/book-an-appointment(?:\/|$)/.test(pathname)
    || /^\/search\/doctors\/?$/.test(pathname)
    || (pathname === "/search" && (!legacySearchTab || legacySearchTab === "doctors"));
}
