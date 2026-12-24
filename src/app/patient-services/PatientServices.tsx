"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import styles from "./PatientServices.module.css";

const guides = [
  { title: "Book an appointment", subtitle: "Book a appointment with your doctor and get the care you need without the wait", href: "/book-an-appointment", image: "/patient-services/appointments-v3.webp" },
  { title: "Hospitals & Direction", subtitle: "Find the nearest hospital and get step-by-step directions for your visit.", href: "/hospitals-clinics", image: "/patient-services/hospitals-v2.webp" },
  { title: "Health Checkups", subtitle: "Get a complete health assessment tailored to your needs.", href: "/health-checkups", image: "/patient-services/checkups-v3.webp" },
  { title: "Contact Us", subtitle: "Reach out to us for appointments, support, or any questions you have.", href: "/contact-us", image: "/patient-services/contact-v3.webp" },
  { title: "Blogs", subtitle: "Explore articles that make healthcare clearer and easier to understand.", href: "/blog", image: "/patient-services/blogs-v3.webp" },
  { title: "About Narayana Health", subtitle: "Learn who we are, what we stand for, and how we care for millions.", href: "/about-us", image: "/patient-services/about-v3.webp" },
];

export default function PatientServices() {
  const { heroScale, heroRadius } = useLibraryHeroBlendShrink();
  return <div className={styles.page}>
    <div className={styles.heroStage}>
      <motion.header id="patient-guide-hero" className={styles.hero} data-nav-theme="dark"
        style={{ scale: heroScale, borderRadius: heroRadius }}>
        <div className={styles.portrait}>
          <Image src="/patient-services/hero-v2.webp" alt="A patient relations coordinator welcoming a family to the hospital" fill priority
            sizes="(max-width: 768px) 100vw, 60vw" className={styles.heroPhoto} />
        </div>
        <div className={styles.heroGlass} aria-hidden="true" />
        <div className={styles.heroScrim} aria-hidden="true" />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <h1><TextSweepEffect words={["Patient & Visitors Guide"]} finalColor="var(--white)" /></h1>
            <p>Everything you need to plan your visit and feel supported, before, during and after your care.</p>
          </div>
        </div>
      </motion.header>
    </div>
    <section id="patient-guide-cards" className={styles.grid} aria-label="Patient and visitor services">
      {guides.map((guide, index) => <article className={styles.card} key={guide.href}>
        <Link href={guide.href} className={styles.cardLink} aria-label={`${guide.title}: Know more`}>
          <Image src={guide.image} alt="" fill priority={index < 3} loading={index < 3 ? undefined : "eager"}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className={styles.photo} />
          <span className={styles.scrim} aria-hidden="true" />
          <div className={styles.copy}>
            <h2>{guide.title}</h2>
            <p>{guide.subtitle}</p>
          </div>
          <span className={styles.actionScrim} aria-hidden="true" />
          <div className={styles.reveal}><span className={styles.button}>Know more <ArrowUpRight size={18} aria-hidden="true" /></span></div>
        </Link>
      </article>)}
    </section>
    <ClinicalFloatingSideActions isScrolled consultHref="/book-an-appointment" consultLabel={"Book\nAppointment"} conditionTitle="planning your hospital visit" />
  </div>;
}
