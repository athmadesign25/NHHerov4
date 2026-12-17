// Restore the preview sign-in across module navigation and page reloads.
// Storage flags remain compatible with the combined booking/search previews.
// No phone numbers, OTPs, identities or patient details are persisted here.
let signedIn = false;
let restored = false;
const SCENARIO_KEY = "nh:demo-account";
let newPatientDemo = false;

/** Persist only a scenario flag, never the entered mobile number or member details. */
export function isNewPatientDemoSession(): boolean {
  if (!getDemoSession()) return false;
  for (const key of ["sessionStorage", "localStorage"] as const) {
    try {
      const scenario = window[key].getItem(SCENARIO_KEY);
      if (scenario !== null) return scenario === "new-patient";
    } catch { /* Use the in-memory scenario when storage is unavailable. */ }
  }
  return newPatientDemo;
}

function storedSession(): boolean | null {
  let value = false;
  let readable = false;
  for (const key of ["localStorage", "sessionStorage"] as const) {
    try { value ||= window[key].getItem("isLoggedIn") === "true"; readable = true; }
    catch { /* Keep the preview usable with site storage disabled. */ }
  }
  return readable ? value : null;
}

export function getDemoSession() {
  if (typeof window === "undefined") return false;
  if (!restored) {
    signedIn = storedSession() ?? signedIn;
    restored = true;
  }
  return signedIn;
}

export function setDemoSession(next: boolean, firstMemberDemo?: boolean) {
  if (!next) newPatientDemo = false;
  else if (firstMemberDemo !== undefined) newPatientDemo = firstMemberDemo;
  else newPatientDemo = isNewPatientDemoSession();
  restored = true;
  signedIn = next;
  for (const key of ["localStorage", "sessionStorage"] as const) {
    try {
      if (next) {
        window[key].setItem("isLoggedIn", "true");
        window[key].setItem(SCENARIO_KEY, newPatientDemo ? "new-patient" : "returning");
      }
      else { window[key].removeItem("isLoggedIn"); window[key].removeItem("userName"); window[key].removeItem(SCENARIO_KEY); window[key].removeItem("nh:health:last-booked-unit"); }
    } catch { /* The current tab's in-memory sign-in remains available. */ }
  }
  window.dispatchEvent(new CustomEvent("login-state-changed", { detail: { signedIn: next } }));
}

export function subscribeDemoSession(listener: () => void) {
  const changed = (event: Event) => {
    if (event instanceof CustomEvent && typeof event.detail?.signedIn === "boolean") signedIn = event.detail.signedIn;
    else signedIn = storedSession() ?? signedIn;
    listener();
  };
  const storageChanged = (event: StorageEvent) => {
    if (event.key !== "isLoggedIn" && event.key !== null) return;
    if (event.newValue !== "true") {
      signedIn = false;
      try { sessionStorage.removeItem("isLoggedIn"); } catch { /* Already signed out in memory. */ }
    } else signedIn = true;
    listener();
  };
  window.addEventListener("login-state-changed", changed);
  window.addEventListener("storage", storageChanged);
  return () => { window.removeEventListener("login-state-changed", changed); window.removeEventListener("storage", storageChanged); };
}
