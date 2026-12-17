"use client";

import controls from "@/components/ui/ListingControls.module.css";
import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";
import HeroParameters from "@/components/ui/HeroParameters";
import { useState, useMemo, useEffect } from "react";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import { LIBRARY_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { HOSPITALS_DIRECTORY_DATA, HospitalDirectoryItem } from "@/data/hospitalsDirectoryData";
import styles from "./HospitalsLibrary.module.css";

// Key City / Regional Hub Filters
const CITY_FILTER_OPTIONS = [
  { label: "Bangalore", value: "bangalore", image: "/images/hospitals/cards/mazumdar-shaw-medical-centre-bangalore.webp" },
  { label: "Kolkata", value: "kolkata", image: "/images/hospitals/cards/rabindranath-tagore-international-institute-kolkata.webp" },
  { label: "Mumbai", value: "mumbai", image: "/images/hospitals/cards/srcc-childrens-hospital-mumbai.webp" },
  { label: "Delhi-NCR", value: "delhi-ncr", image: "/images/hospitals/cards/dharamshila-narayana-superspeciality-hospital-delhi.webp" },
  { label: "Jaipur", value: "jaipur", image: "/images/hospitals/cards/narayana-multispeciality-hospital-jaipur.webp" },
  { label: "Mysore", value: "mysore", image: "/images/hospitals/cards/narayana-multispeciality-hospital-mysore.webp" },
];

const HERO_ANALYTICS_PARAMETERS = [
  { value: 25, suffix: "+", label: "Hospitals & Clinics" },
  { value: "6,000+", label: "Operational Beds" },
  { value: "24×7", label: "Emergency & Trauma" },
  { value: "100%", label: "JCI & NABH Accredited" },
];

export default function HospitalsLibraryPage() {
  const [items, setItems] = useState<HospitalDirectoryItem[]>(HOSPITALS_DIRECTORY_DATA);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isApiLoading, setIsApiLoading] = useState<boolean>(false);
  const [isPageOpening, setIsPageOpening] = useState<boolean>(true);


  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageOpening(false);
    }, 750);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const initialSearch = urlParams.get("search") || urlParams.get("q") || urlParams.get("query");
      const initialCity = urlParams.get("city") || urlParams.get("location");
      if (initialSearch) setSearchQuery(initialSearch);
      if (initialCity) setSelectedCity(initialCity.toLowerCase());
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsApiLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("query", searchQuery.trim());
        if (selectedCity) params.set("city", selectedCity);
        params.set("limit", "48");

        const res = await fetch(`/api/hospitals?${params.toString()}`, {
          signal: controller.signal,
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.items)) {
            setItems(data.items);
          }
        }
      } catch (err: unknown) {
        if ((err as Error)?.name !== "AbortError") {
          console.error("[Hospitals API] error:", err);
        }
      } finally {
        setIsApiLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedCity, searchQuery]);

  const currentCityLabel = useMemo(() => {
    if (!selectedCity) return null;
    const match = CITY_FILTER_OPTIONS.find((s) => s.value === selectedCity);
    return match ? match.label : selectedCity;
  }, [selectedCity]);

  const handleToggleCity = (val: string) => {
    setSelectedCity((prev) => (prev === val ? null : val));
  };

  const handleResetFilters = () => {
    setSelectedCity(null);
    setSearchQuery("");
  };

  return (
    <div className={styles.pageContainer}>
      {/* ─── TWO-COLUMN HERO SECTION ───────────────────────────────────────── */}
      <section className={styles.hero} data-nav-theme="dark">
        <ClinicalHeroBackdrop src="/assets/hospital_exterior_1.jpg" alt="Narayana Health hospital campus" rightFocal={false} />

        <div className={styles.heroInner}>
          {/* Left Column */}
          <div className={styles.heroLeftCol}>
            <motion.div
              className={styles.breadcrumbsContainer}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
            >
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Hospitals & Clinics" },
                ]}
                theme="dark"
              />
            </motion.div>

            <motion.h1
              className={styles.heroTitle}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            >
              <TextSweepEffect
                words={["Hospitals & Clinics Network"]}
                sweepMs={2400}
                delayMs={80}
                finalColor="#FFFFFF"
              />
            </motion.h1>

            <motion.p
              className={styles.heroSubtitle}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              Locate quaternary multispeciality hospitals, superspeciality cardiac centers, pediatric institutes, and day care clinics across India with 24×7 emergency triage.
            </motion.p>

            <HeroParameters items={HERO_ANALYTICS_PARAMETERS} />
          </div>

        </div>
      </section>

      <section className={styles.hospitalDirectory} style={LIBRARY_WHITE_PAGE_VARS} aria-label="Hospital directory">
        <LibraryDiscoveryDock id="hospital-directory" currentTitle="Hospitals & Clinics Network"
          parentLabel="Hospitals & Clinics" parentHref="/hospitals-clinics" siblingPages={HEALTH_LIBRARY_SIBLING_PAGES}
          searchPlaceholder="Search hospital name, city, location or address..." searchAriaLabel="Search hospital name or city"
          searchQuery={searchQuery} onSearchChange={setSearchQuery} gradId="hospital-city-search"
          mobileFilterLabel="Cities" organOptions={CITY_FILTER_OPTIONS} selectedOrgan={selectedCity}
          onToggleOrgan={handleToggleCity} onClearOrgan={() => setSelectedCity(null)}
          onOpenMobileFilters={() => setIsFilterSheetOpen(true)} isApiLoading={isApiLoading}
          headingText={currentCityLabel ? `Hospitals in ${currentCityLabel}` : "Hospitals & clinics"}
          resultCount={items.length} onResetAll={handleResetFilters}>

          {/* ─── 3-COLUMN CARDS GRID ──────────────────────────────────────────── */}
          <AnimatePresence mode="wait">
            {isPageOpening ? (
              <motion.div
                key="entrance-skeletons"
                className={styles.cardsGrid}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.45, delay: 0.6 }}
              >
                {[...Array(6)].map((_, i) => (
                  <div key={i} className={styles.skeletonCard}>
                    <div className={styles.skeletonImageWrap}>
                      <div className={styles.skeletonShimmer} />
                    </div>
                    <div className={styles.skeletonContent}>
                      <div>
                        <div className={styles.skeletonEyebrow} />
                        <div className={styles.skeletonTitle} />
                        <div className={styles.skeletonLine} />
                        <div className={styles.skeletonLineShort} />
                        <div className={styles.skeletonBadges}>
                          <div className={styles.skeletonBadge} />
                          <div className={styles.skeletonBadge} />
                        </div>
                      </div>
                      <div className={styles.skeletonFooter}>
                        <div className={styles.skeletonPrice} />
                        <div className={styles.skeletonCta} />
                      </div>
                    </div>
                    <div className={styles.skeletonShimmer} />
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.main
                key="loaded-cards"
                className={styles.cardsGrid}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: isApiLoading ? 0.78 : 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                {items.length === 0 ? (
                  <div className={styles.emptyState} style={{ gridColumn: "1 / -1" }}>
                    <div className={styles.emptyIconWrapper}>
                      <Search size={26} />
                    </div>
                    <h3 className={styles.emptyTitle}>No matching hospitals found</h3>
                    <p className={styles.emptyDesc}>
                      We couldn&apos;t find any hospitals matching your search query. Try filtering by city or clearing your query.
                    </p>
                    <button className={controls.secondary} onClick={handleResetFilters}>
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {items.map((item, idx) => {
                      const detailUrl = `/hospitals/${item.slug}`;
                      const doctorsUrl = `/doctors?location=${encodeURIComponent(item.city)}`;

                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.24, delay: Math.min(idx * 0.02, 0.15) }}
                        >
                          <LibraryPhotoCard
                            heading="h3"
                            title={item.name}
                            category={`${item.city}, ${item.state} • ${item.type.split(" ")[0]}`}
                            image={item.cardImage || item.image}
                            description={buildCardHoverReading([
                              item.overview,
                              item.summary,
                              item.keySpecialities?.length ? `Centres of excellence: ${item.keySpecialities.slice(0, 4).join(", ")}` : null,
                              item.accreditations?.length ? `Accreditations: ${item.accreditations.join(", ")}` : null,
                            ])}
                            metadata={<><span>{item.beds}</span><span>{item.emergency}</span></>}
                            secondary={[{ href: doctorsUrl, label: "Find doctors" }]}
                            primary={{ href: detailUrl, label: "Hospital info" }}
                          />
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </motion.main>
            )}
          </AnimatePresence>

        </LibraryDiscoveryDock>
      </section>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        bg="dark"
        title="Emergency Admission or Ambulance Dispatch?"
        subtitle="Our central emergency control dispatch coordinates directly with the nearest Narayana Health hospital trauma team, stroke units, and cath labs."
        primaryBtn={{
          href: "/book-an-appointment",
          text: "Find a Specialist",
        }}
        secondaryBtn={{
          href: healthCatalogueEntry("package"),
          text: "Explore Health Packages",
        }}
        phoneText="Emergency Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
      />
      <ClinicalFloatingSideActions />

      {isFilterSheetOpen && (
        <LibraryFilterSheet
          title="Filter by city" allLabel="All cities" options={CITY_FILTER_OPTIONS}
          selected={selectedCity} onSelect={setSelectedCity}
          onDismiss={() => setIsFilterSheetOpen(false)}
        />
      )}
    </div>
  );
}
