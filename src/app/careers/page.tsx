"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  CheckCircle2,
  X,
  ArrowRight,
  Clock,
} from "lucide-react";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import CareersHorizontalShowcase from "@/components/careers/CareersHorizontalShowcase";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import RewriteHeadingText from "@/components/ui/RewriteHeadingText";
import { Button } from "@/components/ui/Button";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import {
  NH_CAREER_STATS,
  OPEN_ROLES,
  CareerRoleItem,
  CareerShowcaseCardItem,
  getCareerRoleSlug,
} from "@/data/careersData";
import styles from "./Careers.module.css";

export default function CareersPage() {
  const { pageMotionStyle } = useLibraryHeroBlendShrink();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedExperience, setSelectedExperience] = useState<"all" | "fresher" | "experienced">("all");
  const [activeApplyRole, setActiveApplyRole] = useState<CareerRoleItem | null>(null);
  const [applySubmitted, setApplySubmitted] = useState(false);

  // Sync URL query params (?dept=, ?level=, ?city=) when arriving from "Find similar jobs"
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dept = params.get("dept");
    const level = params.get("level");
    const city = params.get("city");
    if (dept) setSelectedDept(dept);
    if (level === "fresher" || level === "experienced") setSelectedExperience(level);
    if (city) setSelectedCity(city);
  }, []);
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantExp, setApplicantExp] = useState("");

  // Cities extracted dynamically from open roles
  const cities = useMemo(() => {
    const list = Array.from(new Set(OPEN_ROLES.map((r) => r.city)));
    return ["all", ...list];
  }, []);

  // Filtered roles
  const filteredRoles = useMemo(() => {
    return OPEN_ROLES.filter((role) => {
      const matchSearch =
        searchQuery === "" ||
        role.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.overview.toLowerCase().includes(searchQuery.toLowerCase());

      const matchDept = selectedDept === "all" || role.departmentSlug === selectedDept;
      const matchCity = selectedCity === "all" || role.city === selectedCity;
      const matchExp = selectedExperience === "all" || role.experienceLevel === selectedExperience;

      return matchSearch && matchDept && matchCity && matchExp;
    });
  }, [searchQuery, selectedDept, selectedCity, selectedExperience]);

  const resultsHeadingText = useMemo(() => {
    const deptLabels: Record<string, string> = {
      medical: "Doctors & Specialists",
      nursing: "Nursing & Critical Care",
      allied: "Allied Health & Diagnostics",
      tech: "Digital Health & IT",
      operations: "Hospital Operations",
      research: "Clinical Research",
    };

    const base =
      selectedDept !== "all"
        ? `${deptLabels[selectedDept] || "Department"} Openings`
        : selectedExperience === "fresher"
        ? "Freshers & Fellowships"
        : selectedExperience === "experienced"
        ? "Experienced Openings"
        : "All Open Positions";

    if (selectedCity !== "all") {
      return `${base} in ${selectedCity}`;
    }
    return base;
  }, [selectedDept, selectedExperience, selectedCity]);

  const handleShowcaseCardSelect = (card: CareerShowcaseCardItem) => {
    if (card.experienceFilter) {
      setSelectedExperience(card.experienceFilter);
      setSelectedDept("all");
      setSelectedCity("all");
      setSearchQuery("");
    }
    const targetEl = document.getElementById(card.targetSectionId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getRoleTypeBadgeClass = (type: CareerRoleItem["type"]) => {
    if (type === "Fellowship") return `${styles.jobTypeBadge} ${styles.jobTypeFellowship}`;
    if (type === "Contract") return `${styles.jobTypeBadge} ${styles.jobTypeContract}`;
    return `${styles.jobTypeBadge} ${styles.jobTypeFullTime}`;
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApplySubmitted(true);
    setTimeout(() => {
      setApplySubmitted(false);
      setActiveApplyRole(null);
      setApplicantName("");
      setApplicantEmail("");
      setApplicantPhone("");
      setApplicantExp("");
    }, 2400);
  };

  return (
    <motion.div
      className={styles.page}
      data-design="d20"
      data-nav-theme="light"
      style={pageMotionStyle}
    >
      {/* ── 1. HERO SECTION WITH IMAGE & FULL INTERACTION ── */}
      <ListingHeroSection
        id="careers"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Careers at Narayana Health" },
        ]}
        title="Work with Us"
        subtext="At Narayana Health, we believe that world-class medical care is not a privilege, but a human right. Join 18,000+ clinicians, nurses, scientists, healthcare innovators, and operational leaders delivering life-transforming healing across India and beyond."
        backgroundImage="/images/careers/healthcare_team_hero.jpg"
        imageAlt="Group of Narayana Health nurses, doctors, and clinical professionals smiling in modern hospital"
        imagePosition="right center"
        imagePriority={true}
        stats={NH_CAREER_STATS}
        cta={{
          label: "Explore Open Positions",
          href: "#open-roles",
          variant: "white",
        }}
        shrinkOnScroll={true}
      />

      {/* ── 2. HORIZONTAL SCROLL SHOWCASE (ABOUT NH, FRESHERS, EXPERIENCED) ── */}
      <CareersHorizontalShowcase onSelectCard={handleShowcaseCardSelect} />

      {/* ── 3. SEARCH & EXPLORE OPEN ROLES ── */}
      <section className={`${styles.section} ${styles.sectionLight}`} id="open-roles">
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <TextSweepEffect
                words={["Join Our Teams"]}
                sweepMs={1400}
                finalColor="var(--slate-900)"
              />
            </h2>
            <p className={styles.sectionSubtitle}>
              Filter by speciality domain, department, and hospital campus to find positions aligned with your expertise.
            </p>
          </div>

          {/* Control & Filter Bar */}
          <div className={styles.rolesControlBar}>
            <div className={styles.searchBoxWrap}>
              <div className={styles.animatedBorderOutline} aria-hidden="true" />
              <div className={styles.searchBox}>
                <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
                  <defs>
                    <linearGradient id="nhSearchPillGradCareers" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{ stopColor: "var(--cyan-bright)" }} />
                      <stop offset="50%" style={{ stopColor: "var(--violet-600)" }} />
                      <stop offset="100%" style={{ stopColor: "var(--red-emergency)" }} />
                    </linearGradient>
                  </defs>
                </svg>
                <Search
                  size={18}
                  className={styles.searchIcon}
                  aria-hidden="true"
                  style={{ stroke: "url(#nhSearchPillGradCareers)" }}
                />
                <input
                  type="text"
                  placeholder="Search by job title, department, or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                  aria-label="Search open roles"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className={styles.clearSearchBtn}
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            <select
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value as "all" | "fresher" | "experienced")}
              className={styles.filterSelect}
              aria-label="Filter by experience level"
            >
              <option value="all">All Experience Levels</option>
              <option value="fresher">Freshers &amp; Fellowships</option>
              <option value="experienced">Experienced Professionals</option>
            </select>

            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className={styles.filterSelect}
              aria-label="Filter by department"
            >
              <option value="all">All Departments</option>
              <option value="medical">Doctors &amp; Specialists</option>
              <option value="nursing">Nursing &amp; Critical Care</option>
              <option value="allied">Allied Health &amp; Diagnostics</option>
              <option value="tech">Digital Health &amp; IT</option>
              <option value="operations">Hospital Operations</option>
              <option value="research">Clinical Research</option>
            </select>

            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className={styles.filterSelect}
              aria-label="Filter by city"
            >
              <option value="all">All Hospital Locations</option>
              {cities
                .filter((c) => c !== "all")
                .map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
            </select>
          </div>

          {/* Dynamic Results Heading below Search & Filters */}
          <div className={styles.resultsHeaderRow}>
            <h2 className={styles.dynamicResultsTitle}>
              <RewriteHeadingText text={resultsHeadingText} />{" "}
              <span className={styles.dynamicResultsCount}>({filteredRoles.length})</span>
            </h2>
          </div>

          {/* Roles Grid */}
          <div className={styles.jobsGrid}>
            {filteredRoles.map((role) => (
              <div key={role.id} className={styles.jobCard}>
                <div>
                  <div className={styles.jobMetaRow}>
                    <span className={getRoleTypeBadgeClass(role.type)}>{role.type}</span>
                  </div>

                  <h3 className={styles.jobTitle}>{role.title}</h3>

                  <div className={styles.jobLocationRow}>
                    <span className={styles.jobLocationItem}>
                      <MapPin size={14} />
                      {role.location}
                    </span>
                    <span className={styles.jobLocationItem}>
                      <Clock size={14} />
                      {role.experience}
                    </span>
                  </div>
                </div>

                <div className={styles.jobFooter}>
                  <div className={styles.cardActions}>
                    <Link
                      href={`/careers/${getCareerRoleSlug(role)}`}
                      className={styles.cardSecondaryBtn}
                      aria-label={`View details for ${role.title}`}
                    >
                      View details
                    </Link>
                    <button
                      type="button"
                      className={styles.cardPrimaryBtn}
                      onClick={() => setActiveApplyRole(role)}
                      aria-label={`Apply for ${role.title}`}
                    >
                      <span>Apply now</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredRoles.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 0", color: "var(--slate-500)" }}>
              <p style={{ fontSize: "16px", marginBottom: "8px" }}>No openings matched your current filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedDept("all");
                  setSelectedCity("all");
                  setSelectedExperience("all");
                }}
                style={{
                  color: "var(--blue-brand)",
                  fontWeight: 600,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                Reset search filters
              </button>
            </div>
          )}

        </div>
      </section>

      {/* ── 4. CAREERS TALENT NETWORK CTA BANNER ── */}
      <BlogCtaBanner
        bg="white"
        noPaddingTop
        eyebrow={null}
        title="Join Our Talent Team"
        subtitle="Stay connected by joining our network! Enter your email and tell us a bit about yourself, and we'll keep you informed about upcoming events and opportunities that match your interests."
      >
        <form
          className={styles.signupForm}
          onSubmit={(event) => {
            event.preventDefault();
            const email = new FormData(event.currentTarget).get("email");
            const body = `Please add me to the Narayana Health talent network.\n\nEmail: ${email}\n\nAbout me: `;
            window.location.href = `mailto:careers@narayanahealth.org?subject=Talent%20Team%20Signup&body=${encodeURIComponent(body)}`;
          }}
        >
          <input
            type="email"
            name="email"
            autoComplete="email"
            aria-label="Email address"
            placeholder="Enter email"
            required
          />
          <button className={styles.signupButton} type="submit">Sign up now</button>
        </form>
      </BlogCtaBanner>

      {/* ── 5. APPLICATION MODAL DIALOG ── */}
      <AnimatePresence>
        {activeApplyRole && (
          <div
            className={styles.modalBackdrop}
            onClick={() => setActiveApplyRole(null)}
          >
            <motion.div
              className={styles.modalCard}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-role-title"
            >
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setActiveApplyRole(null)}
                aria-label="Close application form"
              >
                <X size={18} />
              </button>

              {applySubmitted ? (
                <div style={{ textAlign: "center", padding: "40px 10px" }}>
                  <CheckCircle2 size={52} color="#16a34a" style={{ marginBottom: "16px" }} />
                  <h3 style={{ fontSize: "22px", fontWeight: "800", color: "var(--slate-900)", marginBottom: "8px" }}>
                    Application Submitted!
                  </h3>
                  <p style={{ fontSize: "14px", color: "var(--slate-600)", lineHeight: 1.6 }}>
                    Thank you, <strong>{applicantName || "Candidate"}</strong>. Your application for <strong>{activeApplyRole.title}</strong> has been received by our Talent Acquisition Board. We will review your profile and reach out shortly.
                  </p>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: "20px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--blue-brand)", textTransform: "uppercase" }}>
                      Direct Application
                    </span>
                    <h3 id="modal-role-title" style={{ fontSize: "20px", fontWeight: 800, color: "var(--slate-900)", margin: "4px 0" }}>
                      {activeApplyRole.title}
                    </h3>
                    <p style={{ fontSize: "13px", color: "var(--slate-500)", margin: 0 }}>
                      {activeApplyRole.location} • {activeApplyRole.department}
                    </p>
                  </div>

                  <form onSubmit={handleApplySubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--slate-700)", marginBottom: "6px" }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="e.g. Dr. Rajesh Kumar"
                        style={{
                          width: "100%",
                          height: "42px",
                          padding: "0 14px",
                          borderRadius: "8px",
                          border: "1px solid var(--slate-200)",
                          fontSize: "14px",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--slate-700)", marginBottom: "6px" }}>
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={applicantEmail}
                          onChange={(e) => setApplicantEmail(e.target.value)}
                          placeholder="name@example.com"
                          style={{
                            width: "100%",
                            height: "42px",
                            padding: "0 14px",
                            borderRadius: "8px",
                            border: "1px solid var(--slate-200)",
                            fontSize: "14px",
                            boxSizing: "border-box",
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--slate-700)", marginBottom: "6px" }}>
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={applicantPhone}
                          onChange={(e) => setApplicantPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          style={{
                            width: "100%",
                            height: "42px",
                            padding: "0 14px",
                            borderRadius: "8px",
                            border: "1px solid var(--slate-200)",
                            fontSize: "14px",
                            boxSizing: "border-box",
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--slate-700)", marginBottom: "6px" }}>
                        Years of Experience &amp; Current Designation *
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantExp}
                        onChange={(e) => setApplicantExp(e.target.value)}
                        placeholder="e.g. 5 Years, Senior Resident / ICU Specialist"
                        style={{
                          width: "100%",
                          height: "42px",
                          padding: "0 14px",
                          borderRadius: "8px",
                          border: "1px solid var(--slate-200)",
                          fontSize: "14px",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--slate-700)", marginBottom: "6px" }}>
                        Resume / CV Link or Brief Bio
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Paste your LinkedIn profile, portfolio link, or write a brief overview of your qualifications..."
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          borderRadius: "8px",
                          border: "1px solid var(--slate-200)",
                          fontSize: "14px",
                          fontFamily: "var(--font-family)",
                          boxSizing: "border-box",
                          resize: "vertical",
                        }}
                      />
                    </div>

                    <Button type="submit" variant="primary" size="md" fullWidth>
                      <span>Submit Application</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
