/** Keep a native sheet in the top layer until its downward exit finishes. */
export function dismissBookingSheet(dialog: HTMLDialogElement | null, dismiss: () => void) {
  if (!dialog || !getComputedStyle(dialog).getPropertyValue("--booking-sheet-travel").trim() ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) {
    dismiss();
    return;
  }
  if (dialog.hasAttribute("data-sheet-exiting")) return;
  dialog.setAttribute("data-sheet-exiting", "");
  dialog.inert = true;
  const finish = () => { if (dialog.isConnected) dismiss(); };
  const motion = dialog.getAnimations().find(animation => animation.effect instanceof KeyframeEffect && animation.effect.target === dialog);
  if (motion) void motion.finished.then(finish, finish);
  else finish();
}
