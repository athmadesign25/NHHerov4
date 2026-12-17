"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Loader2, LocateFixed } from "lucide-react";
import { requestDoctorCity } from "@/features/search/doctorLocation";
import styles from "./SearchCityPicker.module.css";

export function useCityLookup() {
  const generation = useRef(0);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useLayoutEffect(() => () => { generation.current++; }, []);

  function cancel() {
    generation.current++;
    pending.current = false;
    setBusy(false);
    setMessage("");
  }

  async function locate(onCity: (city: string) => void | string) {
    if (pending.current) return;
    const request = ++generation.current;
    const source = new URL(window.location.href);
    const sameLocation = () => {
      const url = new URL(window.location.href);
      return url.pathname === source.pathname && ["location", "city", "cityId", "hospital"].every(
        key => url.searchParams.get(key) === source.searchParams.get(key)
      );
    };
    const current = () => generation.current === request && sameLocation();
    pending.current = true;
    setBusy(true);
    setMessage("");
    const result = await requestDoctorCity(current);
    if (generation.current !== request) return;
    pending.current = false;
    setBusy(false);
    if (!sameLocation()) return;
    if (result.city === undefined) setMessage(result.error);
    else {
      const feedback = onCity(result.city);
      if (feedback) setMessage(feedback);
    }
  }

  return { busy, message, locate, cancel };
}

export default function UseMyLocationRow({ lookup, onCity, onStart }: {
  onStart?: () => void;
  lookup: ReturnType<typeof useCityLookup>;
  onCity: (city: string) => void | string;
}) {
  return <li>
    <button type="button" className={`${styles.option} ${styles.deviceAction}`}
      aria-disabled={lookup.busy} onClick={() => { if (!lookup.busy) { onStart?.(); void lookup.locate(onCity); } }}>
      {lookup.busy ? <Loader2 className={styles.spinner} aria-hidden /> : <LocateFixed aria-hidden />}
      <span>{lookup.busy ? "Finding your city…" : "Use my location"}</span>
    </button>
    <div role="status" aria-atomic="true">
      {lookup.busy && <span className={styles.srOnly}>Finding your city…</span>}
      {lookup.message && <p className={styles.deviceFeedback}>{lookup.message}</p>}
    </div>
  </li>;
}
