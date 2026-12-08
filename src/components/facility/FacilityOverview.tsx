"use client";

import SectionLink from "@/components/ui/SectionLink";
import { useState } from "react";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { DetailParagraph } from "@/components/ui/DetailReadingBlocks";
import FacilityGallery from "./FacilityGallery";
import FacilityHeading from "./FacilityHeading";
import type { FacilityProfile } from "./profileTypes";
import styles from "./FacilityProfile.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

interface Props {
  kind: string;
  name: string;
  overview: string[];
  gallery: string[];
  contact: Pick<FacilityProfile, "address" | "phone" | "directions" | "email" | "tour">;
  booking: string;
}

export default function FacilityOverview({ name, kind, overview, gallery, contact, booking }: Props) {
  const [expanded, setExpanded] = useState(false);
  return <section id="overview" className={styles.section}>
    <FacilityHeading centered>{`About the ${kind}`}</FacilityHeading>
    <div className={styles.split}>
      <FacilityGallery name={name} gallery={gallery} tour={contact.tour} />
      <div className={styles.overviewCopy}>
        <DetailParagraph>{overview[0]}</DetailParagraph>
        {overview.length > 1 && <>
          <div id="overview-more" hidden={!expanded}>{overview.slice(1).map(text => <DetailParagraph key={text}>{text}</DetailParagraph>)}</div>
          <SectionLink aria-expanded={expanded} aria-controls="overview-more" onClick={() => setExpanded(!expanded)}>{expanded ? "Read less" : "Read more"}</SectionLink>
        </>}
        <address className={styles.contacts}>
          <div><MapPin /><div>{contact.address}<br /><a className={styles.textLink} href={contact.directions} target="_blank" rel="noreferrer"><span>Get directions</span></a></div></div>
          {contact.email && <div><Mail /><a href={`mailto:${contact.email}`}><span>{contact.email}</span></a></div>}
        </address>
        <div className={styles.actions}>
          <Link className={styles.primaryButton} href={booking}>Find a doctor</Link>
          <a className={styles.secondaryButton} href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}><CallIcon size={16} />{contact.phone}</a>
        </div>
      </div>
    </div>
  </section>;
}
