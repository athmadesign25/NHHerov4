"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Ambulance, ChevronDown, ClipboardCheck, Microscope, ShieldCheck, ShieldPlus, Stethoscope, type LucideIcon } from "lucide-react";
import { SERVICE_MENU_SECTIONS } from "./service-menu-data";
import MenuAction from "./MenuAction";
import mobilePatterns from "./MobileMenuPatterns.module.css";
import { mobileMenuLabel } from "./mobile-menu-label";
import styles from "./ServicesMegaMenu.module.css";
import grouped from "./EditorialMegaMenu.module.css";
import photo from "./ServicesPhotoPreview.module.css";
import links from "./ServicesLinksPreview.module.css";

type Section = (typeof SERVICE_MENU_SECTIONS)[number];
type ServiceLink = Section["groups"][number]["links"][number];

// Desktop tiles share the same content and destinations as the mobile menu.
const PHOTO_IMAGES: Record<string, { src: string; crop: string }> = {
  "Book Health Checkup": { src: "/health-checkup-consultation.jpg", crop: "checkup" },
  "Aarogyam": { src: "/doctor_patient.png", crop: "consultation" },
  "Narayana One Health": { src: "/Hero image.png", crop: "oneHealth" },
  "Narayana Aditi Insurance": { src: "/assets/patient_1.png", crop: "family" },
  "Arya Health Insurance": { src: "/images/heroes/diseases_hero_v4.jpg", crop: "consultation" },
  "Clinical Specialties": { src: "/Specialities icons/Cardiology.jpeg", crop: "clinical" },
  "Diagnostics": { src: "/bento-advanced-technology.jpg", crop: "diagnostics" },
  "Ambulance & Emergency": { src: "/emergency/nh-ambulance-night-v2.webp", crop: "ambulance" },
};

// This comparison keeps the shared destinations and the established CoE icons.
const LINK_ICONS: Record<string, LucideIcon> = {
  "Book Health Checkup": ClipboardCheck,
  "Narayana Aditi Insurance": ShieldCheck,
  "Arya Health Insurance": ShieldPlus,
  "Clinical Specialties": Stethoscope,
  "Diagnostics": Microscope,
  "Ambulance & Emergency": Ambulance,
};

function ServiceTile({ link, onNavigate, mobile, photoPreview = false }: {
  link: ServiceLink; onNavigate: () => void; mobile: boolean; photoPreview?: boolean;
}) {
  const previewImage = photoPreview ? PHOTO_IMAGES[link.label] : undefined;
  const image = previewImage?.src ?? link.image;
  return <Link href={link.href} className={`${styles.serviceTile} ${photoPreview ? photo.tile : ""} ${link.imageTreatment === "portrait" ? styles.insuranceTile : ""} ${link.imageTreatment === "ambulance" ? styles.ambulanceTile : ""} ${link.imageTreatment === "diagnostics" ? styles.diagnosticsTile : ""} ${link.imageTreatment === "clinical" ? styles.clinicalTile : ""}`} onClick={onNavigate} aria-label={link.label}>
    {image && <span className={previewImage ? `${photo.image} ${photo[previewImage.crop]}` : styles.tileImage} aria-hidden="true">
      <Image src={image} alt="" fill sizes={photoPreview ? "222px" : "(min-width: 1100px) 180px, 40vw"} />
    </span>}
    {photoPreview && <span className={photo.wash} aria-hidden="true" />}
    <span className={`${grouped.itemCopy} ${styles.tileCopy}`}>
      <span className={`${styles.tileLabel} ${photoPreview ? photo.label : ""}`}>{(link.lines ?? [link.label]).map((line, index) => <span key={line}>
        {mobile ? (index === 0 ? mobileMenuLabel(line) : line.toLowerCase()) : line}
      </span>)}</span>
    </span>
    {link.tag && <span className={`${styles.brandTag} ${photoPreview ? photo.tag : ""}`}>{link.tag}</span>}
  </Link>;
}

