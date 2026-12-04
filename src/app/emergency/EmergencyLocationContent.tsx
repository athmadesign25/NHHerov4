"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, ArrowUpRight, Baby, Droplets, HeartPulse, Pause, Play, ScanLine, Stethoscope } from "lucide-react";
import { PhoneCall } from "@/components/animate-ui/icons/hugeicons/phone-call";
import HospitalCarousel from "@/components/ui/HospitalCarousel";
import { NearbySpecialistsCarousel } from "@/components/ui/NearbyClinicalCarousels";
import { defaultDoctorListingUrl } from "@/features/design-preview/doctorJourney";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import EmergencyLocationPicker from "./EmergencyLocationPicker";
import EmergencyFeatureCard from "./EmergencyFeatureCard";
import { design20PreviewPortrait } from "@/features/search/design20PreviewPortrait";
import { duration, ease } from "@/lib/motion";
import type { EmergencyCityLink, EmergencyLocation } from "./location-data";
import content from "./emergency-content.json";
import actionStyles from "@/components/layout/navigation/MenuAction.module.css";
import shared from "./EmergencyPage.module.css";
import navStyles from "@/components/layout/Navbar.module.css";
import styles from "./EmergencyLocationContent.module.css";

const CALL = "tel:18003090309";
const sectionCopy = (text: string) => text.trimEnd().replace(/,\/p>$/, "").replace(/[.。]+$/, "");
const facilityIcon = (label: string) => /labour|delivery|baby|nicu/i.test(label) ? Baby
  : /cath|cardio|ecg|echo/i.test(label) ? HeartPulse
  : /radiology|scan|ultrasound|x-ray/i.test(label) ? ScanLine
  : /dialysis|blood/i.test(label) ? Droplets
  : /critical|icu|ccu/i.test(label) ? Activity : Stethoscope;

