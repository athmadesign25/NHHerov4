"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { dismissBookingSheet } from "@/features/booking/shared/dismissBookingSheet";
import Image from "next/image";
import RailScrollButton from "@/components/ui/RailScrollButton";
import { healthPackageArtwork } from "./healthCardContent";
import { useReducedMotion } from "framer-motion";
import { formatBookingDate } from "@/features/booking/shared/dates";
import useMouseDragScroll from "@/components/ui/useMouseDragScroll";
import { getHealthSlots, healthDateKey, healthDates, type HealthItem } from "./catalog";
import HealthDialog from "./HealthDialog";
import styles from "./HealthCheckout.module.css";
import { AvailableSlotCount, UnavailableSlotMessage } from "@/features/booking/shared/SlotAvailability";
import availability from "@/features/booking/shared/SlotAvailability.module.css";
import { guidedSummaryStyles } from "@/features/booking/shared/paymentStyles";
import chip from "@/components/ui/search-location/ControlChip.module.css";

function revealDate(strip: HTMLDivElement | null, button: HTMLButtonElement) {
  if (!strip) return;
  const insets = getComputedStyle(strip);
  const left = strip.scrollLeft + parseFloat(insets.scrollPaddingInlineStart);
  const right = strip.scrollLeft + strip.clientWidth - parseFloat(insets.scrollPaddingInlineEnd);
  if (button.offsetLeft < left || button.offsetLeft + button.offsetWidth > right) {
    strip.scrollTo({ left: button.offsetLeft + button.offsetWidth / 2 - strip.clientWidth / 2, behavior: "instant" });
  }
}

export default function HealthSlotPicker({ item, centre, centreId, initialDate, initialTime, onSave, onClose }: {
  item: HealthItem; centre: string; centreId?: string; initialDate: string; initialTime: string;
  onSave: (date: string, time: string) => void; onClose: () => void;
}) {
  const id = useId();
  const reduced = useReducedMotion();
  const image = item.kind === "package" ? healthPackageArtwork(item) : item.image;
  const dates = useMemo(() => healthDates(), []);
  const months = useMemo(() => [...new Set(dates.map(value => value.slice(0, 7)))], [dates]);
  const [date, setDate] = useState(dates.includes(initialDate) ? initialDate : dates[0]);
  const [time, setTime] = useState(initialTime);
  const slots = getHealthSlots(date, undefined, centreId);
  const nextDate = slots.length ? undefined : dates.find(day => day > date && getHealthSlots(day, undefined, centreId).length > 0);
  const dateStrip = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: true });
  const [activeMonth, setActiveMonth] = useState(months[0]);
  const monthLabel = (value: string) => new Date(`${value}-01T12:00:00Z`).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });
  useMouseDragScroll(dateStrip, true);

  useEffect(() => {
    const strip = dateStrip.current;
    if (!strip) return;
    const update = () => {
      setEdges({ start: strip.scrollLeft > 1, end: strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1 });
      const anchor = strip.scrollLeft + parseFloat(getComputedStyle(strip).scrollPaddingInlineStart);
      let current = months[0];
      strip.querySelectorAll<HTMLElement>("[data-month]").forEach(group => {
        if (group.offsetLeft <= anchor) current = group.dataset.month ?? current;
      });
      setActiveMonth(current);
    };
    const selection = strip.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
    if (selection) revealDate(strip, selection);
    update();
    strip.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    return () => { strip.removeEventListener("scroll", update); observer.disconnect(); };
  }, [months]);

  function chooseDate(day: string) {
    setDate(day);
    setTime(day === initialDate && getHealthSlots(day, undefined, centreId).includes(initialTime) ? initialTime : "");
  }

  const scrollDates = (direction: number) => dateStrip.current?.scrollBy({ left: direction * dateStrip.current.clientWidth * .75, behavior: reduced ? "instant" : "smooth" });

  const footer = <div className={styles.slotActions}>
    <button type="button" className={guidedSummaryStyles.primary} disabled={!slots.includes(time)} onClick={event => {
      if (getHealthSlots(date, undefined, centreId).includes(time)) dismissBookingSheet(event.currentTarget.closest("dialog"), () => onSave(date, time));
      else setTime("");
    }}>Confirm time</button>
  </div>;
  return <HealthDialog title="Choose a visit time" onClose={onClose} slotPicker
    layoutKey={slots.length ? "available" : "empty"} footer={footer}>
    <div className={styles.slotPanel}>
      <div className={styles.slotIdentity}>
        {image && <Image src={image} alt="" width={320} height={240} sizes="(max-width: 767px) 64px, 240px" />}
        <div><strong>{item.name}</strong><p>{centre}</p></div>
      </div>
      <div className={styles.slotFields}>
        <div className={styles.fieldHeading}><h3 id={`${id}-dates-heading`}>Select date</h3></div>
        <div className={styles.dateWrap} data-start={edges.start} data-end={edges.end}>
          <div ref={dateStrip} id={`${id}-dates`} className={styles.dates} data-lenis-prevent-horizontal role="group" aria-labelledby={`${id}-dates-heading`}>
            {months.map(month => <div className={styles.monthGroup} data-month={month} key={month}>
              <span className={styles.monthMarker} aria-hidden>{monthLabel(month)}</span>
              {dates.filter(value => value.startsWith(month)).map(value => {
                const day = new Date(`${value}T12:00:00Z`);
                const available = getHealthSlots(value, undefined, centreId).length > 0;
                return <button type="button" key={value} data-date={value} data-unavailable={!available || undefined} aria-pressed={value === date} aria-current={value === healthDateKey(new Date()) ? "date" : undefined} aria-label={`${formatBookingDate(value)}${available ? "" : ", no slots available"}`} onFocus={event => revealDate(dateStrip.current, event.currentTarget)} onClick={() => chooseDate(value)}><span>{day.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })}</span><strong>{day.getUTCDate()}</strong></button>;
              })}
            </div>)}
          </div>
          <span className={styles.stickyMonth} aria-hidden>{monthLabel(activeMonth ?? dates[0].slice(0, 7))}</span>
          <div className={styles.dateControls}>
            <RailScrollButton direction="previous" disabled={!edges.start} aria-label="Earlier dates" aria-controls={`${id}-dates`} onClick={() => scrollDates(-1)} />
            <RailScrollButton direction="next" disabled={!edges.end} aria-label="More dates" aria-controls={`${id}-dates`} onClick={() => scrollDates(1)} />
          </div>
        </div>
        <div className={styles.fieldHeading}><h3 id={`${id}-times-heading`}>Select time</h3><AvailableSlotCount count={slots.length} /></div>
        {slots.length > 0 && <div className={styles.times} role="group" aria-labelledby={`${id}-times-heading`}>
          {slots.map(slot => <button type="button" key={slot} className={chip.chip} aria-pressed={time === slot} onClick={() => setTime(slot)}>{slot}</button>)}
        </div>}
        {!slots.length && <div role="status" className={availability.notice}>
          <UnavailableSlotMessage nextDate={nextDate} onChooseDate={day => {
            chooseDate(day);
            dateStrip.current?.querySelector<HTMLButtonElement>(`[data-date="${day}"]`)?.focus({ preventScroll: true });
          }} />
        </div>}
      </div>
    </div>
  </HealthDialog>;
}
