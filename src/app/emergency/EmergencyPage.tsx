"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image, { getImageProps } from "next/image";
import type Lenis from "lenis";
import { motion, useReducedMotion } from "framer-motion";
import { Activity, ArrowUpRight, Award, Brain, ChevronDown, Clock3, Download, HeartPulse, MapPin, Play, ShieldCheck, Stethoscope, Users, X } from "lucide-react";
import { PhoneCall } from "@/components/animate-ui/icons/hugeicons/phone-call";
import EmergencyCareExplorer from "./EmergencyCareExplorer";
import EmergencyGuideCarousel from "./EmergencyGuideCarousel";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import HospitalCarousel from "@/components/ui/HospitalCarousel";
import Link from "next/link";
import buttonStyles from "@/components/ui/Button.module.css";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import csrStyles from "@/components/csr/CsrEditorialsGrid.module.css";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import { ChevronDown as AnimatedChevronDown } from "@/components/animate-ui/icons/lucide/chevron-down";
import MenuAction from "@/components/layout/navigation/MenuAction";
import navStyles from "@/components/layout/Navbar.module.css";
import { duration, ease } from "@/lib/motion";
import content from "./emergency-content.json";
import playerStyles from "@/components/ui/DoctorOverviewCarousel.module.css";
import styles from "./EmergencyPage.module.css";

// Matches the visible number on NH's live banner and its condition callouts.
// The live banner's underlying 0308 link disagrees with its printed 0309 number.
const CALL = "tel:18003090309";
const PHONE = "1800 309 0309";
const sections = [
  { id: "overview", label: "Overview" },
  { id: "conditions", label: "Conditions We Treat" },
  { id: "expertise", label: "Our Expertise" },
  { id: "procedures", label: "Emergency Procedures" },
  { id: "hospitals", label: "Hospitals with 24x7 Emergency" },
];
const mobileHero = getImageProps({ src: "/emergency/nh-ambulance-night-mobile-v2.webp", alt: "", fill: true, sizes: "100vw" }).props;
// Reuses the image-circle vocabulary of the demo Diseases & Conditions directory.
const conditionCategories = [
  { label: "Trauma & accidents", image: "/Specialities icons/Orthopedics.jpeg" },
  { label: "Heart", image: "/Specialities icons/Cardiology.jpeg" },
  { label: "Brain & stroke", image: "/Specialities icons/Neurology.jpeg" },
  { label: "Airway & breathing", image: "/Specialities icons/Pulmonology.jpeg" },
  { label: "Ear, nose & throat", image: content.conditions[4].image },
  { label: "Stomach & gut", image: "/Specialities icons/Gastroenterology.jpeg" },
  { label: "Kidneys", image: "/Specialities icons/Nephrology.jpeg" },
  { label: "Diabetes & electrolytes", image: content.conditions[7].image },
  { label: "Infection & sepsis", image: content.conditions[8].image },
  { label: "Maternity", image: content.conditions[9].image },
  { label: "Children", image: "/Specialities icons/Paediatrics.jpeg" },
  { label: "Poisoning & bites", image: content.conditions[11].image },
  { label: "Cancer", image: "/Specialities icons/Cancer Care.jpeg" },
  { label: "Urology", image: "/Specialities icons/Urology.jpeg" },
];
const teamIcons = [ShieldCheck, Clock3, Activity, HeartPulse, Brain, Stethoscope, Users, HeartPulse, Clock3];

