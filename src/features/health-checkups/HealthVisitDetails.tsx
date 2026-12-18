import { CalendarDays, ClipboardList, Clock3, FlaskConical, MapPin, Package } from "lucide-react";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import BookingAvatar from "@/features/booking/shared/BookingAvatar";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import { confirmationStyles as row } from "@/features/booking/shared/BookingConfirmation";
import { formatBookingDate } from "@/features/booking/shared/dates";
import { memberDescription, patientAvatar } from "@/features/booking/shared/patients";
import type { SavedPatient } from "@/features/booking/shared/types";
import { cartRequiresSlot, money, type HealthFacility, type HealthItem } from "./catalog";
import HealthAddMoreButton from "./HealthAddMoreButton";
import HealthCartItems from "./HealthCartItems";
import HealthFacilityDirections from "./HealthFacilityDirections";
import LabPreparationNote from "./LabPreparationNote";
import styles from "./HealthVisitDetails.module.css";

interface Props {
  centrePending?: boolean;
  onChangeCentre?: () => void;
  facility: HealthFacility;
  items: HealthItem[];
  member?: SavedPatient;
  date: string;
  time: string;
  onRemove?: (id: string) => void;
  onAddMore?: () => void;
  onChooseTime?: () => void;
}

function itemDescription(item: HealthItem) {
  if (item.kind === "test") return "Lab test";
  return item.testCount > 0 ? `${item.testCount} ${item.testCount === 1 ? "test" : "tests"} & checks` : "Health package";
}

export default function HealthVisitDetails({ onAddMore, centrePending, onChangeCentre, facility, items, member, date, time, onRemove, onChooseTime }: Props) {
  const preparation = [...new Set(items.filter(item => item.kind === "package").map(item => item.preparation?.trim()).filter((note): note is string => Boolean(note)))];
  const showCity = facility.city && !facility.name.toLowerCase().includes(facility.city.toLowerCase());
  const scheduled = cartRequiresSlot(items);
  return <div className={row.details}>
    {member && <div className={row.row}>
      <BookingAvatar src={patientAvatar(member)} name={member.patient.name} colorfulInitials />
      <div><p className={row.value}><span className={row.srOnly}>Booked for </span>{member.patient.name}</p><p className={row.supporting}>{memberDescription(member.patient)}</p></div>
    </div>}
    <div className={styles.selection}>
      {onRemove ? <HealthCartItems compact animateRows items={items} onRemove={onRemove} summaryLabel={itemDescription} />
        : <ul className={styles.items} aria-label="Selected packages and tests">
        {items.map(item => {
          const ItemIcon = item.kind === "package" ? Package : FlaskConical;
          return <li key={item.id} className={row.row}>
            <span className={row.detailIcon}><ItemIcon aria-hidden /></span>
            <div><p className={row.value}>{item.name}</p><p className={row.supporting}>{itemDescription(item)} · {money(item.price)}</p><LabPreparationNote item={item} /></div>
          </li>;
        })}
      </ul>}
      {onAddMore && <HealthAddMoreButton onClick={onAddMore} />}
    </div>
    <div className={row.row} data-confirmation-location>
      <span className={row.detailIcon}><MapPin aria-hidden /></span>
      <div><p className={row.value}>{centrePending ? "Choose where to visit" : <ClinicLocationName location={facility.name} directions={<HealthFacilityDirections facility={facility} />} />}</p>{onChangeCentre && <button type="button" className={styles.link} onClick={onChangeCentre}><BookingActionLabel>{centrePending ? "Choose a centre" : "Change centre"}</BookingActionLabel></button>}{!centrePending && showCity && <p className={row.supporting}>{facility.city}</p>}</div>
    </div>
    {!centrePending && <div className={row.row} data-confirmation-slot>
      <span className={row.detailIcon}>{scheduled ? <CalendarDays aria-hidden /> : <Clock3 aria-hidden />}</span>
      {scheduled ? <div className={row.inlineDetail}>
        <p className={row.value}>{date && time ? `${formatBookingDate(date, "short")} · ${time}` : "Choose a time for your visit"}</p>
        {onChooseTime && <button type="button" className={styles.link} aria-haspopup="dialog" onClick={onChooseTime}><BookingActionLabel>{time ? "Edit time" : "Choose time"}</BookingActionLabel></button>}
      </div> : <div className={styles.labVisit}>
        <p className={`${row.value} ${styles.labHours}`}>
          <span>General lab visit timings</span>
          <span><time dateTime="10:00">10 AM</time> to <time dateTime="16:00">4 PM</time></span>
        </p>
        <p className={row.supporting}>You can visit any day this week to get your tests done.</p>
      </div>}
    </div>}
    {preparation.length > 0 && <div className={row.row}>
      <span className={row.detailIcon}><ClipboardList aria-hidden /></span>
      <div><p className={row.value}>Before your visit</p>{preparation.map(note => <p key={note} className={row.supporting}>{note}</p>)}</div>
    </div>}
  </div>;
}
