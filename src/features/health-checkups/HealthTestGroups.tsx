"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import layout from "@/components/ui/profile/ProfilePage.module.css";
import type { HealthTestGroup } from "./healthDetailTypes";
import styles from "./HealthDetail.module.css";

export default function HealthTestGroups({ groups, idPrefix, headingLevel = 3 }: { groups: HealthTestGroup[]; idPrefix: string; headingLevel?: 3 | 4 }) {
  const [openGroups, setOpenGroups] = useState<number[]>([]);
  const Heading = headingLevel === 4 ? "h4" : "h3";
  const expandable = groups.flatMap((group, index) => group.parameters.length || group.description ? [index] : []);
  const allOpen = expandable.length > 0 && expandable.every(index => openGroups.includes(index));
  return <div className={layout.chapterContent}>
    {expandable.length > 1 && <div className={styles.expandControls}><button className={layout.moreAction} type="button" onClick={() => setOpenGroups(allOpen ? [] : expandable)}>
      <BookingActionLabel>{allOpen ? "Collapse all" : "Expand all"}</BookingActionLabel>
    </button></div>}
    {groups.map((group, index) => {
      if (!group.parameters.length && !group.description) return <Heading className={styles.plainTest} key={index}>{group.name}</Heading>;
      const count = group.parameters.length;
      const unit = group.itemLabel === "tests" ? "test" : "parameter";
      return <details className={layout.disclosure} key={index} open={openGroups.includes(index)}>
        <summary aria-controls={`${idPrefix}-${index}`} onClick={event => {
          event.preventDefault();
          setOpenGroups(current => current.includes(index) ? current.filter(value => value !== index) : [...current, index]);
        }}><span className={styles.testTitle}>{group.name}</span>
          {count > 0 && <small className={layout.entryCount}>{count} {unit}{count === 1 ? "" : "s"}</small>}<ChevronDown size={18} aria-hidden />
        </summary>
        <div id={`${idPrefix}-${index}`} className={styles.parameters}>
          {group.description && <p>{group.description}</p>}
          {count > 0 && <ul>{group.parameters.map((parameter, i) => <li key={i}>{parameter}{group.parameterDetails?.[i]?.description && <p>{group.parameterDetails[i].description}</p>}</li>)}</ul>}
        </div>
      </details>;
    })}
  </div>;
}
