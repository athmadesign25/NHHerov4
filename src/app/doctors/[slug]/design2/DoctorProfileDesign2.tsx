"use client";

import Link from "next/link";
import useProfileBookingEntry from "../useProfileBookingEntry";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import ProfileShare from "@/app/search/designs/d20/ProfileShare";
import { readListingParams, type ConsultationMode, type DoctorListingItem } from "@/features/search/doctorListing";
import { getDesign20CardContent } from "@/features/search/design20CardContent";
import { getDesign20BookingDoctor } from "@/features/search/design20Directory";
import { doctorProfilePath } from "@/features/search/doctorProfileUrl";
import { getDoctorProfilePresentation } from "@/features/search/doctorProfilePresentation";
import type { CapturedDoctorProfile } from "@/features/search/doctorProfileSource";
import DoctorProfileSectionPicker, { type DoctorProfileSectionNavigation } from "../DoctorProfileSectionPicker";
import DoctorProfileBooking from "../DoctorProfileBooking";
import DoctorProfileVideos from "../DoctorProfileVideos";
import DoctorProfileHero2 from "./DoctorProfileHero2";
import MasterProfileBooking from "./MasterProfileBooking";
import DoctorProfileClinical2 from "./DoctorProfileClinical2";
import DoctorProfileLocations2 from "./DoctorProfileLocations2";
import DoctorProfileResearch2 from "./DoctorProfileResearch2";
import DoctorProfileBlogs2 from "./DoctorProfileBlogs2";
import DoctorProfileFaq2 from "./DoctorProfileFaq2";
import DoctorProfileHelp2 from "./DoctorProfileHelp2";
import DoctorProfileSourceSections2, { getSourceContentSections } from "./DoctorProfileSourceSections2";
import useProfileFocusClearance from "./useProfileFocusClearance";
import styles from "./DoctorProfileDesign2.module.css";

interface Props { design?: 2 | 3; doctor: DoctorListingItem; returnTo: string; initialMode: ConsultationMode; date: string; source?: CapturedDoctorProfile | null }

