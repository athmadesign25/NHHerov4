import type { Ref } from "react";
import MemberAvatar from "../design17/MemberAvatar";
import styles from "./DoctorPortrait.module.css";

export default function DoctorPortrait({ name, image, specialty, id, headingRef, preparing }: {
  preparing: boolean;
  name: string; image?: string; specialty: string; id: string; headingRef?: Ref<HTMLHeadingElement>;
}) {
  return <div className={styles.rail} hidden={preparing} data-portrait-panel={!preparing || undefined}>
    <MemberAvatar src={image} name={name} size={384} revealOnLoad className={styles.portrait} />
    {!preparing && <div className={styles.copy}>
      <h2 ref={headingRef} id={id} tabIndex={-1}>{name}</h2>
      {specialty && <p>{specialty}</p>}
    </div>}
  </div>;
}
