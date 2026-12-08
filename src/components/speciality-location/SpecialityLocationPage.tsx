"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Building2, MapPin, Phone } from "lucide-react";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import { NearbySpecialistsCarousel } from "@/components/ui/NearbyClinicalCarousels";
import WholeCardCarousel from "@/components/ui/WholeCardCarousel";
import FacilityCard from "@/app/hospitals-clinics/FacilityCard";
import WhyChooseNHBento from "@/components/sections/why-choose-nh/WhyChooseNHBento";
import FacilitiesShowcase, { facilityShowcasePhotos } from "@/components/sections/facilities-services/FacilitiesShowcase";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import FacilityGallery from "@/components/facility/FacilityGallery";
import FacilityHeading from "@/components/facility/FacilityHeading";
import { DetailParagraph } from "@/components/ui/DetailReadingBlocks";
import EmergencyLocationPicker from "@/app/emergency/EmergencyLocationPicker";
import { warmClinicalImage } from "@/lib/clinicalCardImage";
import { duration, ease } from "@/lib/motion";
import { useHeroShrink } from "@/lib/useHeroShrink";
import type { SpecialityLocationData } from "@/data/specialityLocations";
import sectionButton from "@/components/ui/SectionButton.module.css";
import facilityStyles from "@/components/facility/FacilityProfile.module.css";
import styles from "./SpecialityLocationPage.module.css";

