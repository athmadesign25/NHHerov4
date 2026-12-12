import type { Ref } from "react";
import MemberAvatar from "../design17/MemberAvatar";
import BookingAvatar from "../shared/BookingAvatar";
import SlotSilhouette, { type DoctorShape } from "./SlotSilhouette";
import styles from "./CentredDoctorHeader.module.css";

export default function CentredDoctorHeader({ name, image, specialty, id, headingRef, shape, portraitPanel, preparing = false }: {
  shape?: DoctorShape;
  portraitPanel?: boolean;
  preparing?: boolean;
  name: string; image?: string; specialty: string; id: string; headingRef?: Ref<HTMLHeadingElement>;
}) {
  return <div className={styles.badge} hidden={preparing} data-centred-doctor={!preparing || undefined} data-doctor-shape={shape} data-portrait-panel={(portraitPanel && !preparing) || undefined}>
    {shape && <SlotSilhouette shape={shape} />}
    {shape || portraitPanel ? <MemberAvatar src={image} name={name} size={portraitPanel ? 384 : 96} revealOnLoad={portraitPanel} className={styles.portrait} />
      : <BookingAvatar src={image} name={name} kind="doctor" />}
    {!preparing && <div className={styles.copy}>
      <h2 ref={headingRef} id={id} tabIndex={-1}>{name}</h2>
      {specialty && <p>{specialty}</p>}
    </div>}
  </div>;
}
