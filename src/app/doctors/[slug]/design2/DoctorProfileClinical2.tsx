import ProfileReadingList from "./ProfileReadingList";
import DoctorProfileBackground from "./DoctorProfileBackground";
import summaryStyles from "@/components/ui/ClinicalReviewedBySection.module.css";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { DoctorListingItem } from "@/features/search/doctorListing";
import type { DoctorProfilePreviewContent } from "@/features/search/doctorProfilePreview";
import ProfileSampleLabel from "./ProfileSampleLabel";
import styles from "@/components/ui/profile/ProfilePage.module.css";

export default function DoctorProfileClinical2({ doctor, content, section, children }: { doctor: DoctorListingItem; content: DoctorProfilePreviewContent; section?: "overview" | "expertise" | "background"; children?: ReactNode }) {
  const { editorial, expertise, treatments, qualifications, hasBackground, hasClinicalDetails, sampleFields } = content;
  return <>
    {(!section || section === "overview") && !!editorial?.summary.length && <section id="profile-overview" className={`${styles.chapter} ${styles.readingChapter}`} aria-labelledby="profile-about-heading">
      <header className={styles.chapterHeading}><h2 id="profile-about-heading">About</h2><ProfileSampleLabel show={sampleFields.includes("summary")} /></header>
      <div className={styles.prose}>{editorial.summary.map((paragraph, index) => <p key={paragraph} className={index === 0 ? summaryStyles.summaryLeadText : undefined}>{paragraph}</p>)}</div>
    </section>}
    {(!section || section === "expertise") && hasClinicalDetails && <section id="profile-expertise" className={`${styles.chapter} ${styles.readingChapter}`} aria-labelledby="profile-expertise-heading">
      <header className={styles.chapterHeading}><h2 id="profile-expertise-heading">Clinical expertise</h2><ProfileSampleLabel show={sampleFields.includes("expertise")} /></header>
      <div className={`${styles.chapterContent} ${styles.expertiseGroups}`}>
        {!!expertise.length && <ul className={styles.expertise}>{expertise.map(item => <li key={item}>{item}</li>)}</ul>}
        {!!treatments.length && <div className={styles.subsection}><h3>Conditions & treatments<ProfileSampleLabel show={sampleFields.includes("treatments")} /></h3>
          <ProfileReadingList kind="treatments" items={treatments} />
        </div>}
      </div>
    </section>}
    {(!section || section === "background") && (hasBackground || !!content.publications.length || !!doctor.designation?.trim()) && <DoctorProfileBackground role={doctor.designation} qualifications={qualifications} sampleQualifications={sampleFields.includes("qualifications")}>
        {!!editorial?.education?.length && <section className={styles.backgroundPanel}><h3>Education & training<ProfileSampleLabel show={sampleFields.includes("education")} /></h3><ul className={styles.history}>{editorial.education.map(item => <li key={item.title}><span>{item.title}</span>{item.institution && <small>{item.institution}</small>}</li>)}</ul></section>}
        {!!editorial?.clinicalExperience?.length && <section className={styles.backgroundPanel}><h3>Professional experience<ProfileSampleLabel show={sampleFields.includes("clinicalExperience")} /></h3><ul className={styles.history}>{editorial.clinicalExperience.map(item => <li key={item.role}><span>{item.role}</span>{item.hospital && <small>{item.hospital}</small>}</li>)}</ul></section>}
        {!!editorial?.awards?.length && <details className={`${styles.disclosure} ${styles.recognition}`}><summary><span>Recognition & affiliations<ProfileSampleLabel show={sampleFields.includes("awards")} /></span><small className={styles.entryCount}>{editorial.awards.length}</small><ChevronDown size={18} aria-hidden /></summary><ul className={styles.history}>{editorial.awards.map(item => <li key={`${item.title}-${item.subtitle ?? ""}`}><span>{item.title}</span>{item.subtitle && <small>{item.subtitle}</small>}</li>)}</ul></details>}
        {!!editorial?.memberships?.length && <details className={styles.disclosure}><summary><span>Professional memberships<ProfileSampleLabel show={sampleFields.includes("memberships")} /></span><ChevronDown size={18} aria-hidden /></summary><ul className={styles.history}>{editorial.memberships.map(item => <li key={item}>{item}</li>)}</ul></details>}
        {children}
    </DoctorProfileBackground>}
  </>;
}
