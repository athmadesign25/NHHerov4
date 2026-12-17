"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { BriefcaseMedical } from "lucide-react";
import AppliedFilterChip from "@/app/search/doctors/AppliedFilterChip";
import SpecialityPicker from "@/app/hospitals-clinics/SpecialityPicker";
import { organs } from "@/app/hospitals-clinics/organPatterns";
import directoryStyles from "@/app/hospitals-clinics/Directory.module.css";
import LibraryDiscoveryDock, { type SubFilterChipOption } from "@/components/ui/LibraryDiscoveryDock";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/components/ui/OrganSystemChipsCarousel";
import SectionLink from "@/components/ui/SectionLink";
import { LIBRARY_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import FacilityHeading from "./FacilityHeading";
import type { FacilityUnitDoctor } from "./facilityUnitDoctors";
import controls from "@/components/ui/ListingControls.module.css";
import profileStyles from "./FacilityProfile.module.css";
import styles from "./FacilityDoctorsDirectory.module.css";

const INITIAL_VISIBLE = 9;
const LOAD_MORE_STEP = 9;

const PEDIATRIC_PATTERN = /\b(?:paediatr|pediatr|neonat|child|children|kids|infant|adolescent)\w*/i;

const CARE_GROUP_CHIPS: readonly SubFilterChipOption[] = [
  { id: "adult", label: "Adult" },
  { id: "pediatric", label: "Pediatric" },
];

function isPediatricDoctor(doc: FacilityUnitDoctor): boolean {
  const blob = [doc.primarySpeciality, doc.designation, ...doc.specialities]
    .filter(Boolean)
    .join(" ");
  return PEDIATRIC_PATTERN.test(blob);
}

interface FacilityDoctorsDirectoryProps {
  unitName: string;
  unitType: "hospital" | "clinic";
  doctors: readonly FacilityUnitDoctor[];
  bookingHref: string;
}

export default function FacilityDoctorsDirectory({
  unitName,
  unitType,
  doctors,
  bookingHref,
}: FacilityDoctorsDirectoryProps) {
  const reducedMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState("");
  const [careGroup, setCareGroup] = useState<string>("all");
  const [selectedSpecialities, setSelectedSpecialities] = useState<string[]>([]);
  const [selectedOrgan, setSelectedOrgan] = useState<string | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_VISIBLE);

  // Only show Adult / Pediatric quick filters if BOTH exist at this hospital/clinic.
  const hasBothCareGroups = useMemo(() => {
    let hasAdult = false;
    let hasPediatric = false;
    for (const doc of doctors) {
      if (isPediatricDoctor(doc)) hasPediatric = true;
      else hasAdult = true;
      if (hasAdult && hasPediatric) return true;
    }
    return false;
  }, [doctors]);

  // Step 1: Search + Care Group candidates (used for accurate speciality counts inside SpecialityPicker).
  const baseCandidates = useMemo(() => {
    const terms = searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return doctors.filter((doc) => {
      if (careGroup === "pediatric" && !isPediatricDoctor(doc)) return false;
      if (careGroup === "adult" && isPediatricDoctor(doc)) return false;
      if (terms.length > 0) {
        const haystack = [
          doc.name,
          doc.designation,
          doc.primarySpeciality,
          ...doc.specialities,
          doc.degrees,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!terms.every((term) => haystack.includes(term))) return false;
      }
      return true;
    });
  }, [doctors, searchQuery, careGroup]);

  // All specialities strictly available among doctors at this unit (never produces an empty-result option).
  const allUnitSpecialities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of doctors) {
      for (const spec of doc.specialities) {
        if (spec === "Specialist") continue;
        counts.set(spec, (counts.get(spec) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]) => name);
  }, [doctors]);

  // Live doctor count per speciality for the current search + care group slice.
  const specialityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of baseCandidates) {
      for (const spec of doc.specialities) {
        if (spec === "Specialist") continue;
        counts.set(spec, (counts.get(spec) ?? 0) + 1);
      }
    }
    return counts;
  }, [baseCandidates]);

  // Unit-available organ options for SpecialityPicker's optional organ dropdown.
  const organOptions = useMemo(
    () =>
      DEFAULT_ORGAN_FILTER_OPTIONS.filter((o) =>
        allUnitSpecialities.some((s) => organs[o.value]?.test(s))
      ),
    [allUnitSpecialities]
  );

  // Step 2: Apply Organ + Multi-Select Specialities on top of Search + Care Group.
  const specialityMatches = useMemo(() => {
    return baseCandidates.filter((doc) => {
      if (selectedOrgan && !doc.specialities.some((spec) => organs[selectedOrgan]?.test(spec))) {
        return false;
      }
      if (
        selectedSpecialities.length > 0 &&
        !doc.specialities.some((spec) => selectedSpecialities.includes(spec))
      ) {
        return false;
      }
      return true;
    });
  }, [baseCandidates, selectedOrgan, selectedSpecialities]);

  const availableLetters = useMemo(
    () => new Set(specialityMatches.map((doc) => doc.letter)),
    [specialityMatches]
  );

  // Step 3: Apply A–Z filter.
  const filteredDoctors = useMemo(() => {
    if (!selectedLetter) return specialityMatches;
    return specialityMatches.filter((doc) => doc.letter === selectedLetter);
  }, [specialityMatches, selectedLetter]);

  const handleReset = () => {
    setSearchQuery("");
    setCareGroup("all");
    setSelectedSpecialities([]);
    setSelectedOrgan(null);
    setSelectedLetter(null);
    setVisibleLimit(INITIAL_VISIBLE);
  };

  const appliedFilters = useMemo(() => {
    const list: { key: string; label: string; remove: () => void }[] = selectedSpecialities.map(
      (value) => ({
        key: `spec-${value}`,
        label: value,
        remove: () => {
          setSelectedSpecialities((current) => current.filter((name) => name !== value));
          setSelectedLetter(null);
        },
      })
    );
    if (selectedOrgan) {
      list.push({
        key: "organ",
        label: organOptions.find((o) => o.value === selectedOrgan)?.label ?? selectedOrgan,
        remove: () => {
          setSelectedOrgan(null);
          setSelectedLetter(null);
        },
      });
    }
    if (selectedLetter) {
      list.push({
        key: "letter",
        label: `Starts with ${selectedLetter}`,
        remove: () => setSelectedLetter(null),
      });
    }
    if (searchQuery.trim()) {
      list.push({
        key: "query",
        label: searchQuery.trim(),
        remove: () => setSearchQuery(""),
      });
    }
    return list;
  }, [selectedSpecialities, selectedOrgan, organOptions, selectedLetter, searchQuery]);

  const dynamicHeadingText = useMemo(() => {
    const carePrefix =
      careGroup === "pediatric" ? "Pediatric " : careGroup === "adult" ? "Adult " : "";
    const base =
      selectedSpecialities.length === 1
        ? `${carePrefix}${selectedSpecialities[0]} Doctors`
        : selectedSpecialities.length > 1
        ? `${carePrefix}Doctors (${selectedSpecialities.length} Specialities)`
        : `${carePrefix}Doctors`;
    if (searchQuery.trim() && selectedLetter) {
      return `${base} Matching “${searchQuery.trim()}” (Starting with ‘${selectedLetter}’)`;
    }
    if (searchQuery.trim()) return `${base} Matching “${searchQuery.trim()}”`;
    if (selectedLetter) return `${base} Starting with ‘${selectedLetter}’`;
    return base;
  }, [careGroup, selectedSpecialities, searchQuery, selectedLetter]);

  if (!doctors.length) return null;

  const visibleDoctors = filteredDoctors.slice(0, visibleLimit);
  const remainingCount = filteredDoctors.length - visibleDoctors.length;
  const pickerOptions = allUnitSpecialities.filter(
    (name) => specialityCounts.has(name) || selectedSpecialities.includes(name)
  );

  return (
    <section
      id="doctors"
      className={`${profileStyles.section} ${styles.section}`}
      style={LIBRARY_WHITE_PAGE_VARS}
      aria-label={`Doctors at ${unitName}`}
    >
      <div className={profileStyles.container}>
        <FacilityHeading centered>{`Doctors at ${unitName}`}</FacilityHeading>
      </div>

      <LibraryDiscoveryDock
        id="facility-doctors-directory"
        currentTitle={unitName}
        parentLabel="Hospitals & Clinics"
        parentHref="/hospitals-clinics"
        showBreadcrumbSwitcher={false}
        breadcrumbStartId="facility-breadcrumb-start"
        stickyElevated
        searchPlaceholder="Search doctors by name, speciality or qualification"
        searchAriaLabel={`Search doctors at ${unitName}`}
        searchQuery={searchQuery}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setSelectedLetter(null);
          setVisibleLimit(INITIAL_VISIBLE);
        }}
        gradId="facility-doctors-search"
        showOrgans={false}
        searchFilter={
          pickerOptions.length > 1 ? (
            <SpecialityPicker
              options={pickerOptions}
              counts={specialityCounts}
              selected={selectedSpecialities}
              organs={organOptions.length > 1 ? organOptions : []}
              organ={selectedOrgan}
              organPatterns={organs}
              countHeading="Doctors"
              onApply={(values, nextOrgan) => {
                setSelectedSpecialities(values);
                setSelectedOrgan(nextOrgan);
                setSelectedLetter(null);
                setVisibleLimit(INITIAL_VISIBLE);
              }}
              countResults={(values, nextOrgan) =>
                baseCandidates.filter(
                  (doc) =>
                    (!nextOrgan || doc.specialities.some((spec) => organs[nextOrgan]?.test(spec))) &&
                    (!values.length || doc.specialities.some((spec) => values.includes(spec)))
                ).length
              }
            />
          ) : undefined
        }
        subFilterChips={hasBothCareGroups ? CARE_GROUP_CHIPS : []}
        subFiltersBelowOrgans
        subFilterLabel="Filter by patient age group"
        selectedSubFilter={careGroup}
        onSelectSubFilter={(id) => {
          setCareGroup(id);
          setSelectedLetter(null);
          setVisibleLimit(INITIAL_VISIBLE);
        }}
        appliedFilters={
          appliedFilters.length > 0 ? (
            <div className={directoryStyles.appliedFilters} role="group" aria-label="Active doctor filters">
              {appliedFilters.map((filter) => (
                <AppliedFilterChip
                  key={filter.key}
                  label={filter.label}
                  tone="neutral"
                  reducedMotion={!!reducedMotion}
                  onRemove={(button) => {
                    const next =
                      button.nextElementSibling ??
                      button.previousElementSibling ??
                      button.closest("[data-discovery-toolbar]")?.querySelector('input[type="search"]');
                    if (next instanceof HTMLElement) next.focus({ preventScroll: true });
                    filter.remove();
                  }}
                />
              ))}
            </div>
          ) : undefined
        }
        hasAdditionalFilters={
          careGroup !== "all" || selectedSpecialities.length > 0 || Boolean(selectedOrgan)
        }
        availableLetters={doctors.length > 1 ? availableLetters : undefined}
        selectedLetter={selectedLetter}
        onSelectLetter={(letter) => {
          setSelectedLetter(letter);
          setVisibleLimit(INITIAL_VISIBLE);
        }}
        headingText={dynamicHeadingText}
        centeredHeading
        resultCount={filteredDoctors.length}
        onResetAll={handleReset}
      >
        <div className={profileStyles.container}>
          {visibleDoctors.length > 0 ? (
            <>
              <div className={styles.doctorsGrid}>
                {visibleDoctors.map((doc) => (
                  <article key={doc.id} className={styles.doctorCard}>
                    <Link
                      href={doc.profileHref}
                      className={styles.cardLinkOverlay}
                      aria-label={`View profile of ${doc.name}`}
                    />
                    <Image
                      src={doc.image}
                      alt={doc.name}
                      fill
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                      className={styles.doctorImage}
                    />
                    <div className={styles.doctorScrim} aria-hidden="true" />
                    <div className={styles.doctorOverlayContent}>
                      <div className={styles.doctorBottomFlex}>
                        <div className={styles.doctorTextCol}>
                          <h3 className={styles.doctorName}>{doc.name}</h3>
                          <p className={styles.doctorSpec}>{doc.primarySpeciality}</p>
                          {doc.experience && (
                            <p className={styles.doctorExp}>
                              <BriefcaseMedical size={13} aria-hidden="true" />
                              <span>{doc.experience} of experience</span>
                            </p>
                          )}
                          <p className={styles.doctorHosp}>{doc.hospital}</p>
                        </div>
                        <Link
                          href={doc.bookHref}
                          className={styles.bookBtn}
                          aria-label={`Book appointment with ${doc.name}`}
                        >
                          Book
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {remainingCount > 0 ? (
                <div className={styles.loadMoreWrap}>
                  <button
                    type="button"
                    className={controls.more}
                    onClick={() => setVisibleLimit((prev) => prev + LOAD_MORE_STEP)}
                  >
                    Show more doctors
                  </button>
                </div>
              ) : (
                <div className={styles.sectionFooter}>
                  <SectionLink href={bookingHref}>
                    View all doctors
                  </SectionLink>
                </div>
              )}
            </>
          ) : (
            <div className={styles.emptyState} role="status">
              <p className={styles.emptyTitle}>No matching doctors found at this {unitType}.</p>
              <p className={styles.emptyDesc}>
                Try another name, speciality, or clear your active filters to view all doctors at {unitName}.
              </p>
              <button type="button" className={controls.secondary} onClick={handleReset}>
                Reset filters
              </button>
            </div>
          )}
        </div>
      </LibraryDiscoveryDock>
    </section>
  );
}
