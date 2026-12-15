import { dismissBookingSheet } from "../../shared/dismissBookingSheet";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { ageFromDateOfBirth, earliestMemberBirthDate, localDateValue } from "../../memberRegistration";
import BirthDateWheel from "./BirthDateWheel";
import member from "./MemberSelection.module.css";
import styles from "./BirthDatePicker.module.css";

const months = Array.from({ length: 12 }, (_, index) =>
  new Date(2000, index, 1).toLocaleDateString("en-IN", { month: "long" }));
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
function inMonth(year: number, month: number, day: number) {
  return new Date(year, month, Math.min(day, daysInMonth(year, month)));
}

type Props = {
  value: string;
  mobile: boolean;
  trigger: RefObject<HTMLElement | null>;
  onChoose: (value: string) => void;
  onDismiss: () => void;
};

export default function BirthDatePicker({ value, mobile, trigger, onChoose, onDismiss }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dismissBookingSheet(dialog.current, onDismiss);
  const focusDay = useRef(false);
  const backdropPress = useRef(false);
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const first = earliestMemberBirthDate(today);
  const [date, setDate] = useState(() => {
    if (ageFromDateOfBirth(value, today) === null) return today;
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  });
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const firstMonth = year === first.getFullYear() ? first.getMonth() : 0;
  const lastMonth = year === today.getFullYear() ? today.getMonth() : 11;
  const firstDay = year === first.getFullYear() && month === firstMonth ? first.getDate() : 1;
  const lastDay = year === today.getFullYear() && month === lastMonth ? today.getDate() : daysInMonth(year, month);
  const clamp = (next: Date) => next < first ? first : next > today ? today : next;
  const selectMonth = (next: number) => setDate(previous => clamp(inMonth(previous.getFullYear(), next, previous.getDate())));
  const selectYear = (next: number) => setDate(previous => clamp(inMonth(next, previous.getMonth(), previous.getDate())));

  useLayoutEffect(() => {
    const element = dialog.current;
    const opener = trigger.current;
    element?.showModal();
    return () => {
      element?.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [trigger]);
  useLayoutEffect(() => {
    dialog.current?.querySelector<HTMLElement>('[role="spinbutton"], [data-current-day]')?.focus({ preventScroll: true });
  }, [mobile]);
  useLayoutEffect(() => {
    if (!focusDay.current) return;
    focusDay.current = false;
    dialog.current?.querySelector<HTMLButtonElement>("[data-current-day]")?.focus({ preventScroll: true });
  }, [date]);

  const moveInGrid = (event: KeyboardEvent) => {
    const offsets: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -date.getDay(), End: 6 - date.getDay(),
    };
    let next: Date;
    if (event.key in offsets) next = new Date(year, month, day + offsets[event.key]);
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const step = event.key === "PageUp" ? -1 : 1;
      next = inMonth(year, month + step * (event.shiftKey ? 12 : 1), day);
    } else return;
    event.preventDefault();
    focusDay.current = true;
    setDate(clamp(next));
  };
  const offset = new Date(year, month, 1).getDay();
  const length = daysInMonth(year, month);
  const caption = `${months[month]} ${year}`;

  return <dialog ref={dialog} className={styles.dialog} data-mobile={mobile || undefined}
    aria-labelledby={id} data-lenis-prevent
    onKeyDown={event => { if (event.key === "Escape" || event.key === "Tab") event.stopPropagation(); }}
    onCancel={event => { event.stopPropagation(); event.preventDefault(); close(); }}
    onPointerDown={event => { backdropPress.current = event.target === event.currentTarget; }}
    onPointerCancel={() => { backdropPress.current = false; }}
    onClick={event => {
      if (backdropPress.current && event.target === event.currentTarget) close();
      backdropPress.current = false;
    }}>
    <div className={styles.panel}>
      <header className={styles.header} data-booking-header="modal">
        <h2 id={id}>Date of birth</h2>
        <button type="button" className={member.close} onClick={close} aria-label="Close date of birth picker"><X aria-hidden /></button>
      </header>
      {mobile ? <>
        <div className={styles.wheels}>
          <BirthDateWheel label="Day" min={firstDay} max={lastDay} value={day}
            onChange={next => setDate(previous => clamp(inMonth(previous.getFullYear(), previous.getMonth(), next)))} />
          <BirthDateWheel label="Month" min={firstMonth + 1} max={lastMonth + 1} value={month + 1} names={months}
            onChange={next => selectMonth(next - 1)} />
          <BirthDateWheel label="Year" min={first.getFullYear()} max={today.getFullYear()} value={year} onChange={selectYear} />
        </div>
        <button type="button" className={member.primary} onClick={() => dismissBookingSheet(dialog.current, () => onChoose(localDateValue(date)))}>Done</button>
      </> : <>
        <div className={styles.navigation}>
          <span className={styles.selectControl}>
            <select aria-label="Month" value={month} onChange={event => selectMonth(Number(event.target.value))}>
              {months.map((name, index) => <option key={name} value={index} disabled={index < firstMonth || index > lastMonth}>{name}</option>)}
            </select>
            <ChevronDown aria-hidden />
          </span>
          <span className={styles.selectControl}>
            <select aria-label="Year" value={year} onChange={event => selectYear(Number(event.target.value))}>
              {Array.from({ length: today.getFullYear() - first.getFullYear() + 1 }, (_, index) => today.getFullYear() - index)
                .map(option => <option key={option}>{option}</option>)}
            </select>
            <ChevronDown aria-hidden />
          </span>
          <button type="button" aria-label="Previous month" disabled={year === first.getFullYear() && month === firstMonth}
            onClick={() => selectMonth(month - 1)}><ChevronLeft aria-hidden /></button>
          <button type="button" aria-label="Next month" disabled={year === today.getFullYear() && month === lastMonth}
            onClick={() => selectMonth(month + 1)}><ChevronRight aria-hidden /></button>
        </div>
        <span className={styles.srOnly} aria-live="polite">{caption}</span>
        <table className={styles.calendar} role="grid" aria-label={caption} onKeyDown={moveInGrid}>
          <thead><tr>{weekdays.map(weekday => <th key={weekday} scope="col" abbr={weekday}>{weekday.slice(0, 2)}</th>)}</tr></thead>
          <tbody>{Array.from({ length: Math.ceil((offset + length) / 7) }, (_, week) => <tr key={week}>
            {weekdays.map((weekday, index) => {
              const number = week * 7 + index - offset + 1;
              if (number < 1 || number > length) return <td key={weekday} />;
              const cellDate = new Date(year, month, number);
              const iso = localDateValue(cellDate);
              return <td key={weekday} aria-selected={iso === value}>
                <button type="button" disabled={number < firstDay || number > lastDay}
                  aria-label={cellDate.toLocaleDateString("en-IN", { dateStyle: "full" })}
                  aria-current={cellDate.getTime() === today.getTime() ? "date" : undefined}
                  tabIndex={number === day ? 0 : -1} data-current-day={number === day || undefined}
                  onClick={() => onChoose(iso)}>{number}</button>
              </td>;
            })}
          </tr>)}</tbody>
        </table>
      </>}
    </div>
  </dialog>;
}
