"use client";

import ListingHeroSection, { type ListingHeroStat } from "@/components/ui/ListingHeroSection";
import type { MotionStyle } from "framer-motion";
import styles from "./DiscoveryReviewHero.module.css";

// NH group figures as of 30 Sep 2026, published 5 Nov 2026. Not bookable
// directory counts. Rounded-down figures use +; the exact facility count does not.
// https://www.narayanahealth.org/news-media/dr-devi-shetty-conferred-frances-national-order-of-merit
// Specialties: https://jobs.narayanahealth.org/?locale=en_GB
const bookingMetrics: ListingHeroStat[] = [
  { value: 30, suffix: "+", label: "Medical specialities,\nfor every stage of life." },
  { value: 56, label: "Healthcare facilities,\nacross the NH group worldwide." },
  { value: "6,100", suffix: "+", label: "Operational beds,\nacross our global network." },
  { value: 25, suffix: "+", label: "Years of care,\nsince our founding in 2000." },
];

export default function DiscoveryReviewHero({ heading, heroMotionStyle }: { heading: string; heroMotionStyle?: MotionStyle }) {
  return <ListingHeroSection
    className={styles.hero}
    heroMotionStyle={heroMotionStyle}
    id="d3-results"
    breadcrumbs={[{ label: "Home", href: "/" }, { label: "Book an appointment" }]}
    title={heading}
    subtext="Find the right specialist and book a hospital or video consultation at a time that works for you."
    stats={bookingMetrics}
    backgroundImage="/images/heroes/treatments_hero_v3.jpg"
    imageAlt="Specialists at Narayana Health"
  />;
}
