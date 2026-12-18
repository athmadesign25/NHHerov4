import { dismissBookingSheet } from "@/features/booking/shared/dismissBookingSheet";
import { duration, ease } from "@/lib/motion";

const cartOrigins = new WeakMap<HTMLDialogElement, HTMLElement | null>();
const desktop = () => matchMedia("(min-width: 768px)").matches;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function cartFrames(dialog: HTMLDialogElement, origin: HTMLElement | null) {
  const bounds = dialog.getBoundingClientRect();
  const source = origin?.getBoundingClientRect();
  const visible = source && source.width && source.height && source.bottom > 0 && source.top < innerHeight
    && source.right > 0 && source.left < innerWidth;
  const end = { transform: "none", borderRadius: getComputedStyle(dialog).borderRadius, opacity: 1 };
  if (!visible) return [{ transform: "scale(.96)", opacity: 0 }, end];

  const x = source.left + source.width / 2 - bounds.left - bounds.width / 2;
  const y = source.top + source.height / 2 - bounds.top - bounds.height / 2;
  const diameter = Math.min(source.width, source.height);
  return [{
    transform: `translate(${x}px, ${y}px) scale(${diameter / bounds.width}, ${diameter / bounds.height})`,
    borderRadius: "50%", opacity: 1,
  }, end];
}

function animateCart(dialog: HTMLDialogElement, exiting = false) {
  const frames = cartFrames(dialog, cartOrigins.get(dialog) ?? null);
  const direction = exiting ? "reverse" : "normal";
  const timing: KeyframeAnimationOptions = {
    duration: (exiting ? duration.emphasis : duration.slower) * 1000,
    easing: `cubic-bezier(${(exiting ? ease.standard : ease.out).join(",")})`,
    direction, fill: exiting ? "forwards" : "none",
  };
  // Hide type while the shell is still small enough to distort it.
  dialog.firstElementChild?.animate([{ opacity: 0 }, { opacity: 0, offset: .36 }, { opacity: 1 }], timing);
  const shell = dialog.animate(frames, timing);
  shell.id = "health-cart-morph";
  return shell;
}

// Match the slot picker rails. Individual translate leaves Framer's layout
// transform free to reposition rows if an item is removed during the reveal.
export function revealCartRows(dialog: HTMLDialogElement) {
  const translate = desktop() ? "var(--space-24) 0" : "0 var(--space-16)";
  const rows = dialog.querySelectorAll<HTMLElement>("[data-cart-items] > li");
  return Array.from(rows, (row, index) => {
    const stagger = Math.min(index, 4) * duration.instant / 2;
    return row.animate([{ opacity: 0, translate }, { opacity: 1, translate: "0 0" }], {
      delay: (duration.fast + stagger) * 1000,
      duration: duration.slow * 1000,
      easing: `cubic-bezier(${ease.standard.join(",")})`,
      fill: "backwards",
    });
  });
}

export function openCentredCart(dialog: HTMLDialogElement, trigger: HTMLElement | null) {
  cartOrigins.set(dialog, trigger);
  return animateCart(dialog);
}

export function dismissCart(dialog: HTMLDialogElement | null, dismiss: () => void) {
  if (!dialog?.hasAttribute("data-centred-cart") || !desktop()) return dismissBookingSheet(dialog, dismiss);
  if (dialog.inert) return;
  if (reduced()) return dismiss();
  dialog.inert = true;
  dialog.dataset.cartClosing = "";
  const opening = dialog.getAnimations().find(animation => animation.id === "health-cart-morph" && animation.playState === "running");
  if (opening) {
    opening.reverse();
    dialog.firstElementChild?.getAnimations().forEach(animation => animation.reverse());
  }
  const animation = opening ?? animateCart(dialog, true);
  const finish = () => { if (dialog.isConnected) dismiss(); };
  void animation.finished.then(finish, finish);
}