export default function DoctorProfileDesign2({ design = 2, doctor: originalDoctor, returnTo, initialMode, date, source }: Props) {
  const profile = useProfileFocusClearance();
  const sectionNavigation = useRef<DoctorProfileSectionNavigation>(null);
  const mobileSectionNavigation = useRef<DoctorProfileSectionNavigation>(null);
  const [bookingRequest, setBookingRequest] = useState<{ id: number; mode: ConsultationMode; hospital: string }>();
  const bookAt = (mode: ConsultationMode, hospital: string) => setBookingRequest(previous => ({ id: (previous?.id ?? 0) + 1, mode, hospital }));
  const { doctor, content, media, linkedVideos } = getDoctorProfilePresentation(originalDoctor, source);
  const master = !!source?.isSample;
  const bookable = !!getDesign20BookingDoctor(doctor.id) && Object.values(doctor.modes).some(Boolean);
  const [openRequest, requestBooking] = useProfileBookingEntry(master || bookable);
  const listingFilters = readListingParams(new URLSearchParams(returnTo.split("?")[1] ?? "")).filters;
  const cardContent = getDesign20CardContent(master ? doctor : originalDoctor, {
    specialties: listingFilters.specialties,
    focusTerms: listingFilters.expertise,
    languages: listingFilters.languages,
  });
  const sourceSections = source ? getSourceContentSections(source) : null;
  const hasAbout = sourceSections ? sourceSections.some(([id]) => id === "profile-overview") : !!content.editorial?.summary.length;
  const hasExpertise = sourceSections ? sourceSections.some(([id]) => id === "profile-expertise") : content.hasClinicalDetails;
  const hasBackground = sourceSections ? sourceSections.some(([id]) => id === "profile-background") : content.hasBackground || !!content.publications.length || !!doctor.designation?.trim();
  const hasHospitals = !!content.hospitals.length || !!doctor.modes.video;
  const hasResources = !!(media.videos.length || linkedVideos.length || content.articles.length);
  const sections = [
    ...(hasAbout ? [["profile-overview", "About"]] : []),
    ...(hasExpertise ? [["profile-expertise", "Expertise"]] : []),
    ...(hasHospitals ? [["profile-locations", "Availability"]] : []),
    ...(hasBackground ? [["profile-background", "Background"]] : []),
    ...(hasResources ? [["profile-resources", "Videos & articles"]] : []),
    ...(content.faqs.length ? [["profile-faq", "FAQs"]] : []),
  ];
  const navigateToSection = (section: string, keyboard: boolean) => {
    const mobileDesign3 = design === 3 && window.matchMedia("(max-width: 768px)").matches;
    (mobileDesign3 ? mobileSectionNavigation.current : sectionNavigation.current)?.navigate(section, keyboard);
  };
  return <main ref={profile} className={styles.page} data-doctor-profile data-profile-design={design} data-profile-sample={master || undefined} data-nav-theme="light">
    <DoctorProfileHero2 doctor={doctor} cardContent={cardContent} qualifications={content.qualifications} returnTo={returnTo}
      expertiseSection={hasExpertise ? "profile-expertise" : undefined} qualificationsSection={hasBackground ? "profile-background" : undefined}
      onSectionNavigate={navigateToSection}
      onBook={requestBooking} bookable={master || bookable}
      share={<ProfileShare className={styles.heroShare} doctorName={doctor.name} profileUrl={doctorProfilePath(doctor)} />} />
    <div className={`${styles.canvas} ${design === 3 && sections.length ? styles.indexLayout : ""}`}>
      {!!sections.length && (design === 3 ? <>
        <DoctorProfileSectionPicker key="design3-desktop-index" className={styles.design3DesktopNavigator} indexView ref={sectionNavigation} sections={sections} tone="light" />
        <DoctorProfileSectionPicker key="design3-mobile-tabs" className={styles.design3MobileNavigator} ref={mobileSectionNavigation} sections={sections} tone="light" />
      </> : <DoctorProfileSectionPicker key="design2-tabs" ref={sectionNavigation} sections={sections} tone="light" />)}
      <article className={styles.body} aria-label={`${doctor.name} profile details`}>
        {source ? <DoctorProfileSourceSections2 source={source} section="overview" /> : <DoctorProfileClinical2 doctor={doctor} content={content} section="overview" />}
        {source ? <DoctorProfileSourceSections2 source={source} section="expertise" /> : <DoctorProfileClinical2 doctor={doctor} content={content} section="expertise" />}
        <DoctorProfileLocations2 doctor={doctor} hospitals={content.hospitals} onBook={master ? undefined : bookAt} />
        {source ? <DoctorProfileSourceSections2 source={source} section="background" /> : <DoctorProfileClinical2 doctor={doctor} content={content} section="background"><DoctorProfileResearch2 content={content} embedded /></DoctorProfileClinical2>}
        {hasResources && <section id="profile-resources" className={`${styles.chapter} ${styles.resources}`} aria-labelledby="profile-resources-heading">
          <header className={styles.chapterHeading}><h2 id="profile-resources-heading">Videos & articles</h2></header>
          <DoctorProfileVideos doctor={doctor} tone="light" presentation="editorial" collection={media} sourceTitle={source?.videos?.title} embedded />
          {!!linkedVideos.length && <section id={media.videos.length ? "profile-video-links" : "profile-videos"} className={styles.nestedSection} aria-labelledby="profile-video-links-heading">
            <h3 id="profile-video-links-heading" className={styles.subheading}>{media.videos.length ? "More videos" : "Videos"}</h3>
            <ul className={styles.articles}>{linkedVideos.map(video => <li key={video.url || video.title}>{video.url ? <a className={styles.resourceLink} href={video.url} target="_blank" rel="noopener noreferrer"><BookingActionLabel>{video.title}</BookingActionLabel><ArrowUpRight size={16} aria-hidden /></a> : <span>{video.title}</span>}</li>)}</ul>
          </section>}
          <DoctorProfileBlogs2 content={content} doctorName={doctor.name} embedded />
        </section>}
        <DoctorProfileFaq2 doctor={doctor} faqs={content.faqs} />
      </article>
    </div>
    <div className={styles.canvas}>
      <DoctorProfileHelp2 doctorName={doctor.name} hasEnquiry={source?.hasEnquiry} contact={source?.overview.contact} />
      {master && <aside className={styles.masterNotice} aria-label="Master profile preview">
        <strong>Master profile · fictional sample</strong>
        <Link className={styles.masterLink} href="/doctors/dr-nidhi-tandon"><BookingActionLabel>Detailed profile</BookingActionLabel><ArrowUpRight size={14} aria-hidden /></Link>
      </aside>}
    </div>
    {master && openRequest && <MasterProfileBooking key={openRequest.id} buttonOrigin={openRequest.origin} doctor={doctor} />}
    {!master && <DoctorProfileBooking doctor={doctor} initialMode={initialMode} date={date} returnTo={returnTo} tone="light" bookingRequest={bookingRequest} openRequest={openRequest} />}
  </main>;
}