const compactQuery = "(max-width: 768px)";
function subscribeCompact(onChange: () => void) {
  const media = window.matchMedia(compactQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const compactSnapshot = () => window.matchMedia(compactQuery).matches;
// Match the existing desktop entrance on the server; mobile settles without motion.
const serverCompactSnapshot = () => false;

export default function EmergencyPage() {
  const reduced = useReducedMotion();
  const compact = useSyncExternalStore(subscribeCompact, compactSnapshot, serverCompactSnapshot);
  const calm = Boolean(reduced) || compact;
  const { heroMotionStyle } = useLibraryHeroBlendShrink();
  const root = useRef<HTMLDivElement>(null);
  const heroFrame = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("overview");
  const tabs = useRef<HTMLDivElement>(null);
  const chapter = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const sharedJourney = useRef<HTMLDivElement>(null);
  const [tabsPinned, setTabsPinned] = useState(false);
  const [city, setCity] = useState("Bangalore");
  const [videoOpen, setVideoOpen] = useState(false);
  const videoPlay = useRef<HTMLButtonElement>(null);
  const videoClose = useRef<HTMLButtonElement>(null);
  const [showCall, setShowCall] = useState(false);
  const hospitals = (content.cities.find(item => item.label === city)?.hospitals ?? []).map(hospital => ({
    id: String(hospital.id), name: hospital.name, address: hospital.address || hospital.city,
    image: hospital.id === 38 ? "/emergency/mazumdar-shaw.webp" : hospital.id === 32 ? "/emergency/hsr-hospital.webp" : `/emergency/hospital-${hospital.id}.webp`,
    href: `https://www.narayanahealth.org/${hospital.slug}`,
    appointmentHref: `/search?q=${encodeURIComponent(hospital.name)}`, phone: "18003090309",
  }));
  const appear = { initial: { opacity: calm ? 1 : 0, scale: calm ? 1 : 0.96 }, whileInView: { opacity: 1, scale: 1 }, viewport: { once: true, margin: "-40px" }, transition: { duration: calm ? 0 : duration.slowest, ease: ease.spring } };
  const cardBlur = (index: number) => ({ initial: { opacity: calm ? 1 : 0, y: calm ? 0 : 16, filter: calm ? "blur(0px)" : "blur(12px)" }, whileInView: { opacity: 1, y: 0, filter: "blur(0px)" }, viewport: { once: true, margin: "-40px" }, transition: { duration: calm ? 0 : duration.slower, delay: calm ? 0 : Math.min(index * 0.08, 0.4), ease: ease.out } });
  const reveal = { initial: { opacity: calm ? 1 : 0, y: calm ? 0 : 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.1 }, transition: { duration: calm ? 0 : duration.slowest, ease: ease.out } };

  useEffect(() => {
    let frame = 0;
    let followUntil = 0;
    let previousOffset = -1;
    const nav = document.querySelector("nav");
    const measure = () => {
      frame = 0;
      const offset = Math.max(0, nav?.getBoundingClientRect().bottom ?? 0);
      const barHeight = tabs.current?.offsetHeight ?? 0;
      if (Math.abs(offset - previousOffset) > 0.1) {
        root.current?.style.setProperty("--emergency-nav-offset", `${offset}px`);
        previousOffset = offset;
      }
      // The inset tab row becomes a full-width glass rail below the main nav.
      // It remains available through the shared sections, like the library dock.
      setTabsPinned(
        (heroFrame.current?.getBoundingClientRect().bottom ?? Infinity) <= offset + 1 &&
        (root.current?.getBoundingClientRect().bottom ?? Infinity) > offset + barHeight
      );
      // The site footer is fixed behind the page; its viewport position cannot
      // tell us when it is revealed. Use the opaque page curtain’s end instead.
      setShowCall((heroFrame.current?.getBoundingClientRect().bottom ?? Infinity) < offset && (root.current?.getBoundingClientRect().bottom ?? Infinity) > innerHeight);
      // CSS can continue moving the main nav after its last style mutation.
      // Follow that short transition so the section rail never leaves a gap.
      if (performance.now() < followUntil) frame = requestAnimationFrame(measure);
    };
    const schedule = () => { followUntil = performance.now() + duration.slowest * 1000; if (!frame) frame = requestAnimationFrame(measure); };
    const observer = new MutationObserver(schedule);
    if (nav) observer.observe(nav, { attributes: true, attributeFilter: ["style"] });
    const resize = new ResizeObserver(schedule);
    if (panel.current) resize.observe(panel.current);
    if (chapter.current) resize.observe(chapter.current);
    if (tabs.current) resize.observe(tabs.current);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    measure();
    return () => { observer.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, []);

  useEffect(() => {
    if (videoOpen) videoClose.current?.focus({ preventScroll: true });
  }, [videoOpen]);

  useEffect(() => {
    const selected = document.getElementById(`emergency-tab-${active}`);
    const list = selected?.parentElement;
    if (!list || !selected) return;
    const rect = selected.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    if (rect.left < listRect.left || rect.right > listRect.right) list.scrollTo({ left: list.scrollLeft + rect.left - listRect.left - (list.clientWidth - rect.width) / 2, behavior: reduced ? "instant" : "smooth" });
  }, [active, reduced]);

  const scrollToTabContent = useCallback(() => {
    return requestAnimationFrame(() => {
      const target = panel.current;
      if (!target) return;
      const contentTop = scrollY + target.getBoundingClientRect().top;
      const barHeight = tabs.current?.offsetHeight ?? 0;
      const navHeight = document.querySelector("nav")?.getBoundingClientRect().height ?? 0;
      // Scrolling up reveals the main nav; scrolling down hides it.
      const navWillShow = scrollY > contentTop - barHeight || document.documentElement.dataset.navVisible === "true";
      const navOffset = navWillShow ? navHeight : 0;
      const top = Math.max(0, contentTop - barHeight - navOffset);
      const lenis = (window as unknown as { lenis?: Lenis }).lenis;
      // Tab replacement changes the document height. Resync the existing scroll
      // controller and use it so its next frame cannot override native scrolling.
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(top, {
          immediate: calm,
          duration: duration.slowest,
          onComplete: () => {
            // A height change can reveal the main nav during the scroll. Keep
            // the new panel below the whole rail after that transition settles.
            const overlap = (tabs.current?.getBoundingClientRect().bottom ?? 0) - target.getBoundingClientRect().top;
            if (overlap > 1) lenis.scrollTo(Math.max(0, scrollY - overlap), { immediate: true });
          },
        });
      } else window.scrollTo({ top, behavior: calm ? "instant" : "smooth" });
    });
  }, [calm]);

  useEffect(() => {
    let scrollFrame = 0;
    const sync = () => {
      const next = sections.find(item => `#${item.id}` === location.hash);
      if (!next) return;
      setActive(next.id);
      cancelAnimationFrame(scrollFrame);
      scrollFrame = scrollToTabContent();
    };
    const frame = requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(scrollFrame); window.removeEventListener("hashchange", sync); };
  }, [scrollToTabContent]);

  const closeVideo = () => {
    setVideoOpen(false);
    requestAnimationFrame(() => videoPlay.current?.focus({ preventScroll: true }));
  };

  const changeTab = (id: string) => {
    const next = sections.find(item => item.id === id);
    if (!next) return;
    setActive(next.id);
    history.replaceState(null, "", `#${next.id}`);
    scrollToTabContent();
  };

  const renderTabs = () => <><div role="tablist" aria-label={"Emergency care sections"} className={`${styles.tabList} ${styles.desktopTabs}`}>{sections.map((item, index) => <button key={item.id} id={`emergency-tab-${item.id}`} type="button" role="tab" aria-selected={active === item.id} aria-controls="emergency-tab-panel" tabIndex={active === item.id ? 0 : -1} onClick={() => changeTab(item.id)} onKeyDown={event => { const next = event.key === "ArrowRight" ? (index + 1) % sections.length : event.key === "ArrowLeft" ? (index - 1 + sections.length) % sections.length : event.key === "Home" ? 0 : event.key === "End" ? sections.length - 1 : null; if (next !== null) { event.preventDefault(); changeTab(sections[next].id); document.getElementById(`emergency-tab-${sections[next].id}`)?.focus({ preventScroll: true }); } }}><span className={styles.tabLabel}>{item.label}</span></button>)}</div>
    <div className={styles.mobileTabs}>
      <label className={styles.srOnly} htmlFor={"emergency-section"}>Emergency care section</label>
      <div className={styles.sectionPicker}>
        <select id={"emergency-section"} value={active} aria-controls="emergency-tab-panel" onChange={event => changeTab(event.target.value)}>
          {sections.map(item => <option key={item.id} value={item.id}>{item.id === "hospitals" ? "24/7 emergency hospitals" : item.label}</option>)}
        </select>
        <ChevronDown aria-hidden="true" />
      </div>
    </div>
  </>;

  return <div ref={root} className={styles.page} data-emergency-page data-emergency-appearance="light">
    <motion.div ref={heroFrame} className={styles.heroStage}>
    <motion.section className={styles.hero} style={calm ? undefined : heroMotionStyle} data-nav-theme="dark" aria-labelledby="emergency-title">
      <picture><source media="(max-width: 768px)" srcSet={mobileHero.srcSet} sizes="100vw" /><Image src="/emergency/nh-ambulance-night-v2.webp" alt="A Narayana Health ambulance on a night road with emergency lights and traffic light trails" fill sizes="100vw" loading="eager" fetchPriority="high" className={styles.heroPhoto} /></picture>
      <div className={styles.heroShade} aria-hidden="true" />
      <div className={`${styles.container} ${styles.heroInner}`}><div className={styles.nearLockup}>
        <h1 id="emergency-title" className={styles.nearTitle}><Image src="/emergency/near-campaign-v2.webp" alt="With you. NEAR you. Narayana Emergency Ambulance Response." fill sizes="(max-width: 768px) 384px, 576px" preload className={styles.nearArtwork} /></h1>
        <div className={styles.heroPhone}><p>One number for every medical need</p><a className={styles.phoneNumber} href={CALL} aria-label={`Call ${PHONE}`}>{PHONE}</a><motion.a href={CALL} className={`${navStyles.emergencyBtn} ${navStyles.emergencyBtnSolid} ${styles.callButton}`} initial="initial" whileHover="animate" whileFocus="animate"><PhoneCall animateOnHover aria-hidden="true" /><span>Call Now</span><ArrowUpRight aria-hidden="true" /></motion.a></div>
      </div></div>
      <a className={styles.scrollCue} href="#overview" onClick={event => { event.preventDefault(); changeTab("overview"); }}><span>Explore our emergency care</span><AnimatedChevronDown /></a>
    </motion.section>
    </motion.div>

    <div ref={tabs} className={`${styles.mainTabs} ${tabsPinned ? styles.tabsPinned : ""}`} data-emergency-tabs data-nav-theme="light">{renderTabs()}</div>
    <div ref={chapter} className={styles.tabExperience} data-nav-theme="light">
    <div ref={panel} id="emergency-tab-panel" role={compact ? "region" : "tabpanel"} aria-label={compact ? sections.find(item => item.id === active)?.label : undefined} aria-labelledby={compact ? undefined : `emergency-tab-${active}`} tabIndex={-1}>
    {active === "overview" && <section id="overview" className={`${styles.container} ${styles.overviewHero}`} data-nav-theme="dark" aria-labelledby="overview-title">
      <div className={styles.overviewMedia}>
        <Image src="/assets/doctor_team.png" alt="Narayana Health's multidisciplinary emergency care team" fill sizes="100vw" preload className={styles.overviewPhoto} />
        <div className={styles.overviewShade} aria-hidden="true" />
      </div>
      <div className={styles.overviewLayout}>
        <motion.div {...reveal} className={styles.overviewCopy}><h2 id="overview-title" className={styles.sectionTitle}><span className={styles.overviewTitleLine}>Expert Emergency Care</span><span className={styles.overviewTitleLine}>Anytime You Need It</span></h2><p>{content.overview.subtitle}</p></motion.div>
        <motion.div {...reveal} className={styles.overviewMetrics} aria-labelledby="network-title"><h3 id="network-title">India’s Most Comprehensive Emergency Care Network</h3><dl>{content.response.items.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.description}</dd></div>)}</dl></motion.div>
      </div>
    </section>}

    {active === "conditions" && <section id="conditions" className={styles.section} aria-labelledby="conditions-title">
      <motion.div {...reveal} className={`${styles.container} ${styles.sectionHeader}`}><h2 id="conditions-title" className={styles.sectionTitle}>Conditions We Treat</h2><p className={styles.subtitle}>Explore {content.conditions.length} areas of emergency care.</p></motion.div>
      <EmergencyCareExplorer headingId="conditions-title" areas={content.conditions.map((item, index) => ({ ...item, label: conditionCategories[index].label, circleImage: conditionCategories[index].image }))} />
    </section>}

    {(active === "overview" || active === "expertise") && <section id="expertise" className={`${styles.section} ${styles.container}`} aria-labelledby="expertise-title">
      <motion.div {...reveal} className={styles.sectionHeader}><h2 id="expertise-title" className={styles.sectionTitle}>{content.team.title}</h2><p className={styles.subtitle}>{content.team.subtitle}</p></motion.div>
      <div className={styles.teamGrid}>{content.team.items.slice(0, active === "expertise" ? content.team.items.length : 6).map((item, index) => { const Icon = teamIcons[index]; return <motion.article {...reveal} key={item.title} className={styles.teamCard}><span className={styles.iconBox}><Icon aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.subtitle}</p></div></motion.article>; })}</div>
      {active === "overview" && <div className={styles.centerAction}><MenuAction label="Explore our expertise" context="View the full emergency team and protocols" onClick={() => changeTab("expertise")} /></div>}
    </section>}

    {active === "expertise" && <>
      <section className={styles.section} aria-labelledby="protocol-title"><motion.div {...reveal} className={`${styles.container} ${styles.sectionHeader}`}><h2 id="protocol-title" className={styles.sectionTitle}>{content.protocols.title}</h2><p className={styles.subtitle}>{content.protocols.subtitle}</p></motion.div>
        <div className={`${styles.container} ${styles.photoRail}`}><HorizontalMediaRail id="emergency-protocols" labelledBy="protocol-title" itemLabel="emergency protocols" heading={null} variant="gallery">
          {content.protocols.items.map((item, index) => <motion.article {...reveal} key={item.title} className={styles.photoCard}><Image src={`/emergency/protocol-${index}.webp`} alt="" fill sizes="(max-width: 768px) 85vw, 512px" /><div className={styles.photoCardShade} aria-hidden="true" /><div className={styles.photoCardCopy}><h3>{item.title}</h3><p className={styles.protocolHeading}>{item.heading}</p><p>{item.description}</p></div></motion.article>)}
        </HorizontalMediaRail></div>
      </section>
      <section className={`${styles.performanceSection} ${styles.container}`} aria-labelledby="performance-title"><div className={styles.performance}>
        <motion.div className={styles.performanceBackground} initial={{ opacity: calm ? 1 : 0, filter: calm ? "blur(0px)" : "blur(16px)" }} whileInView={{ opacity: 1, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: calm ? 0 : duration.slowest, ease: ease.out }}><Image src="/bento-advanced-technology.jpg" alt="" fill sizes="100vw" className={styles.performancePhoto} /></motion.div><div className={styles.performanceShade} aria-hidden="true" />
        <div className={styles.performanceContent}><motion.div {...reveal} className={styles.sectionHeader}><h2 id="performance-title" className={styles.sectionTitle}>{content.performance.title}</h2><p className={styles.subtitle}>{content.performance.subtitle}</p></motion.div>
          <motion.dl className={styles.performanceGrid} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: calm ? 0 : duration.fast } } }}>
            {content.performance.items.map(item => <motion.div key={item.title} variants={{ hidden: { opacity: calm ? 1 : 0, filter: calm ? "blur(0px)" : "blur(8px)" }, visible: { opacity: 1, filter: "blur(0px)", transition: { duration: calm ? 0 : duration.slowest, ease: ease.out } } }}><dt>{item.title}</dt><dd>{item.subtitle}</dd><dd className={styles.benchmark}>{item.head.replace("Benchmark1-", "Benchmark¹ · ")}</dd></motion.div>)}
          </motion.dl><p className={styles.sourceNote}>{content.performance.note}</p>
        </div>
      </div></section>
    </>}

    {active === "procedures" && <section id="procedures" className={styles.section} aria-labelledby="procedures-title"><motion.div {...reveal} className={`${styles.container} ${styles.sectionHeader}`}><h2 id="procedures-title" className={styles.sectionTitle}>Emergency Procedures We Perform</h2></motion.div>
      <EmergencyCareExplorer headingId="procedures-title" expanded areas={content.procedures.map((item, index) => ({ ...item, label: ["Airway & critical care", "Lungs & ventilation", "Heart", "Brain", "Surgery", "Women’s care", "Trauma & injuries", "Sugar & blood pressure", "Kidneys", "Poisoning", "Children", "Ear, nose & throat"][index], image: content.conditions[[3, 3, 1, 2, 5, 9, 0, 7, 6, 11, 10, 4][index]].image }))} />
    </section>}

    {active === "hospitals" && <section id="hospitals" className={`${styles.section} ${styles.hospitalsTab}`} aria-label="Hospitals with 24x7 Emergency">
      <div className={`${styles.container} ${styles.hospitalsSection}`}>
        <motion.div {...reveal} className={styles.hospitalHeader}>
          <h2 id="hospitals-title" className={styles.sectionTitle}>Hospitals with 24/7 Emergency</h2>
          <p className={styles.subtitle}>Round-the-clock emergency care across our hospitals.</p>
          <div className={styles.citySwitcher}><label className={styles.srOnly} htmlFor="emergency-city">Choose your location</label><div className={styles.selectWrap}><MapPin aria-hidden="true" /><select id="emergency-city" value={city} onChange={event => setCity(event.target.value)}>{content.cities.map(item => <option value={item.label} key={item.label}>{item.label}</option>)}</select><ChevronDown aria-hidden="true" /></div></div>
        </motion.div>
        <HospitalCarousel key={city} hospitals={hospitals} theme="light" compact />
        <div className={styles.centerAction}><Link href="/hospitals-clinics" className={`${buttonStyles.button} ${buttonStyles.secondary} ${buttonStyles.md} ${styles.hospitalViewAll}`}>Explore all care centres</Link></div>
        {hospitals.length === 0 && <p className={styles.empty}>No locations are listed for this city on the current directory. <a href={CALL}>Call {PHONE}</a> for assistance.</p>}
      </div>
    </section>}
    </div>
    </div>

    {/* Shared content remains mounted and unchanged when the care tab changes. */}
    <div ref={sharedJourney} className={styles.sharedJourney} data-nav-theme="light" data-emergency-shared>
      <section className={`${styles.section} ${styles.container}`} aria-labelledby="stroke-centre-title">
        <motion.div
          initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.94, filter: reduced ? "blur(0px)" : "blur(8px)" }}
          whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduced ? 0 : duration.slowest, ease: ease.out }}
          className={styles.certificationIntro}
        >
          <div className={styles.certificationImage}><Image src="/emergency/mazumdar-shaw.webp" alt="Mazumdar Shaw Medical Centre, Bangalore" fill sizes="(max-width: 900px) 100vw, 600px" /></div>
          <div className={styles.certificationText}>
            <span className={styles.certificationSeal}><Award aria-hidden="true" /></span>
            <h2 id="stroke-centre-title" className={styles.sectionTitle}>{content.certification.title}</h2>
            <p className={styles.subtitle}>{content.certification.subtitle}</p>
            <span className={styles.centreLocation}><MapPin aria-hidden="true" />{content.certification.image_text}</span>
          </div>
        </motion.div>
      </section>