export default function EmergencyLocationContent({ location, cities }: { location: EmergencyLocation; cities: EmergencyCityLink[] }) {
  const router = useRouter();
  const calm = useReducedMotion();
  const gallery = useRef<HTMLDivElement>(null);
  const galleryVisible = useInView(gallery, { amount: 0.15 });
  const [photo, setPhoto] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [focused, setFocused] = useState(false);
  const facilityPhotos = useMemo(() => {
    const labels = location.facilities.join(" ");
    return [
      { src: location.facilitiesImage, alt: "Hospital ward and inpatient care facilities", include: true },
      { src: "/images/cardiac/heart_transplant_icu.jpg", alt: "Critical care monitoring and intensive care facilities", include: /critical|icu|ccu|nicu/i.test(labels) },
      { src: "/bento-advanced-technology.jpg", alt: "Advanced diagnostic imaging at Narayana Health", include: /radiology|scan|x-ray|diagnos|cath/i.test(labels) },
      { src: "/images/cardiac/cardiac_surgery_or.jpg", alt: "Operating theatre and surgical care facilities", include: /operat|theatre|\bOTs?\b|surg/i.test(labels) },
    ].filter(item => item.include);
  }, [location.facilities, location.facilitiesImage]);
  useEffect(() => {
    if (calm || paused || (!manualPlay && (interacting || focused)) || !galleryVisible || facilityPhotos.length < 2) return;
    const timer = window.setInterval(() => setPhoto(current => (current + 1) % facilityPhotos.length), 5000);
    return () => window.clearInterval(timer);
  }, [calm, paused, manualPlay, interacting, focused, galleryVisible, facilityPhotos.length]);
  const currentPhoto = photo % facilityPhotos.length;
  const doctorHref = defaultDoctorListingUrl(new URLSearchParams({ location: location.city, specialties: "Emergency Medicine" }));
  const hospitals = location.hospitals.filter(hospital => !/clinic|aarogyam|arogyam|one[- ]?health/i.test(hospital.name)).map(hospital => ({
    id: String(hospital.id), name: hospital.name, address: hospital.address || location.city,
    image: hospital.image, href: hospital.href ?? `https://www.narayanahealth.org/${hospital.slug}`,
    appointmentHref: defaultDoctorListingUrl(new URLSearchParams({ location: location.city, hospitals: hospital.name, specialties: "Emergency Medicine" })), phone: "18003090309",
  }));
  // Temporary presentation portraits match the doctor listing demo; clinical data stays unchanged.
  const doctors = location.doctors.map((doctor, index) => ({ name: doctor.name, designation: doctor.designation ?? undefined,
    speciality: doctor.designation || "Emergency Medicine", experience: doctor.qualifications.join(" · "), hospital: doctor.hospital, image: design20PreviewPortrait(String(doctor.id), doctor.image || "preview", index) }));
  const why = location.why.length ? location.why : [content.benefits.subtitle, ...content.benefits.items.map(item => `${item.title}: ${item.description}`)];
  const whyImages = [
    { src: "/bento-advanced-technology.jpg", alt: "Diagnostic technology supporting emergency care" },
    { src: "/why-nh-comprehensive-care.jpg", alt: "A team of doctors and nurses caring for a patient" },
    { src: "/images/cardiac/cardiac_surgery_or.jpg", alt: "A clinical team working together in an operating theatre" },
    { src: "/images/cardiac/heart_transplant_icu.jpg", alt: "Doctors providing coordinated care in an intensive care unit" },
    { src: location.whyImage, alt: "A Narayana Health doctor supporting a patient" },
  ];

  return <div className={styles.content} data-nav-theme="light">
    <section id="emergency-location-overview" className={`${shared.section} ${shared.container} ${styles.introSection}`} aria-labelledby="emergency-city-title">
      <div className={`${shared.sectionHeader} ${styles.locationHeader}`}>
        <EmergencyLocationPicker value={location.slug} options={cities.map(city => ({ value: city.slug, label: city.city }))} onChange={value => router.push(`/${value}/emergency-medicine`)} />
      </div>
      <EmergencyFeatureCard titleId="emergency-city-title" title={sectionCopy(location.title)}
        image="/emergency/emergency-team-restored.webp" imageAlt="Narayana Health emergency medicine team"
        className={styles.introCard} leadClassName={styles.introLead} copyClassName={styles.introCopy}>
        {location.intro.map(text => <p key={text}>{text}</p>)}
        <motion.a href={CALL} className={`${navStyles.emergencyBtn} ${navStyles.emergencyBtnSolid} ${shared.callButton} ${styles.introCall}`} initial="initial" whileHover="animate" whileFocus="animate"><PhoneCall animateOnHover aria-hidden="true" /><span>Call emergency now</span><ArrowUpRight aria-hidden="true" /></motion.a>
      </EmergencyFeatureCard>
    </section>

    <section id="emergency-location-hospitals" className={`${shared.section} ${shared.container} ${styles.followingSection}`} aria-labelledby="emergency-city-hospitals-title">
      <div className={shared.sectionHeader}><h2 id="emergency-city-hospitals-title" className={shared.sectionTitle}>{sectionCopy(location.hospitalTitle)}</h2></div>
      <HospitalCarousel hospitals={hospitals} theme="light" compact />
      <div className={shared.centerAction}><Link href="/hospitals-clinics" className={`${actionStyles.action} ${shared.careCentresAction}`}><span className={actionStyles.label}>Explore all care centres</span><ArrowRight aria-hidden="true" /></Link></div>
    </section>

    <div className={`${shared.section} ${shared.container} ${styles.followingSection} ${styles.doctorsSection}`}>
      {doctors.length > 0 ? <NearbySpecialistsCarousel id="emergency-location-doctors" title={sectionCopy(location.doctorTitle)}
        subtitle="Meet our emergency medicine team" doctors={doctors} specialityFilter="Emergency Medicine"
        actionLabel="Book" hideCount sideControls sectionActions viewAllHref={doctorHref} />
        : <section aria-labelledby="emergency-city-doctors-title"><div className={shared.sectionHeader}><h2 id="emergency-city-doctors-title" className={shared.sectionTitle}>{sectionCopy(location.doctorTitle)}</h2></div><div className={shared.centerAction}><Link href={doctorHref} className={actionStyles.action}><span className={actionStyles.label}>View all emergency medicine doctors</span></Link></div></section>}
    </div>

    <section className={`${shared.section} ${shared.container} ${styles.followingSection}`} aria-labelledby="emergency-city-why-title">
      <div className={shared.sectionHeader}><h2 id="emergency-city-why-title" className={shared.sectionTitle}>Why Narayana Health?</h2><p className={shared.subtitle}>{sectionCopy(why[0])}</p></div>
      <div className={`${shared.careGrid} ${styles.whyGrid}`}>
        {why.slice(1, -1).map((text, index) => {
          const [title, ...description] = text.split(": ");
          const image = whyImages[index % whyImages.length];
          return <motion.article key={title} className={`${shared.careCard} ${styles.whyTile}`} data-nav-theme="dark"
            initial={{ opacity: calm ? 1 : 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: calm ? 0 : duration.slower, delay: calm ? 0 : Math.min(index * duration.instant, duration.slow), ease: ease.out }}>
            <Image src={image.src} alt={image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw" className={shared.coverPhoto} />
            <div className={`${shared.cardWash} ${styles.whyTileScrim}`} aria-hidden="true" />
            <div className={`${shared.careCopy} ${styles.whyTileCopy}`}><h3>{sectionCopy(title)}</h3><p>{description.join(": ")}</p></div>
          </motion.article>;
        })}
      </div>
      <div className={styles.whyFooter}>{why.length > 1 && <p>{why[why.length - 1]}</p>}
        <motion.a href={CALL} className={`${navStyles.emergencyBtn} ${navStyles.emergencyBtnSolid} ${shared.callButton}`} initial="initial" whileHover="animate" whileFocus="animate"><PhoneCall animateOnHover aria-hidden="true" /><span>Call emergency</span><ArrowUpRight aria-hidden="true" /></motion.a>
      </div>
    </section>

    <section className={`${shared.section} ${shared.container} ${styles.followingSection}`} aria-labelledby="emergency-city-facilities-title">
      <div className={shared.sectionHeader}><h2 id="emergency-city-facilities-title" className={shared.sectionTitle}>Facilities &amp; Services</h2>{location.facilitiesIntro.map(text => <p key={text} className={shared.subtitle}>{sectionCopy(text)}</p>)}</div>
      <div className={`${shared.certificationIntro} ${styles.facilitiesCard}`}>
        <div ref={gallery} className={styles.facilityGallery} role="region" aria-label="Facilities photographs" aria-roledescription="carousel" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
          <AnimatePresence initial={false}>
            <motion.div key={facilityPhotos[currentPhoto].src} className={styles.facilityPhoto} initial={{ opacity: calm ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: calm ? 1 : 0 }} transition={{ duration: calm ? 0 : duration.slowest, ease: ease.out }}>
              <Image src={facilityPhotos[currentPhoto].src} alt={facilityPhotos[currentPhoto].alt} fill sizes="(max-width: 1100px) 100vw, 75vw" />
            </motion.div>
          </AnimatePresence>
          {facilityPhotos.length > 1 && <div className={styles.galleryControls}>
            <div className={styles.galleryDots} aria-label="Choose a facilities photograph">{facilityPhotos.map((item, index) => <button key={item.src} type="button" aria-label={`Show ${item.alt.toLowerCase()}`} aria-current={currentPhoto === index ? "true" : undefined} onClick={() => { setPhoto(index); setPaused(true); setManualPlay(false); }}><span /></button>)}</div>
            <button type="button" className={styles.galleryPause} aria-label={paused ? "Play facilities slideshow" : "Pause facilities slideshow"} aria-pressed={paused} onClick={() => { setManualPlay(paused); setPaused(!paused); }}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}</button>
          </div>}
        </div>
        <ul className={styles.facilityList}>{location.facilities.map(label => { const Icon = facilityIcon(label); return <li key={label}><span className={shared.iconBox}><Icon aria-hidden="true" /></span><span>{label}</span></li>; })}</ul>
      </div>
    </section>

    <BlogCtaBanner sectionActions bg="transparent" className={shared.closingCta} eyebrow={null} title={`Emergency care in ${location.city}`}
      subtitle="Connect with our emergency team or find a specialist at Narayana Health"
      primaryBtn={{ href: CALL, text: "Call emergency", icon: <PhoneCall aria-hidden="true" /> }}
      secondaryBtn={{ href: doctorHref, text: "Find a doctor" }} phoneText="1800 309 0309" phoneHref={CALL} />
  </div>;
}
