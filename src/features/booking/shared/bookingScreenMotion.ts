import { duration, ease } from "@/lib/motion";
import { bookingSheetQuery } from "../components/useMobileBookingSheet";

export { bookingSheetQuery };

type BookingScreen = "slots" | "summary" | "outcome";
type Arrival = { screen: BookingScreen; finish: (surface: HTMLElement | null) => void };
let pending: Arrival | undefined;
let activeTransition: ViewTransition | undefined;

function revealPage(surface: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia(bookingSheetQuery).matches) return;
  surface.animate([{ translate: "100%" }, { translate: "0" }], {
    duration: duration.slow * 1000, easing: `cubic-bezier(${ease.standard.join(",")})`,
  });
}

export function bookingScreenReady(screen: BookingScreen, surface: HTMLElement | null) {
  if (!surface) return;
  if (pending?.screen !== screen) {
    if (!pending && screen !== "slots") revealPage(surface);
    return;
  }
  const arrival = pending;
  pending = undefined;
  if (screen !== "slots") window.scrollTo({ top: 0, behavior: "instant" });
  arrival.finish(surface);
}

/** Only an explicit journey step animates. Updating a coupon or receipt stays in place. */
export function navigateBookingScreen(screen: BookingScreen, navigate: () => void) {
  pending?.finish(null);
  pending = undefined;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia(bookingSheetQuery).matches) {
    navigate();
    return;
  }

  const back = screen === "slots";
  const enterDestination = (surface: HTMLElement | null) => {
    if (!back && surface) revealPage(surface);
  };
  if (!document.startViewTransition) {
    pending = { screen, finish: enterDestination };
    navigate();
    return;
  }

  const root = document.documentElement;
  const direction = back ? "back" : "forward";
  let resolve!: () => void;
  const ready = new Promise<void>(done => { resolve = done; });
  const arrival = { screen, finish: () => resolve() };
  pending = arrival;
  root.dataset.bookingNavigation = direction;
  const transition = document.startViewTransition(async () => {
    navigate();
    await ready;
  });
  activeTransition = transition;
  // Release the captured frame on a cold route. Animate the live screen when it arrives.
  const timeout = window.setTimeout(() => {
    if (pending === arrival) pending = { screen, finish: enterDestination };
    transition.skipTransition();
    resolve();
  }, duration.slowest * 1000);
  void ready.then(() => clearTimeout(timeout));
  const cleanUp = () => {
    clearTimeout(timeout);
    if (activeTransition === transition) {
      activeTransition = undefined;
      delete root.dataset.bookingNavigation;
    }
  };
  void transition.finished.then(cleanUp, cleanUp);
}
