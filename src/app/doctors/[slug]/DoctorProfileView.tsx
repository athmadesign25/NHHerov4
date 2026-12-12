"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useProfileBookingEntry from "./useProfileBookingEntry";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Languages, Clock3, UserRound } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProfileShare from "@/components/ui/profile/ProfileShare";
import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import { design17ProfileUrl } from "@/features/search/design17Profile";
import { getDoctorProfileContent } from "@/features/search/doctorProfileContent";
import { getDesign20BookingDoctor } from "@/features/search/design20Directory";
import DoctorProfileHeroAction from "./DoctorProfileHeroAction";
import DoctorProfileDetails from "./DoctorProfileDetails";
import { hasDoctorProfileVideos } from "./DoctorProfileVideos";
import DoctorProfileBooking from "./DoctorProfileBooking";
import DoctorProfileSectionPicker from "@/components/ui/profile/ProfileSectionPicker";
import DoctorProfileDesignSwitch from "./DoctorProfileDesignSwitch";
import styles from "./DoctorProfileView.module.css";

interface Props { doctor: DoctorListingItem; returnTo: string; initialMode: ConsultationMode; date: string }

/** A reading-first profile, with the shared appointment picker in its floating bar. */
export default function DoctorProfileView({ doctor, returnTo, initialMode, date }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const reduced = useReducedMotion();
  const profile = getDoctorProfileContent(doctor);
  const bookable = !!getDesign20BookingDoctor(doctor.id) && Object.values(doctor.modes).some(Boolean);
  const [openRequest, requestBooking] = useProfileBookingEntry(bookable);

  const profileHref = design17ProfileUrl(doctor, initialMode, date, false, "d20", returnTo);
  const sections = [
    ...(profile.editorial?.summary.length || profile.expertise.length ? [["profile-overview", "Overview"]] : []),
    ...(profile.hasBackground ? [["profile-background", "Qualifications"]] : []),
    ...(profile.hospitals.length || doctor.modes.video === true ? [["profile-locations", "Locations"]] : []),
    ...(hasDoctorProfileVideos(doctor) ? [["profile-videos", "Videos"]] : []),
    ...(profile.faqs.length ? [["profile-faq", "FAQs"]] : []),
  ];

  return <main className={styles.page} data-doctor-profile data-nav-theme="light">
    <div className={styles.container}>
      <Breadcrumbs theme="light" items={[{ label: "Home", href: "/" }, { label: "Doctors", href: returnTo }, { label: doctor.name }]} />
      <div className={styles.pageTools}><Link className={styles.back} href={returnTo}><ArrowLeft size={16} aria-hidden />Back to doctors</Link><ProfileShare doctorName={doctor.name} profileUrl={profileHref} /></div>
      <article className={styles.profileSurface}>
      <motion.header data-profile-hero-boundary className={styles.hero} aria-labelledby="doctor-profile-name" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, ease: [.22, 1, .36, 1] }}>
        <div className={styles.portrait}>
          {doctor.img && !imageFailed ? <><Image src={doctor.img} alt="" fill sizes="(max-width: 767px) 100vw, 720px" className={styles.photoAmbient} aria-hidden /><div className={styles.photoFrame}><Image src={doctor.img} alt={doctor.name} fill sizes="(max-width: 767px) 100vw, 720px" priority className={styles.photo} onError={() => setImageFailed(true)} /></div></>
            : <div className={styles.photoFallback}><UserRound size={64} strokeWidth={1} aria-hidden /><span>Photo unavailable</span></div>}
          <div className={styles.identity}><h1 id="doctor-profile-name">{doctor.name}</h1><div className={styles.specialityMeta}><p>{doctor.speciality}</p></div>{doctor.designation && <p className={styles.role}>{doctor.designation}</p>}
        <div className={styles.overview}>
          <dl className={styles.facts}>
            {profile.verifiedExperience && <div><dt><Clock3 size={18} aria-hidden /><span>Experience</span></dt><dd>{profile.verifiedExperience}</dd></div>}
            {!!doctor.languages?.length && <div><dt><Languages size={18} aria-hidden /><span>Languages spoken</span></dt><dd>{doctor.languages.join(" · ")}</dd></div>}
          </dl>
        </div>
          <DoctorProfileHeroAction onBook={requestBooking} bookable={bookable} />
          </div>
        </div>
      </motion.header>
      <DoctorProfileSectionPicker sections={sections} />
      <DoctorProfileDetails doctor={doctor} content={profile} />
      </article>
    </div>
    <DoctorProfileDesignSwitch active={1} />
    <DoctorProfileBooking doctor={doctor} initialMode={initialMode} date={date} returnTo={returnTo} openRequest={openRequest} />
  </main>;
}
