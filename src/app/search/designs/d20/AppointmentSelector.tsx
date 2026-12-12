"use client";

import { AvailableSlotCount, UnavailableSlotMessage } from "@/features/booking/shared/SlotAvailability";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { Fragment, useEffect, useLayoutEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { ChevronDown, TriangleAlert } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import { closestPreviewHospital } from "@/features/search/design16HospitalPreview";
import { appointmentDates, DESIGN16_BOOKING_DAYS, indiaDate } from "@/features/booking/appointmentTime";
import { getDesign3BookingSlots } from "@/features/booking/design3Availability";
import { formatBookingDate } from "@/features/booking/format";
import type { AppointmentAvailability, BookingDoctorSummary, TimeSlot } from "@/features/booking/types";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { DoctorConsultationToggle } from "../../doctors/DoctorListingControls";
import RailScrollButton from "@/components/ui/RailScrollButton";
import HospitalPicker from "./HospitalPicker";
import SpecialtyPicker from "./SpecialtyPicker";
import { bookingSpecialties, hasBookablePractice, specialtyPractices } from "@/features/booking/design20/specialtyPractices";
import useMouseDragScroll from "@/components/ui/useMouseDragScroll";
import chip from "../../doctors/DoctorControlChip.module.css";
import styles from "./DoctorCard.module.css";
import { cardLayoutTransition } from "./cardMotion";
import ExecutiveIcon from "@/features/booking/components/ExecutiveIcon";
import ExecutiveSlotTag from "@/features/booking/components/ExecutiveSlotTag";
import executiveStyles from "@/features/booking/components/ExecutiveSlotTag.module.css";

const PREVIEW_SLOTS: TimeSlot[] = [
  ...["09:00 AM", "09:15 AM", "09:30 AM", "09:45 AM", "10:00 AM", "10:15 AM", "10:30 AM", "10:45 AM", "11:00 AM", "11:15 AM", "11:30 AM", "11:45 AM"].map(time => ({ time, available: true, period: "morning" as const })),
  ...["12:00 PM", "12:15 PM", "12:30 PM", "12:45 PM", "01:00 PM", "01:15 PM", "01:30 PM", "01:45 PM", "02:00 PM", "02:15 PM", "02:30 PM", "02:45 PM"].map(time => ({ time, available: true, period: "afternoon" as const })),
];

export default function AppointmentSelector({ doctor, entryHospital, selection, now, onChange, availability: schedule, autoSelectFirst = false, needsReplacementTime = false, showHospitalDirections = false, preserveModeHeight = false, walkInFooter = false, patientDetails, portraitPanel = false, memberAboveHospital = false, compactMobile = false, planner = false, memberName }: {
  doctor: BookingDoctorSummary;
  entryHospital?: string;
  selection: AppointmentSelection;
  now: number;
  availability?: AppointmentAvailability;
  autoSelectFirst?: boolean;
  needsReplacementTime?: boolean;
  patientDetails?: ReactNode;
  portraitPanel?: boolean;
  memberAboveHospital?: boolean;
  compactMobile?: boolean;
  planner?: boolean;
  memberName?: string;
  showHospitalDirections?: boolean;
  preserveModeHeight?: boolean;
  walkInFooter?: boolean;
  onChange: (selection: AppointmentSelection, action?: "available-slot") => void;
}) {
  const dates = appointmentDates(now, DESIGN16_BOOKING_DAYS);
  const locations = doctor.locations?.length ? doctor.locations : [{ name: doctor.hospital, city: doctor.city }];
  const practices = specialtyPractices(doctor.id);
  const specialties = bookingSpecialties(doctor.id);
  const pickingAtEntryHospital = practices && entryHospital && selection.mode === "hospital" && selection.hospital === entryHospital && !selection.specialty;
  const specialtyOptions = pickingAtEntryHospital ? specialties.filter(name => practices?.[name].includes(entryHospital)) : specialties;
  const modeSelections = useRef<Partial<Record<AppointmentSelection["mode"], AppointmentSelection>>>({});
  const hospitals = practices && selection.specialty && Object.hasOwn(practices, selection.specialty)
    ? practices[selection.specialty] : [];
  const visitLocations = practices ? locations.filter(location => hospitals.includes(location.name)) : locations;
  const [specialtyClosing, setSpecialtyClosing] = useState(false);
  const showHospital = selection.mode === "hospital";
  const profile = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: selection.hospital }));
  const onlySpecialty = specialtyOptions.length === 1 ? specialtyOptions[0] : undefined;
  const waitingForSpecialty = specialties.length > 1 && !selection.specialty;
  const waitingForPractice = waitingForSpecialty || !hasBookablePractice(selection);
  const [visitDetailsOpen, setVisitDetailsOpen] = useState(waitingForPractice);
  const availableModes = schedule?.modes ?? (["hospital", "video"] as const).filter(mode => profile?.modes[mode] === true);
  const availableSlots = (date: string, mode = selection.mode, hospital = selection.hospital) => (schedule ? schedule.getSlots(date, mode, hospital, now) : getDesign3BookingSlots(doctor.id, date, mode, hospital, new Date(now), DESIGN16_BOOKING_DAYS, "d20")).filter(slot => slot.available);
  const slots = waitingForPractice ? PREVIEW_SLOTS : availableSlots(selection.date);
  const nextAvailableDate = slots.length === 0
    ? dates.find(date => date > selection.date && availableSlots(date).length > 0)
    : undefined;
  const focusNextSlot = useRef(false);
  const firstExecutiveTime = slots.find(slot => slot.isExecutive)?.time;
  const firstAvailableTime = slots[0]?.time;
  useEffect(() => {
    // Default only an empty selection; never overwrite a visitor's chosen time.
    if (!waitingForPractice && !needsReplacementTime && autoSelectFirst && !selection.time && firstAvailableTime) {
      onChange({ ...selection, time: firstAvailableTime });
    }
  }, [waitingForPractice, needsReplacementTime, autoSelectFirst, firstAvailableTime, selection, onChange]);
  useEffect(() => {
    const specialty = selection.specialty ?? onlySpecialty;
    const eligibleLocations = specialty && practices ? locations.filter(location => practices[specialty]?.includes(location.name)) : locations;
    const nearest = closestPreviewHospital(eligibleLocations.map(location => location.name), profile?.practiceLocations);
    const validHospital = eligibleLocations.some(location => location.name === selection.hospital);
    const canDefault = showHospital && (!practices || Boolean(specialty));
    const hospital = canDefault && !validHospital && nearest ? nearest : selection.hospital;
    if (hospital !== selection.hospital || specialty !== selection.specialty) {
      onChange({ ...selection, specialty, hospital });
    }
  }, [locations, onChange, onlySpecialty, practices, profile?.practiceLocations, selection, showHospital]);
  const months = [...new Set(dates.map(date => date.slice(0, 7)))].map(month => ({
    key: month,
    label: new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }),
    dates: dates.filter(date => date.startsWith(month)),
  }));
  const [timeEdges, setTimeEdges] = useState({ start: false, end: false });
  const [dateEdges, setDateEdges] = useState({ start: false, end: false });
  const [activeMonth, setActiveMonth] = useState(months[0]?.label ?? "");
  const dateStrip = useRef<HTMLDivElement>(null);
  const dateBackButton = useRef<HTMLButtonElement>(null);
  const times = useRef<HTMLDivElement>(null);
  const availabilityKey = JSON.stringify([doctor.id, selection.mode, selection.hospital, selection.date, selection.specialty, waitingForPractice]);
  useMouseDragScroll(dateStrip);
  useMouseDragScroll(times, `${availabilityKey}:${slots.length}`);
  const reduced = useReducedMotion();
  const id = useId();
  const updateDateEdges = () => {
    const strip = dateStrip.current;
    if (!strip) return;
    const start = strip.scrollLeft > 1;
    const end = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
    setDateEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    const anchor = strip.getBoundingClientRect().left + parseFloat(getComputedStyle(strip).paddingLeft);
    let label = months[0]?.label ?? "";
    strip.querySelectorAll<HTMLElement>("[data-month-pill]").forEach(pill => {
      if (pill.getBoundingClientRect().left <= anchor + 1) label = pill.dataset.monthLabel ?? label;
    });
    setActiveMonth(label);
  };
  const updateTimeEdges = () => {
    const strip = times.current;
    if (!strip) return;
    const start = strip.scrollLeft > 1;
    const end = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
    setTimeEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
  };
  useLayoutEffect(() => {
    const strip = times.current;
    if (!strip) return;
    const selected = strip.querySelector<HTMLElement>('[aria-pressed="true"]');
    strip.scrollLeft = selected ? strip.scrollLeft + selected.getBoundingClientRect().left - strip.getBoundingClientRect().left - strip.clientWidth / 2 + selected.offsetWidth / 2 : 0;
    if (selected && focusNextSlot.current) {
      focusNextSlot.current = false;
      selected.focus({ preventScroll: true });
    }
    updateTimeEdges();
    const observer = new ResizeObserver(updateTimeEdges);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [availabilityKey, slots.length]);
  useLayoutEffect(() => {
    const strip = dateStrip.current;
    const selected = strip?.querySelector<HTMLElement>('[aria-pressed="true"], [data-unavailable-active]');
    if (strip && selected) {
      const bounds = strip.getBoundingClientRect();
      const item = selected.getBoundingClientRect();
      const monthWidth = (selected.parentElement?.firstElementChild?.getBoundingClientRect().width ?? 0) + parseFloat(getComputedStyle(strip).paddingLeft);
      const backButton = dateBackButton.current;
      const visibleStart = strip.scrollLeft > 1 && backButton ? backButton.getBoundingClientRect().right : bounds.left + monthWidth;
      if (item.left < visibleStart || item.right > bounds.right) strip.scrollLeft += item.left - bounds.left - strip.clientWidth / 2 + item.width / 2;
    }
    updateDateEdges();
    if (!strip) return;
    const observer = new ResizeObserver(updateDateEdges);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [selection.date, waitingForPractice]);
  const scrollStrip = (kind: "dates" | "times", direction: number) => {
    const strip = kind === "dates" ? dateStrip.current : times.current;
    strip?.scrollBy({ left: direction * strip.clientWidth * .75, behavior: reduced ? "instant" : "smooth" });
  };
  const scrollControls = (kind: "dates" | "times", edges: { start: boolean; end: boolean }) => <div className={styles.scrollControls}>
    <RailScrollButton direction="previous" ref={kind === "dates" ? dateBackButton : undefined} disabled={!edges.start} aria-label={`Earlier ${kind}`} aria-controls={`${id}-${kind}`} onClick={() => scrollStrip(kind, -1)} />
    <RailScrollButton direction="next" disabled={!edges.end} aria-label={`More ${kind}`} aria-controls={`${id}-${kind}`} onClick={() => scrollStrip(kind, 1)} />
  </div>;
  const changeAvailability = (next: AppointmentSelection) => {
    const first = autoSelectFirst && !needsReplacementTime && (specialties.length < 2 || next.specialty) && hasBookablePractice(next)
      ? availableSlots(next.date, next.mode, next.hospital)[0]
      : undefined;
    onChange({ ...next, time: first?.time ?? "" }, first ? "available-slot" : undefined);
  };
  const switchMode = (mode: AppointmentSelection["mode"]) => {
    if (mode === selection.mode) return;
    modeSelections.current[selection.mode] = selection;
    const saved = modeSelections.current[mode];
    const target = saved && dates.includes(saved.date) ? saved : selection;
    const practice = selection.hospitalConfirmed ? selection : target;
    const videoHospital = practices ? hospitals[0] : doctor.hospital;
    const next = { ...target, mode, specialty: practice.specialty, hospitalConfirmed: practice.hospitalConfirmed,
      hospital: practice.hospital || (mode === "video" ? videoHospital ?? "" : ""),
    };
    if (next.time && hasBookablePractice(next) &&
        availableSlots(next.date, mode, next.hospital).some(slot => slot.time === next.time)) {
      onChange(next, "available-slot");
    } else {
      changeAvailability(next);
    }
  };
  const chooseHospital = (hospital: string) => {
    const next = { ...selection, hospital, hospitalConfirmed: true as const };
    if (hospital !== selection.hospital) changeAvailability(next);
    else if (!selection.hospitalConfirmed) onChange(next);
  };
  const chooseSpecialty = (specialty: string) => {
    setSpecialtyClosing(true);
    if (specialty === selection.specialty) return;
    if (!practices) {
      modeSelections.current = {};
      changeAvailability({ ...selection, specialty });
      return;
    }
    const matching = practices[specialty];
    // A location-first booking already identified the site for the initial speciality choice.
    const keepHospital = !selection.specialty && selection.hospitalConfirmed && matching.includes(selection.hospital);
    const hospital = keepHospital ? selection.hospital : selection.mode === "video" ? matching[0]
      : closestPreviewHospital(matching, profile?.practiceLocations) ?? matching[0] ?? "";
    modeSelections.current = {};
    changeAvailability({ ...selection, specialty, hospital, hospitalConfirmed: keepHospital ? true : undefined });
  };
  const chooseDate = (date: string) => {
    // A closed date can be inspected, but it clears the previous time and
    // cannot continue to booking. Only the visitor chooses another date.
    if (date !== selection.date) changeAvailability({ ...selection, date });
  };
  const chooseNextAvailableSlot = () => {
    if (!nextAvailableDate) return;
    const nextSlot = availableSlots(nextAvailableDate)[0];
    if (!nextSlot) return;
    focusNextSlot.current = true;
    onChange({ ...selection, date: nextAvailableDate, time: nextSlot.time }, "available-slot");
  };
  const timeOptions = <div key={availabilityKey} className={styles.scrollRow} data-appointment-time-body data-lenis-prevent-horizontal={compactMobile ? undefined : true}>
        <div className={styles.times} ref={times} id={`${id}-times`} data-d20-times data-rows={slots.length > 4 ? 2 : 1} data-fade-start={timeEdges.start} data-fade-end={timeEdges.end} onScroll={updateTimeEdges} data-lenis-prevent-horizontal={compactMobile ? undefined : true} role="group" aria-labelledby={`${id}-time-title`}>
          {slots.map((slot, index) => {
            const selected = selection.time === slot.time;
            return <Fragment key={slot.time}>
              {(index === 0 || slots[index - 1].period !== slot.period) && <h4 className={styles.timePeriod}>
                <Image className={styles.timePeriodIcon} src={`/booking/time-periods/${slot.period}.svg`} width={27} height={20} sizes="24px" alt="" aria-hidden />
                {slot.period}
              </h4>}
              <button className={`${chip.chip} ${slot.isExecutive ? executiveStyles.slot : ""}`} type="button" data-executive={slot.isExecutive || undefined} aria-pressed={selected} aria-label={`Choose ${slot.time}${slot.isExecutive ? ", executive slot" : ""} on ${formatBookingDate(selection.date)}`} onClick={() => onChange({ ...selection, time: slot.time })}>
              {slot.isExecutive && <ExecutiveIcon selected={selected} />}
              <span className={executiveStyles.slotLabel}>{slot.time}</span>
              {slot.isExecutive && selected && <span key={`${selection.date}:${selection.hospital}:${slot.time}`} className={executiveStyles.shimmer} aria-hidden />}
            </button></Fragment>;
          })}
        </div>
        {!compactMobile && scrollControls("times", timeEdges)}
      </div>;
  const emptyMessage = <UnavailableSlotMessage nextDate={nextAvailableDate} onChooseDate={chooseNextAvailableSlot} />;
  const inlineEmptyDate = !walkInFooter && <div id={`${id}-unavailable-date`} role="status" aria-atomic="true">
    {slots.length === 0 && <><div className={styles.unavailableNotice}>{emptyMessage}</div><WalkInContact /></>}
  </div>;
  const hospitalField = (showHospital || (specialties.length === 0 && preserveModeHeight && availableModes.includes("hospital"))) &&
    <section className={styles.fieldset} data-appointment-hospital={specialties.length === 0 || undefined} data-reserved={!showHospital || undefined}
      aria-hidden={!showHospital || undefined} inert={!showHospital || undefined} aria-labelledby={`${id}-hospital-title`}>
      <h3 className={styles.fieldTitle} data-appointment-field-heading id={`${id}-hospital-title`}>Hospital</h3>
      <HospitalPicker key={`${selection.mode}-${portraitPanel}`} doctor={profile} selectedDate={selection.date} now={now}
        doctorName={doctor.name} value={selection.hospital} locations={visitLocations}
        showDirections={showHospitalDirections} distanceKm={profile?.practiceLocations?.find(location => location.hospital === selection.hospital)?.distanceKm}
        onChange={chooseHospital} />
    </section>;
  const memberField = patientDetails && <section className={styles.fieldset} data-appointment-patient data-portrait-member={portraitPanel || undefined} aria-label={compactMobile ? "Selected booking member" : undefined} aria-labelledby={compactMobile ? undefined : `${id}-patient-title`}>
    {!compactMobile && <h3 className={styles.fieldTitle} data-appointment-field-heading id={`${id}-patient-title`}>Booking for</h3>}
    {patientDetails}
  </section>;
  const memberFirst = portraitPanel || !memberAboveHospital;
  const visitFields = <>
    {memberFirst && memberField}
    {availableModes.length > 1 && <div className={styles.consultationControl} data-appointment-mode><DoctorConsultationToggle mode={selection.mode} availableModes={availableModes} iconVariant="availability" onModeChange={switchMode} /></div>}
    {!memberFirst && memberField}
    {specialties.length > 0 ? <div className={styles.practiceFields} data-appointment-hospital>
      <section className={styles.fieldset} aria-labelledby={`${id}-specialty-title`}>
        <h3 className={styles.fieldTitle} data-appointment-field-heading id={`${id}-specialty-title`}>Speciality</h3>
        <SpecialtyPicker options={specialtyOptions} value={selection.specialty} onChange={chooseSpecialty}
          autoOpen={specialtyOptions.length > 1 && !selection.specialty} onSelectionClosed={() => setSpecialtyClosing(false)} />
      </section>
      {selection.specialty && hospitalField}
    </div> : hospitalField}
  </>;
  const showVisitFields = visitDetailsOpen || waitingForPractice;
  const visitDisclosure = planner && <div className={styles.visitDisclosure}>
    <button type="button" aria-expanded={showVisitFields} aria-controls={`${id}-visit`} aria-disabled={waitingForPractice || undefined}
      onClick={() => { if (!waitingForPractice) setVisitDetailsOpen(!visitDetailsOpen); }}>
      <span><strong>Visit details{memberName && ` · ${memberName}`}</strong>
        <span>{showHospital ? selection.hospital || "Choose a hospital" : "Video consultation"}</span></span>
      <ChevronDown size={16} aria-hidden />
    </button>
    <div id={`${id}-visit`} hidden={!showVisitFields}>{showVisitFields && visitFields}</div>
  </div>;
  const availability = <motion.div data-appointment-availability data-waiting-for-practice={waitingForPractice || undefined} layout={reduced ? false : "position"} layoutDependency={`${selection.mode}:${selection.hospital}`} transition={{ layout: cardLayoutTransition }} className={styles.picker}>
    <section className={styles.fieldset} inert={waitingForPractice || undefined} aria-labelledby={`${id}-date-title`}><div className={styles.timeHeading} data-appointment-field-heading><h3 id={`${id}-date-title`}>Select date</h3></div><div className={styles.scrollRow} data-date-row data-lenis-prevent-horizontal><div className={styles.dates} id={`${id}-dates`} ref={dateStrip} onScroll={updateDateEdges} data-fade-start={dateEdges.start} data-fade-end={dateEdges.end} data-lenis-prevent-horizontal>{months.map(month => <div key={month.key} className={styles.monthGroup}>
      <span className={styles.monthPill} data-month-pill data-month-label={month.label} aria-hidden><span>{month.label}</span></span>{month.dates.map(date => {
      const available = waitingForPractice || availableSlots(date).length > 0;
      const unavailableActive = !available && selection.date === date;
      const value = new Date(`${date}T12:00:00Z`);
      return <button key={date} type="button" aria-disabled={!available || undefined} aria-pressed={available && selection.date === date} aria-current={date === indiaDate(now) ? "date" : undefined}
        data-unavailable-active={unavailableActive || undefined}
        aria-describedby={unavailableActive ? `${id}-unavailable-date` : undefined}
        aria-label={`${formatBookingDate(date)}${available ? "" : ", no slots available"}`} onClick={() => chooseDate(date)}>
        <span>{value.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })}</span><strong>{value.getUTCDate()}</strong>
      </button>;
    })}</div>)}</div><span className={styles.stickyMonth} data-appointment-sticky-month aria-hidden><span>{activeMonth}</span></span>{scrollControls("dates", dateEdges)}</div>
      {!compactMobile && !needsReplacementTime && inlineEmptyDate}
    </section>
    {visitDisclosure}
    {(slots.length > 0 || needsReplacementTime || compactMobile) && <section className={styles.fieldset} aria-labelledby={`${id}-time-title`}>
      <div className={styles.timeHeading} data-appointment-field-heading>
        <div className={styles.timeHeadingText}>
          <h3 id={`${id}-time-title`}>Select time</h3>
          {!waitingForPractice && <AvailableSlotCount count={slots.length} />}
        </div>
        {firstExecutiveTime && <ExecutiveSlotTag discovery selection={{ ...selection, time: firstExecutiveTime }} />}
      </div>
      <div className={styles.slotWarningRegion} aria-hidden={!needsReplacementTime}>
        <div className={styles.slotWarningClip}>
          <p role={needsReplacementTime ? "alert" : undefined} className={styles.slotWarning}>
            <TriangleAlert aria-hidden />
            <span>That time is no longer available. Choose another time. Your other selections are saved.</span>
          </p>
        </div>
      </div>
      {waitingForPractice ? <div className={styles.pendingPractice}>
        <div inert aria-hidden>{timeOptions}</div>
        <p role="status">{waitingForSpecialty
          ? "Choose a specialty to view available time slots."
          : "Choose a hospital to view available time slots."}</p>
      </div> : slots.length === 0 ? inlineEmptyDate : timeOptions}
    </section>}
  </motion.div>;
  return <div className={styles.picker} data-appointment-selector data-no-slots={slots.length === 0 || undefined} data-preserve-mode-height={preserveModeHeight || undefined}>
    {!planner && visitFields}
    {availability}
    {walkInFooter && slots.length === 0 && <div id={`${id}-unavailable-date`} className={`${styles.unavailableNotice} ${styles.expandedNotice}`} data-slot-empty-body role="status" aria-atomic="true">
      <div>
        {emptyMessage}
      </div>
    </div>}
  </div>;
}

export function WalkInContact() {
  return <p className={styles.walkInContact}>For walk-in appointments, call <a href="tel:18003090309"><BookingActionLabel>180 0309 0309</BookingActionLabel></a></p>;
}