function ServiceContent({ section, onNavigate, mobile = false, photoPreview = false, linksPreview = false }: {
  section: Section; onNavigate: () => void; mobile?: boolean; photoPreview?: boolean; linksPreview?: boolean;
}) {
  const id = useId();
  if (mobile) return <div className={styles.sectionContent}>
    <ul className={styles.textLinks}>
      {section.groups[0].links.map(link => <li key={link.href}><Link href={link.href} className={mobilePatterns.link} onClick={onNavigate}>{mobileMenuLabel(link.label)}</Link></li>)}
      {section.brands?.map(brand => <li key={brand.href}><Link href={brand.href} className={mobilePatterns.link} onClick={onNavigate}>{mobileMenuLabel(brand.label)}</Link></li>)}
      {section.groups.slice(1).flatMap(group => group.links).map(link => <li key={link.href}><Link href={link.href} className={mobilePatterns.link} onClick={onNavigate}>{mobileMenuLabel(link.label)}</Link></li>)}
    </ul>
    {section.footer && <MenuAction label={section.footer.label} href={section.footer.href} context="View all centres of excellence" onClick={onNavigate} />}
  </div>;
  const tiled = !linksPreview && section.id !== "centres";
  const brands = photoPreview
    ? [...(section.brands ?? [])].sort((a, b) => Number(a.logoShape !== "portrait") - Number(b.logoShape !== "portrait"))
    : section.brands;
  const linkList = (group: Section["groups"][number]) => <ul className={tiled ? styles.tileList : `${styles.textLinks} ${photoPreview ? photo.coeList : ""}`} aria-label={group.title}>
    {group.links.map(link => {
      const Icon = linksPreview ? LINK_ICONS[link.label] ?? link.icon : link.icon;
      return <li key={link.href}>
        {tiled ? <ServiceTile link={link} onNavigate={onNavigate} mobile={mobile} photoPreview={photoPreview} /> : <Link href={link.href} className={`${styles.textLink} ${photoPreview ? photo.textLink : ""}`} onClick={onNavigate}>
          {Icon && <span className={`${grouped.iconBox} ${photoPreview ? photo.iconBox : ""}`} aria-hidden="true"><Icon strokeWidth={1.5} className={`${grouped.itemIcon} ${styles.menuIcon} ${photoPreview ? photo.icon : ""}`} /></span>}
          <span data-nav-text data-nav-label={link.label}>{link.label}</span>
        </Link>}
      </li>;
    })}
  </ul>;

  return <div className={styles.sectionContent}>
    {!section.brands && linkList(section.groups[0])}
    {section.brands && <ul className={styles.brandTiles} aria-label="Preventive health">
      {!linksPreview && <li><ServiceTile link={section.groups[0].links[0]} onNavigate={onNavigate} mobile={mobile} photoPreview={photoPreview} /></li>}
      {brands?.map(brand => {
        const previewImage = photoPreview ? PHOTO_IMAGES[brand.label] : undefined;
        return <li key={brand.href}>
        <Link href={brand.href} className={`${styles.serviceTile} ${styles.brandTile} ${photoPreview ? photo.tile : ""}`} onClick={onNavigate} aria-label={`${brand.label} clinic`}>
          <span className={previewImage ? `${photo.image} ${photo[previewImage.crop]}` : styles.brandBackground} aria-hidden="true"><Image src={previewImage?.src ?? brand.background} alt="" fill sizes={photoPreview ? "222px" : "(min-width: 1100px) 180px, 90vw"} /></span>
          {photoPreview && <span className={`${photo.wash} ${linksPreview ? links.wash : ""}`} aria-hidden="true" />}
          <span className={`${styles.brandLogo} ${brand.logoShape === "portrait" ? styles.portraitLogo : ""} ${photoPreview ? (brand.logoShape === "portrait" ? photo.oneLogo : photo.aarogyamLogo) : ""}`} aria-hidden="true">
            <Image src={brand.logo} alt="" aria-hidden="true" fill sizes="160px" />
          </span>
          {brand.tag && (brand.label === "Narayana One Health"
            ? <span className={`${styles.stackedTags} ${photoPreview ? photo.stackedTags : ""} ${linksPreview ? links.stackedTags : ""}`}><span className={`${styles.brandTag} ${photoPreview ? photo.tag : ""} ${linksPreview ? links.tag : ""}`}>Membership</span><span className={`${styles.brandTag} ${photoPreview ? photo.tag : ""} ${linksPreview ? links.tag : ""}`}>Clinic</span></span>
            : <span className={`${styles.brandTag} ${photoPreview ? photo.tag : ""} ${linksPreview ? links.tag : ""}`}>{brand.tag}</span>)}
        </Link>
      </li>;
      })}
    </ul>}
    {linksPreview && section.brands && linkList(section.groups[0])}
    {section.groups.slice(1).map((group, index) => <section key={group.title} className={styles.insuranceGroup} aria-labelledby={`${id}-${index}`}>
      <h4 id={`${id}-${index}`} className={styles.subheading}>{group.title}</h4>
      {linkList(group)}
    </section>)}
    {section.footer && <div className={styles.groupFooter}>
      <MenuAction label={section.footer.label} href={section.footer.href} context="View all centres of excellence" onClick={onNavigate} />
    </div>}
  </div>;
}

