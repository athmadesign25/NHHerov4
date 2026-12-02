"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { SERVICE_MENU_SECTIONS } from "./service-menu-data";
import MenuAction from "./MenuAction";
import mobilePatterns from "./MobileMenuPatterns.module.css";
import { mobileMenuLabel } from "./mobile-menu-label";
import styles from "./ServicesMegaMenu.module.css";
import grouped from "./EditorialMegaMenu.module.css";

type Section = (typeof SERVICE_MENU_SECTIONS)[number];
type ServiceLink = Section["groups"][number]["links"][number];

function ServiceTile({ link, onNavigate, mobile }: {
  link: ServiceLink; onNavigate: () => void; mobile: boolean;
}) {
  return <Link href={link.href} className={`${styles.serviceTile} ${link.imageTreatment === "portrait" ? styles.insuranceTile : ""} ${link.imageTreatment === "ambulance" ? styles.ambulanceTile : ""} ${link.imageTreatment === "diagnostics" ? styles.diagnosticsTile : ""} ${link.imageTreatment === "clinical" ? styles.clinicalTile : ""}`} onClick={onNavigate} aria-label={link.label}>
    {link.image && <span className={styles.tileImage} aria-hidden="true">
      <Image src={link.image} alt="" fill sizes="(min-width: 1100px) 180px, 40vw" />
    </span>}
    <span className={`${grouped.itemCopy} ${styles.tileCopy}`}>
      <span className={styles.tileLabel}>{(link.lines ?? [link.label]).map((line, index) => <span key={line}>
        {mobile ? (index === 0 ? mobileMenuLabel(line) : line.toLowerCase()) : line}
      </span>)}</span>
    </span>
    {link.tag && <span className={styles.brandTag}>{link.tag}</span>}
  </Link>;
}

function ServiceContent({ section, onNavigate, mobile = false }: {
  section: Section; onNavigate: () => void; mobile?: boolean;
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
  const tiled = section.id !== "centres";
  const linkList = (group: Section["groups"][number]) => <ul className={tiled ? styles.tileList : styles.textLinks} aria-label={group.title}>
    {group.links.map(link => {
      const Icon = link.icon;
      return <li key={link.href}>
        {tiled ? <ServiceTile link={link} onNavigate={onNavigate} mobile={mobile} /> : <Link href={link.href} className={styles.textLink} onClick={onNavigate}>
          {Icon && <span className={grouped.iconBox} aria-hidden="true"><Icon strokeWidth={1.5} className={`${grouped.itemIcon} ${styles.menuIcon}`} /></span>}
          <span data-nav-text>{link.label}</span>
        </Link>}
      </li>;
    })}
  </ul>;

  return <div className={styles.sectionContent}>
    {!section.brands && linkList(section.groups[0])}
    {section.brands && <ul className={styles.brandTiles} aria-label="Preventive health">
      <li><ServiceTile link={section.groups[0].links[0]} onNavigate={onNavigate} mobile={mobile} /></li>
      {section.brands.map(brand => <li key={brand.href}>
        <Link href={brand.href} className={`${styles.serviceTile} ${styles.brandTile}`} onClick={onNavigate} aria-label={`${brand.label} clinic`}>
          <span className={styles.brandBackground} aria-hidden="true"><Image src={brand.background} alt="" fill sizes="(min-width: 1100px) 180px, 90vw" /></span>
          <span className={`${styles.brandLogo} ${brand.logoShape === "portrait" ? styles.portraitLogo : ""}`} aria-hidden="true">
            <Image src={brand.logo} alt="" aria-hidden="true" fill sizes="160px" />
          </span>
          {brand.tag && (brand.label === "Narayana One Health"
            ? <span className={styles.stackedTags}><span className={styles.brandTag}>Membership</span><span className={styles.brandTag}>Clinic</span></span>
            : <span className={styles.brandTag}>{brand.tag}</span>)}
        </Link>
      </li>)}
    </ul>}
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
    <h3 id={`${id}-${section.id}-heading`} className={`section-eyebrow ${grouped.groupTitle}`}>{section.label}</h3>
    <ServiceContent section={section} onNavigate={onNavigate} />
  </section>;

  return <div className={`${grouped.menu} ${styles.servicesMenu}`} data-service-menu>
    <div className={`${grouped.content} ${styles.servicesContent}`}>
      <div className={styles.column}>{SERVICE_MENU_SECTIONS.filter(section => section.id === "centres").map(renderSection)}</div>
      <section className={styles.preventiveGroup} aria-labelledby={`${id}-preventive-heading`}>
        <h3 id={`${id}-preventive-heading`} className={`section-eyebrow ${grouped.groupTitle}`}>Preventive Health</h3>
        <div className={styles.preventiveColumns}>
          {SERVICE_MENU_SECTIONS.filter(section => section.id === "preventive" || section.id === "insurance").map(section => <ServiceContent key={section.id} section={section} onNavigate={onNavigate} />)}
        </div>
      </section>
      <div className={styles.column}>{SERVICE_MENU_SECTIONS.filter(section => section.id === "services").map(renderSection)}</div>
    </div>
  </div>;
}
