"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import styles from "@/components/ui/profile/ProfilePage.module.css";

export default function ProfileReadingList({ items, kind }: {
  items: readonly string[];
  kind: "qualifications" | "treatments";
}) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const limit = kind === "qualifications" ? 3 : 6;
  const remaining = items.length - limit;
  const visible = expanded || remaining <= 1 ? items : items.slice(0, limit);
  return <div>
    <ul id={listId} className={kind === "qualifications" ? styles.credentials : styles.clinicalList}>
      {visible.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
    {remaining > 1 && <button type="button" className={styles.moreAction} aria-expanded={expanded}
      aria-controls={listId} onClick={() => setExpanded(value => !value)}>
      <BookingActionLabel>{expanded ? `Show fewer ${kind}` : `Show ${remaining} more ${kind}`}</BookingActionLabel>
      <ChevronDown size={16} aria-hidden />
    </button>}
  </div>;
}
