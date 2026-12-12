"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import summaryStyles from "@/components/ui/ClinicalReviewedBySection.module.css";
import styles from "./ProfilePage.module.css";
import intro from "./ProfileIntroduction.module.css";

export default function ProfileIntroduction({ paragraphs, id, expandLabel }: { paragraphs: string[]; id: string; expandLabel: string }) {
  const [expanded, setExpanded] = useState(false);
  const first = paragraphs[0] ?? "";
  // Keep the first useful passage intact. Source descriptions sometimes arrive
  // as one long paragraph, so prefer a sentence boundary before a word break.
  const sentenceEnds = [...first.slice(0, 600).matchAll(/[.!?](?=\s)/g)]
    .map(match => (match.index ?? 0) + 1).filter(index => index >= 280);
  const cutoff = first.length > 600 ? sentenceEnds.at(-1) ?? (Math.max(first.lastIndexOf(" ", 480), 0) || 480) : first.length;
  const hasMore = cutoff < first.length || paragraphs.length > 1;
  return <div className={intro.biography} data-profile-introduction data-expanded={expanded}>
    <div id={id} className={`${styles.prose} ${intro.text}`}>
      <p className={summaryStyles.summaryLeadText}>{first.slice(0, cutoff)}<span hidden={!expanded}>{first.slice(cutoff)}</span></p>
      {paragraphs.slice(1).map((paragraph, index) => <p key={index} hidden={!expanded}>{paragraph}</p>)}
    </div>
    {hasMore && <button type="button" className={intro.readMore} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}>
      <BookingActionLabel>{expanded ? "Show less" : expandLabel}</BookingActionLabel><ChevronDown size={16} aria-hidden />
    </button>}
  </div>;
}