<section className={styles.section} data-nav-theme="light" aria-labelledby="why-emergency-title"><div className={styles.container}><motion.div {...reveal} className={styles.sectionHeader}><h2 id="why-emergency-title" className={styles.sectionTitle}>{content.benefits.title}</h2><p className={styles.subtitle}>{content.benefits.subtitle}</p></motion.div>
      <motion.div {...appear} className={styles.careGrid}>{content.benefits.items.map((item, index) => <motion.article {...cardBlur(index)} key={item.title} className={styles.careCard} data-card={index} data-nav-theme="dark"><Image src={["/navigation/services-ambulance.webp", "/emergency/care-1.webp", "/assets/doctor_team.png"][index]} alt={item.title} fill sizes="(max-width: 768px) 90vw, 40vw" className={styles.coverPhoto} /><div className={styles.cardWash} /><div className={styles.careCopy}><h3>{item.title}</h3><p>{item.description}</p></div></motion.article>)}</motion.div>
    </div></section>

<section className={styles.section} data-nav-theme="light" aria-labelledby="inside-er-title"><motion.div {...reveal} className={`${styles.container} ${styles.sectionHeader}`}><h2 id="inside-er-title" className={styles.sectionTitle}>{content.video.title}</h2><p className={styles.subtitle}>{content.video.subtitle}</p></motion.div>
      <motion.div {...reveal} className={`${styles.container} ${styles.emergencyVideo}`}>
        <div className={playerStyles.videoCard}>
          <div className={playerStyles.videoWrapper} onKeyDown={event => {
            if (event.key === "Escape" && videoOpen) { event.preventDefault(); closeVideo(); }
          }}>
            {videoOpen ? <>
              <iframe className={playerStyles.videoIframe}
                src="https://www.youtube-nocookie.com/embed/PXX79R0w6Cc?autoplay=1&rel=0&modestbranding=1&playsinline=1"
                title="Inside the Emergency Room — Narayana Health"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              <button ref={videoClose} type="button" className={playerStyles.closePlayerBtn} onClick={closeVideo} aria-label="Close video player"><X aria-hidden="true" /></button>
            </> : <>
              <Image src="/emergency/er-video.webp" alt="Inside ER: real emergency cases from Narayana Health" fill
                sizes="(max-width: 768px) calc(100vw - 40px), (max-width: 1100px) calc(100vw - 64px), (max-width: 1336px) calc(100vw - 96px), 1240px"
                className={playerStyles.thumbnailImage} />
              <div className={playerStyles.bottomOverlay} aria-hidden="true" />
              <button ref={videoPlay} type="button" className={`${playerStyles.playButton} ${styles.videoPlay}`} onClick={() => setVideoOpen(true)} aria-label="Play Inside the Emergency Room">
                <Play aria-hidden="true" fill="currentColor" strokeWidth={0} className={playerStyles.playIcon} />
              </button>
            </>}
          </div>
        </div>
      </motion.div></section>

