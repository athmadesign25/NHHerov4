"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, LocateFixed } from "lucide-react";
import { isValidPincode } from "../../pincodeLookup";
import MemberTextField from "./MemberTextField";
import styles from "./MemberForm.module.css";

export default function PincodeField({ id, value, error, disabled, onChange }: {
  id: string; value: string; error?: string; disabled: boolean; onChange: (value: string) => void;
}) {
  const request = useRef<AbortController | null>(null);
  const detectButton = useRef<HTMLButtonElement>(null);
  const [detecting, setDetecting] = useState(false);
  const [locationError, setLocationError] = useState("");
  useEffect(() => () => { request.current?.abort(); }, []);
  const detect = () => {
    if (disabled || (request.current && !request.current.signal.aborted && detecting)) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLocationError("");
    if (!window.isSecureContext || !navigator.geolocation) { setLocationError("Location isn’t available. Please enter your pincode manually."); return; }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      if (controller.signal.aborted) return;
      try {
        if (coords.accuracy > 1000) throw new Error("Your location isn’t precise enough. Please enter your pincode manually.");
        const response = await fetch("/api/location/pincode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ latitude: Number(coords.latitude.toFixed(3)), longitude: Number(coords.longitude.toFixed(3)) }), signal: controller.signal });
        const result: unknown = await response.json();
        if (controller.signal.aborted) return;
        if (response.ok && result && typeof result === "object" && "pincode" in result && isValidPincode(result.pincode)) {
          const restoreInputFocus = document.activeElement === detectButton.current;
          onChange(result.pincode);
          if (restoreInputFocus) requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
        } else {
          throw new Error(result && typeof result === "object" && "error" in result && typeof result.error === "string" ? result.error : "We couldn’t find your pincode. Please enter it manually.");
        }
      } catch (failure) {
        if (!controller.signal.aborted) setLocationError(failure instanceof Error && failure.name !== "TypeError" ? failure.message : "Pincode detection is unavailable. Please enter it manually.");
      } finally { if (!controller.signal.aborted) setDetecting(false); }
    }, failure => {
      if (controller.signal.aborted) return;
      setDetecting(false);
      setLocationError(failure.code === 1 ? "Location permission is off. Allow it in browser settings or enter your pincode manually." : "We couldn’t detect your location. Please enter your pincode manually.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  };
  return <div className={styles.pincodeField}>
    <MemberTextField id={id} name="pincode" label="Pincode" required autoComplete="postal-code" inputMode="numeric" maxLength={6} value={value} disabled={disabled} error={error}
      trailing={isValidPincode(value)
        ? <span className={styles.validTick} role="img" aria-label="Valid pincode format"><Check aria-hidden /></span>
        : <button ref={detectButton} type="button" className={styles.detectButton} disabled={disabled || detecting} onClick={detect} aria-label="Auto detect pincode using your location" aria-describedby={locationError ? `${id}-location-error` : undefined}><span className={detecting ? styles.detectSpinner : undefined}>{detecting ? <LoaderCircle aria-hidden /> : <LocateFixed aria-hidden />}</span><BookingActionLabel>{detecting ? "Detecting…" : "Auto Detect"}</BookingActionLabel></button>}
      onChange={event => { request.current?.abort(); setDetecting(false); setLocationError(""); onChange(event.target.value.replace(/\D/g, "")); }} />
    {locationError && <p id={`${id}-location-error`} className={styles.error} role="alert">{locationError}</p>}
  </div>;
}