const TREATMENTS_SHOWN = 6;
/** Centres listed under the About copy; the hospitals carousel below carries the rest. */
const ABOUT_CENTRES = 3;
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export default function SpecialityLocationPage({ data }: { data: SpecialityLocationData }) {
  const router = useRouter();
  const calm = useReducedMotion();
  const { containerRef, wrapperStyle, heroMotionStyle } = useHeroShrink("detail");
  const title = `${data.name} Hospital in ${data.city}`;
  const centres = [...data.hospitals, ...data.clinics];
  const [expanded, setExpanded] = useState(false);
  const reveal = {
    initial: { opacity: calm ? 1 : 0, y: calm ? 0 : 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: calm ? 0 : duration.slower, ease: ease.out },
  };
  const facilityPhotos = useMemo(() => facilityShowcasePhotos(data.facilities,
    { src: "/emergency/locations/emergency-facilities-restored.webp", alt: "Hospital ward and inpatient care facilities" }), [data.facilities]);

  const metrics = [
    { value: data.hospitals.length, label: `${data.hospitals.length === 1 ? "Hospital" : "Hospitals"} offering ${data.care} in ${data.city}`, shortLabel: data.hospitals.length === 1 ? "Hospital" : "Hospitals" },
    ...(data.clinics.length ? [{ value: data.clinics.length, label: `Neighbourhood ${data.clinics.length === 1 ? "clinic" : "clinics"} for consultations`, shortLabel: data.clinics.length === 1 ? "Clinic" : "Clinics" }] : []),
    ...(data.doctors.length ? [{ value: data.doctors.length, label: `${data.name} specialists you can book`, shortLabel: "Specialists" }] : []),
    { value: data.treatments.length, label: "Treatments and procedures", shortLabel: "Treatments" },
  ];

  return <div className={styles.page} data-speciality-location>
    <div ref={containerRef} data-nav-theme="light" style={wrapperStyle}>
      <DetailReadingHero
        id="overview"
        style={heroMotionStyle}
        image="/doctor_patient.png"
        videoSrc={data.video}
        rightFocal
        parent={{ label: data.name, href: `/specialities/${data.slug}` }}
        currentLabel={data.city}
        title={title}
        introduction={`Find ${data.care} at Narayana Health in ${data.city}: ${[plural(data.hospitals.length, "hospital"), data.clinics.length ? plural(data.clinics.length, "clinic") : ""].filter(Boolean).join(" and ")}, with specialists you can book online.`}
        primaryAction={{ href: data.doctorsHref, label: "Book appointment" }}
        secondaryAction={<div className={styles.heroLocation}>
          <EmergencyLocationPicker value={data.citySlug} prompt="Choose city"
            options={data.cities.map(city => ({ value: city.slug, label: city.city }))}
            onChange={value => { if (value !== data.citySlug) router.push(`/${value}/${data.slug}`); }} />
        </div>}
        metrics={metrics}
      />
    </div>

    <div className={styles.content} data-nav-theme="light">
      <section id="summary" className={`${styles.section} ${styles.about}`} aria-labelledby="location-summary-title">
        <FacilityHeading id="location-summary-title" centered>{`About ${data.name} in ${data.city}`}</FacilityHeading>
        <div className={facilityStyles.split}>
          <FacilityGallery name={`${data.name} at Narayana Health, ${data.city}`} gallery={data.gallery} tour="" />
          <motion.div className={facilityStyles.overviewCopy} {...reveal}>
            <DetailParagraph>{data.summary[0]}</DetailParagraph>
            {data.summary.length > 1 && <>
              <div id="location-summary-more" hidden={!expanded}>{data.summary.slice(1).map(text => <DetailParagraph key={text}>{text}</DetailParagraph>)}</div>
              <button type="button" className={facilityStyles.textButton} aria-expanded={expanded} aria-controls="location-summary-more" onClick={() => setExpanded(!expanded)}>{expanded ? "Read less" : "Read more"}</button>
            </>}
            {centres.length > 0 && <ul className={`${facilityStyles.contacts} ${styles.aboutCentres}`} aria-label={`Narayana Health centres in ${data.city}`}>
              {centres.slice(0, ABOUT_CENTRES).map(unit => <li key={unit.id}><MapPin aria-hidden="true" />
                <div><Link href={unit.profilePath}>{unit.name}</Link><span>{unit.place}</span></div>
              </li>)}
              {centres.length > ABOUT_CENTRES && <li className={styles.aboutMore}><a className={facilityStyles.textLink} href="#hospitals">
                View all {plural(centres.length, data.clinics.length ? "centre" : "hospital")} in {data.city}</a></li>}
            </ul>}
            <div className={facilityStyles.actions}>
              <Link className={facilityStyles.primaryButton} href={data.doctorsHref}>Find a doctor</Link>
              <a className={facilityStyles.secondaryButton} href="tel:18003090309"><Phone aria-hidden="true" />1800 309 0309</a>
            </div>
          </motion.div>
        </div>
      </section>

      {data.treatments.length > 0 && <section id="treatments" className={`${styles.section} ${styles.container}`} aria-labelledby="location-treatments-title">
        <div className={styles.header}>
          <h2 id="location-treatments-title" className={styles.title}>Treatments &amp; Procedures</h2>
          <p className={styles.subtitle}>{data.name} treatments and procedures offered by Narayana Health specialists.</p>
        </div>
        <div className={styles.treatmentGrid}>
          {data.treatments.slice(0, TREATMENTS_SHOWN).map((item, index) => <motion.div key={item.id} {...reveal}
            transition={{ ...reveal.transition, delay: calm ? 0 : Math.min(index * duration.instant, duration.base) }}>
            <LibraryPhotoCard
              title={item.title}
              category={item.speciality}
              image={warmClinicalImage(item.image, "card")}
              description={buildCardHoverReading([
                item.overview,
                item.summary,
                item.duration ? `Typical procedure duration: ${item.duration}` : null,
                item.hospitalStay ? `Hospital stay: ${item.hospitalStay}` : null,
                item.recoveryTime ? `Expected recovery: ${item.recoveryTime}` : null,
                item.successRate ? `Clinical success rate: ${item.successRate}` : null,
              ])}
              metadata={<>
                <span>{item.hospitalStay ? `Stay: ${item.hospitalStay}` : "Minimal Stay"}</span>
                <span>{item.recoveryTime ? `Recovery: ${item.recoveryTime}` : "Fast Recovery"}</span>
              </>}
              secondary={[{ href: data.doctorsHref, label: "Find doctors" }]}
              primary={{ href: `/procedures/${item.slug}`, label: "Read more" }}
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 31vw"
            />
          </motion.div>)}
        </div>
        {data.treatments.length > TREATMENTS_SHOWN && <div className={styles.centerAction}>
          <Link href={`/treatments?search=${encodeURIComponent(data.specialitySlug)}`} className={sectionButton.button}>
            View all {data.treatments.length} treatments
          </Link>
        </div>}
      </section>}

      {centres.length > 0 && <section id="hospitals" className={`${styles.section} ${styles.container}`} aria-labelledby="location-hospitals-title">
        <div className={styles.header}>
          <h2 id="location-hospitals-title" className={styles.title}>Best {data.name} Hospitals in {data.city}</h2>
          <p className={styles.subtitle}>Hospitals and clinics in {data.city} where Narayana Health offers {data.care}.</p>
        </div>
        <WholeCardCarousel label={`${data.name} hospitals and clinics in ${data.city}`} labelledBy="location-hospitals-title">
          {centres.map((facility, index) => <FacilityCard key={facility.id} facility={facility} eager={index < 3} />)}
        </WholeCardCarousel>
        <div className={styles.centerAction}>
          <Link href="/hospitals-clinics" className={sectionButton.button}>Explore all hospitals &amp; clinics</Link>
        </div>
      </section>}

      {data.doctors.length > 0 && <div id="doctors" className={`${styles.section} ${styles.container} ${styles.doctors}`}>
        <NearbySpecialistsCarousel id="location-doctors" title={`Our ${data.name} Doctors in ${data.city}`}
          subtitle={`Book a consultation with a ${data.name.toLowerCase()} specialist in ${data.city}.`}
          doctors={data.doctors} hideCount sideControls sectionActions viewAllHref={data.doctorsHref} />
      </div>}

      <section id="why-us" className={styles.section} aria-labelledby="location-why-title">
        <div className={`${styles.header} ${styles.container}`}>
          <h2 id="location-why-title" className={styles.title}>Why Narayana Health?</h2>
          <p className={styles.subtitle}>Clinical outcomes, technology and affordability that make Narayana Health one of India’s most trusted hospital networks.</p>
        </div>
        <div className={styles.bento}><WhyChooseNHBento /></div>
      </section>

      {data.facilities.length > 0 && <section id="facilities" className={`${styles.section} ${styles.container}`} aria-labelledby="location-facilities-title">
        <div className={styles.header}>
          <h2 id="location-facilities-title" className={styles.title}>Facilities &amp; Services</h2>
          {data.facilitiesIntro.map(text => <p key={text} className={styles.subtitle}>{text}</p>)}
        </div>
        <motion.div {...reveal}><FacilitiesShowcase items={data.facilities} photos={facilityPhotos} /></motion.div>
      </section>}

      <section id="faqs" className={`${styles.section} ${styles.container}`} aria-labelledby="location-faq-title">
        <div className={styles.header}>
          <h2 id="location-faq-title" className={styles.title}>Frequently Asked Questions</h2>
        </div>
        <SpecialityFAQ faqs={data.faqs} theme="light" fluid idPrefix="location-faq" />
      </section>

      <BlogCtaBanner bg="transparent" className={styles.closingCta} eyebrow={null}
        title={`Looking for ${data.care} in ${data.city}?`}
        subtitle="Your health matters. That’s why we make finding and booking the right doctor easy."
        primaryBtn={{ href: data.doctorsHref, text: "Book appointment" }}
        secondaryBtn={{ href: "/hospitals-clinics", text: "Find our hospital", icon: <Building2 aria-hidden="true" /> }}
        phoneText="1800 309 0309" phoneHref="tel:18003090309" />
    </div>

    <ClinicalFloatingSideActions consultHref={data.doctorsHref} conditionTitle={title} mobileConsultHref={data.doctorsHref} />
  </div>;
}