<section className={styles.section} aria-labelledby="guide-title"><motion.div {...reveal} className={`${styles.container} ${styles.sectionHeader}`}><h2 id="guide-title" className={styles.sectionTitle}>{content.articles.title}</h2><p className={styles.subtitle}>{content.articles.subtitle}</p></motion.div>
      <motion.div {...appear} className={styles.container}><EmergencyGuideCarousel items={content.articles.items} labelledBy="guide-title" staticMotion={calm} /></motion.div>
    </section>

<section className={styles.section} aria-labelledby="newsletter-title"><motion.div {...reveal} className={`${styles.container} ${styles.sectionHeader}`}><h2 id="newsletter-title" className={styles.sectionTitle}>{content.newsletters.title}</h2><p className={styles.subtitle}>{content.newsletters.subtitle}</p></motion.div>
      <motion.div {...appear} className={`${styles.container} ${styles.newsletterRail}`}>
        <HorizontalMediaRail id="emergency-newsletters" labelledBy="newsletter-title" itemLabel="emergency newsletters" heading={null} variant="gallery">
          {content.newsletters.items.map((item, index) => <motion.article {...cardBlur(index)} key={item.title} className={`${csrStyles.editorialCard} ${styles.newsletterCard}`}>
            <Image src={item.image} alt="" fill sizes="(max-width: 768px) 85vw, 420px" className={csrStyles.cardBgImage} />
            <div className={csrStyles.cardGradient} aria-hidden="true" />
            <div className={csrStyles.cardContent}>
              <div className={csrStyles.cardTextGroup}><span className={csrStyles.cardEyebrow}>Emergency newsletter</span><h3 className={csrStyles.cardTitle}>{item.title}</h3></div>
              <div className={csrStyles.cardBottomSlot}>
                <div className={csrStyles.cardRestingMeta}><span className={csrStyles.metaBadge}>frontlinER</span><span className={csrStyles.metaBadge}>PDF</span></div>
                <div className={csrStyles.cardActions}><a href={item.cta_link} target="_blank" rel="noopener noreferrer" className={csrStyles.downloadBtn} aria-label={`Download ${item.title}`}><Download aria-hidden="true" />{item.cta_name}</a></div>
              </div>
            </div>
          </motion.article>)}
        </HorizontalMediaRail>
      </motion.div>
    </section>

