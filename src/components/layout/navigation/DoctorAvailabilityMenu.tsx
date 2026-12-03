"use client";

import { useEffect, useRef, useState } from "react";
import { doctorNavUrl } from "@/features/search/navigationEntries";
import Link from "next/link";
import { HOSPITAL_LOCALITIES } from "./hospital-data";
import styles from "./DoctorAvailabilityMenu.module.css";
import MenuAction from "./MenuAction";
import MenuImageCard from "./MenuImageCard";
import patterns from "./MegaMenuPatterns.module.css";

type Availability = "sunday" | "today";

const COLUMN_COUNT = 4;
type City = (typeof HOSPITAL_LOCALITIES)[number];

// Pack whole city trees into the space available in this panel. Larger groups
// go first; each resulting column then returns to the directory's reading order.
function packCities(capacity: number, heights: Map<string, number>) {
  const columns: City[][] = Array.from({ length: COLUMN_COUNT }, () => []);
  const used = Array<number>(COLUMN_COUNT).fill(0);
  const cities = [...HOSPITAL_LOCALITIES].sort((a, b) => (heights.get(b.slug) ?? 0) - (heights.get(a.slug) ?? 0));
  for (const city of cities) {
    const height = heights.get(city.slug) ?? 0;
    const fitting = used.findIndex(value => value + height <= capacity);
    const index = fitting >= 0 ? fitting : used.indexOf(Math.min(...used));
    columns[index].push(city);
    used[index] += height;
  }
  const order = new Map(HOSPITAL_LOCALITIES.map((city, index) => [city.slug, index]));
  return columns.map(column => column.sort((a, b) => order.get(a.slug)! - order.get(b.slug)!));
}


export default function DoctorAvailabilityMenu({ availability, onNavigate }: { availability: Availability; onNavigate: () => void }) {
  const directory = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(() => Array.from({ length: COLUMN_COUNT }, (_, index) =>
    HOSPITAL_LOCALITIES.slice(index * Math.ceil(HOSPITAL_LOCALITIES.length / COLUMN_COUNT), (index + 1) * Math.ceil(HOSPITAL_LOCALITIES.length / COLUMN_COUNT))));

  useEffect(() => {
    const element = directory.current;
    if (!element) return;
    const measure = () => {
      // A resize can arrive while the outgoing menu is being unmounted.
      if (!element.isConnected || element.clientHeight <= 0) return;
      const heights = new Map<string, number>();
      element.querySelectorAll<HTMLElement>("[data-availability-city]").forEach(group => {
        heights.set(group.dataset.availabilityCity!, group.getBoundingClientRect().height + (parseFloat(getComputedStyle(group).marginBottom) || 0));
      });
      const next = packCities(element.clientHeight, heights);
      setColumns(current => current.every((column, index) => column.map(city => city.slug).join() === next[index].map(city => city.slug).join()) ? current : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const sunday = availability === "sunday";
  const title = sunday ? "Doctors Available on Sunday" : "Doctors Available Today";
  const query = sunday ? "Doctors available on Sunday" : "Doctors available today";
  const href = (city?: string) => {
    const target = new URL(doctorNavUrl(availability), "https://nh.local");
    if (city) target.searchParams.set("location", city);
    return `${target.pathname}?${target.searchParams}`;
  };

  return (
    <div className={`${patterns.panel} ${styles.menu}`} data-doctor-availability-menu>
      <MenuImageCard title={title} image={sunday ? "/navigation/portraits/sunday-doctor-v2.webp" : "/navigation/portraits/today-doctor-v2.webp"} alt={sunday ? "Doctor in a white coat in an empty hospital consultation room" : "Indian woman doctor centered in an empty hospital corridor"} portrait className={`${styles.banner} ${sunday ? styles.sunday : styles.today}`} />
      <div ref={directory} className={styles.directory} aria-label={`${title} by city and locality`}>
        {columns.map((column, index) => <div key={index} className={styles.cityColumn}>{column.map(city => <section className={styles.cityGroup} key={city.slug} data-availability-city={city.slug} aria-labelledby={`${availability}-city-${city.slug}`}>
            <h3 id={`${availability}-city-${city.slug}`}><Link href={href(city.city)} title={city.city} className={styles.cityButton} onClick={onNavigate}><span data-nav-text>{city.city}</span></Link></h3>
            <ul>{city.hospitals.map(locality => <li key={locality.label}><Link href={href(city.city)} title={locality.label} className={styles.localityButton} onClick={onNavigate}><span data-nav-text>{locality.label}</span></Link></li>)}</ul>
          </section>)}</div>)}
      </div>
      <div className={styles.footer}><MenuAction label={sunday ? "View All Doctors Available on Sunday" : "View All Doctors Available Today"} href={href()} context={`View all ${query.toLowerCase()}`} onClick={onNavigate} /></div>
    </div>
  );
}
