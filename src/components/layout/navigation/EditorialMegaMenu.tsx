"use client";

import { useId, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import {
  EDITORIAL_FEATURES, EDITORIAL_MENU_GROUPS,
  type EditorialGroup as EditorialGroupData, type EditorialMenuKind,
} from "./editorial-menu-data";
import styles from "./EditorialMegaMenu.module.css";
import MenuImageCard from "./MenuImageCard";
import mobilePatterns from "./MobileMenuPatterns.module.css";
import { mobileMenuLabel } from "./mobile-menu-label";

function MenuGroup({ group, id, mobile, initiallyOpen, showIcons, onNavigate }: {
  group: EditorialGroupData;
  id: string;
  mobile: boolean;
  initiallyOpen: boolean;
  showIcons: boolean;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(initiallyOpen);
  const headingId = `${id}-heading`;
  const linksId = `${id}-links`;
  const tiles = group.id === "ecosystem" && !mobile;

  const links = <ul id={mobile ? undefined : linksId} className={`${styles.links} ${tiles ? styles.ecosystemLinks : ""}`}>
    {group.links.map(({ icon: Icon, ...item }) => {
      const className = `${styles.link} ${mobile ? mobilePatterns.link : ""} ${tiles ? styles.ecosystemTile : ""} ${tiles && item.label === "Athma" ? styles.athmaTile : ""}`;
      const copy = tiles ? (
        item.visual?.kind === "logo" ? <span className={styles.ecosystemVisual}>
          <Image src={item.visual.src} alt="" aria-hidden="true" fill sizes="160px" className={styles.ecosystemLogo} />
        </span> : <span className={styles.ecosystemAcademicMark}><span>Academics &amp;<br />Research</span></span>
      ) : (
        <span className={styles.itemCopy}>
          {showIcons && item.label !== "Academics & Research" && <span className={styles.iconBox} aria-hidden="true"><Icon strokeWidth={1.5} className={styles.itemIcon} /></span>}
          <span className={styles.label} data-nav-text={item.comingSoon ? undefined : true} data-nav-label={item.label}>{mobile ? mobileMenuLabel(item.label) : item.label}</span>
        </span>
      );
      return <li key={item.href}>
        {item.comingSoon
          ? <span role="link" aria-disabled="true" className={`${className} ${styles.unavailable}`}>
            {copy}<span className={styles.comingSoonTag}>Coming soon</span>
          </span>
          : <Link href={item.href} onClick={onNavigate} aria-label={item.label} className={className}>{copy}</Link>}
      </li>;
    })}
  </ul>;

  return (
    <section className={styles.group} aria-labelledby={headingId}>
      <h3 id={headingId} className={mobile ? mobilePatterns.heading : styles.groupTitle}>
        {mobile ? (
          <button type="button" className={mobilePatterns.toggle} aria-expanded={expanded} aria-controls={linksId} onClick={() => setExpanded(!expanded)}>
            {mobileMenuLabel(group.label)}<ChevronDown aria-hidden="true" />
          </button>
        ) : group.label}
      </h3>
      {mobile ? <div id={linksId} className={mobilePatterns.surface} hidden={!expanded}>{links}</div> : links}
    </section>
  );
}

export default function EditorialMegaMenu({ kind, onNavigate, mobile = false }: {
  kind: EditorialMenuKind;
  onNavigate: () => void;
  mobile?: boolean;
}) {
  const id = useId();
  const feature = EDITORIAL_FEATURES[kind];
  const groups = EDITORIAL_MENU_GROUPS[kind].map((group, index) => (
    <MenuGroup key={group.id} group={group} id={`${id}-${group.id}`} mobile={mobile} initiallyOpen={mobile || index === 0} showIcons={!mobile || kind !== "about-us"} onNavigate={onNavigate} />
  ));
  const featuredCard = kind === "health-library" ? (
    <MenuImageCard title="Health Library" image={feature.image} imageSizes="(min-width: 1100px) 1000px, 100vw" imageLoading="eager" alt={feature.alt} portrait className={`${styles.feature} ${styles.learningFeature}`} />
  ) : (
    <MenuImageCard title={feature.title} description={feature.description} image={feature.image} alt={feature.alt} portrait className={`${styles.feature} ${styles.storyFeature}`} visualClassName={styles.storyVisual}>
      <div className={styles.founderPill}>
        <strong>Dr. Devi Prasad Shetty</strong>
        <span>Founder and Chairman</span>
      </div>
    </MenuImageCard>
  );

  return (
    <div className={`${styles.menu} ${kind === "health-library" ? styles.library : styles.about} ${mobile ? styles.mobile : ""}`} data-editorial-menu={kind}>
      <div className={`${styles.content} ${styles.editorialContent}`}>
        {!mobile && featuredCard}
        {mobile ? groups : (
          <div className={`${styles.editorialColumns} ${kind === "about-us" ? styles.aboutColumns : ""}`} data-editorial-columns>
            {groups}
          </div>
        )}
      </div>

    </div>
  );
}