<section className={styles.section} data-nav-theme="light" aria-labelledby="faq-title"><div className={styles.container}><motion.div {...reveal} className={styles.sectionHeader}><h2 id="faq-title" className={styles.sectionTitle}>{content.faqs.title}</h2><p className={styles.subtitle}>{content.faqs.subtitle}</p></motion.div><SpecialityFAQ fluid className={styles.mobileFaq} faqs={content.faqs.items} theme="light" defaultOpenIndex={null} /></div></section>

<div onClickCapture={event => {
      if (event.target instanceof Element && event.target.closest('a[href="#hospitals"]')) {
        event.preventDefault();
        changeTab("hospitals");
      }
    }}><BlogCtaBanner bg="transparent" className={styles.closingCta}
      eyebrow="24×7 EMERGENCY CARE ACROSS INDIA"
      title="Looking for Expert Medical Care?"
      subtitle="Your health matters. That’s why we make finding and booking the right doctor easy."
      primaryBtn={{ href: "/doctors", text: "Book Appointment" }}
      secondaryBtn={{ href: "#hospitals", text: "Find Our Hospital" }}
      phoneText={`Call 24×7: ${PHONE}`} phoneHref={CALL} /></div>

    </div>

    {showCall && <aside className={styles.mobileCall} aria-label="Emergency call shortcut"><span><strong>24/7 Emergency</strong><small>{PHONE}</small></span><a href={CALL} aria-label={`Call emergency care on ${PHONE}`}><PhoneCall aria-hidden="true" /><span>Call now</span></a></aside>}

  </div>;
}
