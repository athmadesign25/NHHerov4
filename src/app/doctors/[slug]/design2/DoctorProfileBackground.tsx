import type { ReactNode } from "react";
import { BriefcaseBusiness, GraduationCap } from "lucide-react";
import ProfileReadingList from "./ProfileReadingList";
import ProfileSampleLabel from "./ProfileSampleLabel";
import styles from "@/components/ui/profile/ProfilePage.module.css";

export default function DoctorProfileBackground({ role, qualifications, sampleQualifications, children }: {
  role?: string; qualifications: readonly string[]; sampleQualifications?: boolean; children: ReactNode;
}) {
  return <section id="profile-background" className={`${styles.chapter} ${styles.readingChapter}`} aria-labelledby="profile-background-heading">
    <header className={styles.chapterHeading}><h2 id="profile-background-heading">Professional background</h2></header>
    <div className={styles.backgroundContent}>
      {role?.trim() && <section className={styles.backgroundPanel}>
        <h3><BriefcaseBusiness size={20} aria-hidden />Current role</h3>
        <p>{role}</p>
      </section>}
      {!!qualifications.length && <section className={styles.backgroundPanel}>
        <h3><GraduationCap size={20} aria-hidden />Qualifications<ProfileSampleLabel show={!!sampleQualifications} /></h3>
        <ProfileReadingList kind="qualifications" items={qualifications} />
      </section>}
      {children}
    </div>
  </section>;
}
