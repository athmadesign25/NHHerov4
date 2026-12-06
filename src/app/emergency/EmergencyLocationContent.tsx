"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, Baby, Droplets, HeartPulse, ScanLine, Stethoscope } from "lucide-react";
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
import sectionButton from "@/components/ui/SectionButton.module.css";
import carouselStyles from "@/components/ui/WholeCardCarousel.module.css";
import { doctorProfilePath } from "@/features/search/doctorProfileUrl";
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
  const [photos, setPhotos] = useState({ current: 0, previous: 0 });
  const loadedPhotos = useRef(new Set<number>());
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
    if (calm || interacting || focused || !galleryVisible || facilityPhotos.length < 2) return;
    const timer = window.setInterval(() => setPhotos(current => {
      const next = (current.current + 1) % facilityPhotos.length;
      return loadedPhotos.current.has(next) ? { current: next, previous: current.current } : current;
    }), duration.slow * 8 * 1000);
    return () => window.clearInterval(timer);
  }, [calm, interacting, focused, galleryVisible, facilityPhotos.length]);
  const currentPhoto = photos.current % facilityPhotos.length;
  const doctorHref = defaultDoctorListingUrl(new URLSearchParams({ location: location.city }));
  const hospitals = location.hospitals.filter(hospital => !/clinic|aarogyam|arogyam|one[- ]?health/i.test(hospital.name)).map(hospital => ({
    id: String(hospital.id), name: hospital.name, address: hospital.address || location.city,
    image: hospital.image, href: hospital.href ?? `https://www.narayanahealth.org/${hospital.slug}`,
    appointmentHref: defaultDoctorListingUrl(new URLSearchParams({ location: location.city, hospitals: hospital.name })), phone: "18003090309",
  }));
  // Temporary presentation portraits match the doctor listing demo; clinical data stays unchanged.
  const doctors = location.doctors.map((doctor, index) => ({ name: doctor.name, designation: doctor.designation ?? undefined,
    speciality: doctor.designation || "Emergency Medicine", experience: doctor.qualifications.join(" · "), hospital: doctor.hospital, image: design20PreviewPortrait(String(doctor.id), doctor.image || "preview", index),
    profileHref: doctorProfilePath({ id: String(doctor.id), name: doctor.name }), actionHref: CALL }));
  const why = location.why.length ? location.why : [content.benefits.subtitle, ...content.benefits.items.map(item => `${item.title}: ${item.description}`)];
  const whyImages = [
    { src: "/bento-advanced-technology.jpg", alt: "Diagnostic technology supporting emergency care" },
    { src: "/assets/doctor_team.png", alt: "Narayana Health doctors working together" },
    { src: "/why-nh-comprehensive-care.jpg", alt: "An emergency care team calmly reviewing a patient’s care" },
    { src: "/emergency/protocol-4.webp", alt: "A patient receiving monitored care in a hospital room" },
    { src: location.whyImage, alt: "A Narayana Health doctor supporting a patient" },
  ];

  return <div className={styles.content} data-nav-theme="light">
    <section id="emergency-location-overview" className={`${shared.section} ${shared.container} ${styles.introSection}`} aria-labelledby="emergency-city-title">
      <div className={`${shared.sectionHeader} ${styles.locationHeader}`}>
        <EmergencyLocationPicker value={location.slug} options={cities.map(city => ({ value: city.slug, label: city.city }))} onChange={value => router.push(`/${value}/emergency-medicine`)} />
      </div>
      <EmergencyFeatureCard appearance="immersive" titleId="emergency-city-title" title={sectionCopy(location.title)}
        image="/emergency/emergency-team-restored.webp" imageAlt="Narayana Health emergency medicine team"
        className={`${styles.introCard} ${shared.teamFeature}`} leadClassName={styles.introLead} copyClassName={styles.introCopy}>
        {location.intro.map(text => <p key={text}>{text}</p>)}
        <motion.a href={CALL} className={`${navStyles.emergencyBtn} ${navStyles.emergencyBtnSolid} ${shared.callButton} ${styles.introCall}`} initial="initial" whileHover="animate" whileFocus="animate"><PhoneCall animateOnHover aria-hidden="true" /><span>Call emergency now</span></motion.a>
      </EmergencyFeatureCard>
    </section>

    <section id="emergency-location-hospitals" className={`${shared.section} ${shared.container} ${styles.followingSection}`} aria-labelledby="emergency-city-hospitals-title">
      <div className={shared.sectionHeader}><h2 id="emergency-city-hospitals-title" className={shared.sectionTitle}>{sectionCopy(location.hospitalTitle)}</h2></div>
      <HospitalCarousel hospitals={hospitals} theme="light" compact />
      <div className={shared.centerAction}><Link href="/hospitals-clinics" className={shared.exploreLink}><span className={shared.exploreLabel}>Explore our care centres</span><ArrowRight aria-hidden="true" /></Link></div>
    </section>

    <div className={`${shared.section} ${shared.container} ${styles.followingSection} ${styles.doctorsSection}`}>
      {doctors.length > 0 ? <NearbySpecialistsCarousel id="emergency-location-doctors" title={sectionCopy(location.doctorTitle)}
        subtitle="Meet our emergency medicine team" doctors={doctors}
        actionLabel="Call" actionIcon={<PhoneCall animateOnHover aria-hidden="true" />} hideCount sideControls sectionActions viewAllHref={doctorHref} />
        : <section aria-labelledby="emergency-city-doctors-title"><div className={shared.sectionHeader}><h2 id="emergency-city-doctors-title" className={shared.sectionTitle}>{sectionCopy(location.doctorTitle)}</h2></div><div className={shared.centerAction}><Link href={doctorHref} className={sectionButton.button}>View all doctors</Link></div></section>}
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
            <Image src={image.src} alt="" fill sizes="(max-width: 768px) 50vw, 40vw" className={styles.whyAmbient} aria-hidden="true" />
            <div className={styles.whyTileVisual}><Image src={image.src} alt={image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw" className={`${shared.coverPhoto} ${styles.whyTilePhoto}`} /></div>
            <div className={`${shared.cardWash} ${styles.whyTileScrim}`} aria-hidden="true" />
            <div className={`${shared.careCopy} ${styles.whyTileCopy}`}><h3>{sectionCopy(title)}</h3><p>{description.join(": ")}</p></div>
          </motion.article>;
        })}
      </div>
      <div className={styles.whyFooter}>{why.length > 1 && <p>{why[why.length - 1]}</p>}
        <motion.a href={CALL} className={`${navStyles.emergencyBtn} ${navStyles.emergencyBtnSolid} ${shared.callButton}`} initial="initial" whileHover="animate" whileFocus="animate"><PhoneCall animateOnHover aria-hidden="true" /><span>Call emergency</span></motion.a>
      </div>
    </section>

    <section className={`${shared.section} ${shared.container} ${styles.followingSection}`} aria-labelledby="emergency-city-facilities-title">
      <div className={shared.sectionHeader}><h2 id="emergency-city-facilities-title" className={shared.sectionTitle}>Facilities &amp; Services</h2>{location.facilitiesIntro.map(text => <p key={text} className={shared.subtitle}>{sectionCopy(text)}</p>)}</div>
      <div className={`${shared.certificationIntro} ${styles.facilitiesCard}`}>
        <div ref={gallery} className={styles.facilityGallery} role="region" aria-label="Facilities photographs" aria-roledescription="carousel" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
          {facilityPhotos.map((item, index) => <div key={item.src}
            className={`${styles.facilityPhoto} ${currentPhoto === index ? styles.facilityPhotoActive : photos.previous === index ? styles.facilityPhotoPrevious : ""}`}
            data-active={currentPhoto === index} aria-hidden={currentPhoto !== index}>
            <Image src={item.src} alt="" fill sizes="100vw" className={styles.facilityAmbient} aria-hidden="true" />
            <div className={styles.facilitySubject}><Image src={item.src} alt={item.alt} fill sizes="100vw" loading={galleryVisible ? "eager" : "lazy"} onLoad={() => loadedPhotos.current.add(index)} /></div>
          </div>)}
          {facilityPhotos.length > 1 && <div className={`${carouselStyles.pagination} ${styles.galleryDots}`} aria-label="Facilities photograph positions">
            {facilityPhotos.map((item, index) => <button key={item.src} type="button" aria-label={`Show ${item.alt.toLowerCase()}`} aria-current={currentPhoto === index ? "true" : undefined}
              onClick={() => { if (loadedPhotos.current.has(index)) setPhotos(current => ({ current: index, previous: current.current })); }}><span /></button>)}
          </div>}
        </div>
        <ul className={styles.facilityList}>{location.facilities.map(label => { const Icon = facilityIcon(label); return <li key={label}><span className={shared.iconBox}><Icon aria-hidden="true" /></span><span>{label.replace(/\.$/, "").split(/:\s|\swith\s|\sincluding\s/i)[0]}</span></li>; })}</ul>
      </div>
    </section>

    <BlogCtaBanner sectionActions bg="transparent" className={shared.closingCta} eyebrow={null} title={`Emergency care in ${location.city}`}
      subtitle="Connect with our emergency team or find a specialist at Narayana Health"
      primaryBtn={{ href: CALL, text: "Call emergency", icon: <PhoneCall aria-hidden="true" /> }}
      secondaryBtn={{ href: doctorHref, text: "Find a doctor" }} phoneText="1800 309 0309" phoneHref={CALL} />
  </div>;
}