export default function ServicesMegaMenu({ onNavigate, mobile = false }: { onNavigate: () => void; mobile?: boolean }) {
  const [expanded, setExpanded] = useState<string | null>("preventive");
  const id = useId();
  const photoPreview = !mobile;
  const linksPreview = !mobile;

  if (mobile) return <div className={styles.mobile} data-service-menu>
    {[...SERVICE_MENU_SECTIONS].sort((a, b) => ["preventive", "centres", "insurance", "services"].indexOf(a.id) - ["preventive", "centres", "insurance", "services"].indexOf(b.id)).map(section => <section key={section.id} className={styles.mobileGroup}>
      <h3 className={mobilePatterns.heading}>
        <button type="button" className={mobilePatterns.toggle} aria-expanded={expanded === section.id} aria-controls={`${id}-${section.id}-content`}
          onClick={() => setExpanded(expanded === section.id ? null : section.id)}>
          {mobileMenuLabel(section.label)}<ChevronDown aria-hidden="true" />
        </button>
      </h3>
      <div id={`${id}-${section.id}-content`} className={mobilePatterns.surface} hidden={expanded !== section.id}>
        <ServiceContent section={section} onNavigate={onNavigate} mobile />
      </div>
    </section>)}
  </div>;

  const renderSection = (section: Section) => <section key={section.id} className={styles.serviceGroup} aria-labelledby={`${id}-${section.id}-heading`}>
    <h3 id={`${id}-${section.id}-heading`} className={`${grouped.groupTitle} ${photoPreview ? photo.eyebrow : ""}`}>{section.label}</h3>
    <ServiceContent section={section} onNavigate={onNavigate} photoPreview={photoPreview} linksPreview={linksPreview} />
  </section>;

  return <div className={`${grouped.menu} ${styles.servicesMenu} ${photoPreview ? photo.menu : ""} ${linksPreview ? links.menu : ""}`} data-service-menu data-services-layout={linksPreview ? "links" : "photographic"}>
    <div className={`${grouped.content} ${styles.servicesContent} ${photoPreview ? photo.content : ""} ${linksPreview ? links.content : ""}`}>
      <div className={styles.column}>{SERVICE_MENU_SECTIONS.filter(section => section.id === "centres").map(renderSection)}</div>
      <section className={styles.preventiveGroup} aria-labelledby={`${id}-preventive-heading`}>
        <h3 id={`${id}-preventive-heading`} className={`${grouped.groupTitle} ${photoPreview ? photo.eyebrow : ""}`}>Preventive Health</h3>
        <div className={`${styles.preventiveColumns} ${linksPreview ? links.preventiveStack : ""}`}>
          {SERVICE_MENU_SECTIONS.filter(section => section.id === "preventive" || section.id === "insurance").map(section => <ServiceContent key={section.id} section={section} onNavigate={onNavigate} photoPreview={photoPreview} linksPreview={linksPreview} />)}
        </div>
      </section>
      <div className={styles.column}>{SERVICE_MENU_SECTIONS.filter(section => section.id === "services").map(renderSection)}</div>
    </div>
  </div>;
}
