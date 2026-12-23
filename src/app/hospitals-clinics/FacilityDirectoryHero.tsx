"use client";

import { useEffect, useState } from "react";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import type { HeroParameter } from "@/components/ui/HeroParameters";

const photos = [
  {
    src: "/images/hospitals/profiles/banashankari-hero-cinematic.webp",
    mobileSrc: "/images/hospitals/directory/banashankari-hero-cinematic-mobile.webp",
    alt: "Narayana Hospital Banashankari building illuminated at twilight",
  },
  {
    src: "/images/hospitals/hero/mazumdar-shaw.webp",
    mobileSrc: "/images/hospitals/directory/mazumdar-shaw-mobile.webp",
    alt: "Mazumdar Shaw Medical Centre building framed by campus trees",
  },
  {
    src: "/images/hospitals/hero/institute-of-cardiac-sciences.webp",
    mobileSrc: "/images/hospitals/directory/institute-of-cardiac-sciences-mobile.webp",
    alt: "Narayana Institute of Cardiac Sciences main hospital entrance",
  },
];
const slides = photos.map(photo => photo.src);
const slideIntervalMs = 6500;

const HERO_COPY = {
  all: {
    title: "Hospitals & Clinics",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Hospitals & Clinics" }],
    subtext:
      "Find a hospital or neighbourhood clinic, explore its specialities and book a doctor at the location that works for you.",
  },
  hospital: {
    title: "Hospitals",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Hospitals & Clinics", href: "/hospitals-clinics" },
      { label: "Hospitals" },
    ],
    subtext:
      "Explore Narayana Health’s multispeciality and super-speciality hospitals, view departments and book a specialist consultation.",
  },
  clinic: {
    title: "Clinics",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Hospitals & Clinics", href: "/hospitals-clinics" },
      { label: "Clinics" },
    ],
    subtext:
      "Find a Narayana Health neighbourhood clinic for specialist consultations, diagnostics, preventive checkups and everyday care.",
  },
} as const;

export default function FacilityDirectoryHero({
  parameters,
  scope = "all",
}: {
  parameters: readonly HeroParameter[];
  scope?: "all" | "hospital" | "clinic";
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const hero = document.getElementById("facilities");
    if (!hero) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    let current = 0;
    let remaining: number[] = [];

    function advance() {
      if (!remaining.length) {
        remaining = photos.map((_, index) => index).filter(index => index !== current);
      }
      const pick = Math.floor(Math.random() * remaining.length);
      current = remaining.splice(pick, 1)[0];
      setActiveIndex(current);
    }

    function schedule() {
      window.clearInterval(timer);
      if (visible && !document.hidden && !reducedMotion.matches) {
        timer = window.setInterval(advance, slideIntervalMs);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(hero);
    document.addEventListener("visibilitychange", schedule);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      reducedMotion.removeEventListener("change", schedule);
      window.clearInterval(timer);
    };
  }, []);

  const copy = HERO_COPY[scope];

  return (
    <ListingHeroSection
      id="facilities"
      fullFoldBelowId="facility-directory"
      rightFocal
      warmPhoto
      title={copy.title}
      breadcrumbs={[...copy.breadcrumbs]}
      subtext={copy.subtext}
      backgroundImage={slides[0]}
      mobileBackgroundImage={photos[activeIndex].mobileSrc}
      slides={slides}
      activeIndex={activeIndex}
      imageAlt={photos[activeIndex].alt}
      parameters={parameters}
    />
  );
}
