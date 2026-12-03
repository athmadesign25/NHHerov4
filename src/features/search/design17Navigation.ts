import { getDoctorLandingContext } from "./doctorLandingPages";
import { DEFAULT_DOCTOR_DESIGN, removeDoctorPreviewParams } from "../design-preview/doctorJourney";

export type Design17Variant = "d17" | "d17-lite" | "d18" | "d19" | "d20";

/** Restore only a local doctor directory, retaining its discovery refinements. */
export function design17ListingReturnTo(returnTo: string | null | undefined, design: Design17Variant | "d21"): string {
  if (design === "d20") design = DEFAULT_DOCTOR_DESIGN;
  const fallback = `/search/doctors?design=${design}&location=All`;
  if (!returnTo?.startsWith("/") || returnTo.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(returnTo)) return fallback;

  try {
    const url = new URL(returnTo, "https://nh.local");
    const pathname = url.pathname.replace(/\/$/, "");
    if (url.origin !== "https://nh.local" || !(["/search", "/search/doctors"].includes(pathname) || getDoctorLandingContext(pathname))) return fallback;
    url.searchParams.set("design", design);
    removeDoctorPreviewParams(url.searchParams);
    // A listing has no return destination of its own. Avoid recursive context URLs.
    url.searchParams.delete("returnTo");
    if (design === "d18" || (design === "d19" || design === "d21")) {
      // The inline workspace lives on the directory route. A directory link
      // closes that workspace while retaining discovery refinements.
      for (const key of ["booking", "hospital", "date", "time", "step", "ref"]) url.searchParams.delete(key);
      if ((design === "d19" || design === "d21")) url.searchParams.delete("bookingMode");
    }
    return `${pathname}?${url.searchParams}`;
  } catch {
    return fallback;
  }
}

/** Global navigation always enters the latest public doctor journey. */
export function design17DoctorNavigationHref(href: string, pathname: string, params: URLSearchParams): string {
  const design = DEFAULT_DOCTOR_DESIGN;
  if (href === "/book-an-appointment" || href === "/doctors" || href === "/find-a-doctor") {
    const onListing = ["/search", "/search/doctors"].includes(pathname) || Boolean(getDoctorLandingContext(pathname));
    return design17ListingReturnTo(onListing ? `${pathname}?${params}` : params.get("returnTo"), design);
  }
  const destination = new URL(href, "https://nh.local");
  if (destination.origin !== "https://nh.local" || !(destination.pathname.startsWith("/book-an-appointment/") || ["/search/doctors", "/doctors", "/find-a-doctor"].includes(destination.pathname))) return href;
  if (destination.pathname === "/doctors" || destination.pathname === "/find-a-doctor") destination.pathname = "/search/doctors";
  destination.searchParams.set("design", design);
  removeDoctorPreviewParams(destination.searchParams);
  const listing = new URL(design17ListingReturnTo(params.get("returnTo"), design), "https://nh.local");
  for (const key of ["location", "mode"]) {
    const value = key === "mode" && params.get("returnTo")
      ? listing.searchParams.get(key) ?? params.get(key)
      : params.get(key) ?? listing.searchParams.get(key);
    if (value && !destination.searchParams.has(key)) destination.searchParams.set(key, value);
  }
  return `${destination.pathname}?${destination.searchParams}`;
}
