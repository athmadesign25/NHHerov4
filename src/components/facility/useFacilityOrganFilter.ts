"use client";

import { useState, useSyncExternalStore } from "react";

const query = "(max-width: 768px)";
function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export default function useFacilityOrganFilter() {
  const mobile = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  const [selection, setOrgan] = useState<string | null>(null);
  return { showOrganFilters: mobile, organ: mobile ? selection : null, setOrgan };
}
