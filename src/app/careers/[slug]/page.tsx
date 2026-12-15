"use client";

import React, { useRef, useState, use } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2,
  X,
} from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { Button } from "@/components/ui/Button";
import {
  getCareerRoleDetailData,
  getSimilarCareerRoles,
  getCareerRoleSlug,
  CareerRoleItem,
} from "@/data/careersData";
import blogCarousel from "@/components/blog/MoreFromOurBlogCarousel.module.css";
import styles from "./CareerDetail.module.css";

interface CareerDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function CareerDetailPage({ params }: CareerDetailPageProps) {
  const { slug } = use(params);
  const detail = getCareerRoleDetailData(slug);
  const { role } = detail;
  const similarRoles = getSimilarCareerRoles(role, 6);

  const similarGrid = useRef<HTMLDivElement>(null);
  const [activeJob, setActiveJob] = useState(0);

  const [profileOpen, setProfileOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantExp, setApplicantExp] = useState("");

  const getRoleTypeBadgeClass = (type: CareerRoleItem["type"]) => {
    if (type === "Fellowship") return `${styles.jobTypeBadge} ${styles.jobTypeFellowship}`;
    if (type === "Contract") return `${styles.jobTypeBadge} ${styles.jobTypeContract}`;
    return `${styles.jobTypeBadge} ${styles.jobTypeFullTime}`;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setProfileOpen(false);
      setApplicantName("");
      setApplicantEmail("");
      setApplicantPhone("");
      setApplicantExp("");
    }, 2400);
  };

  return (
    <main className={styles.page} data-nav-theme="light">
      <div className={styles.container}>
        {/* ── 1. BREADCRUMB & TOP UTILITY BAR ── */}
        <div className={styles.topUtilityBar}>
          <Breadcrumbs
            theme="light"
            items={[
              { label: "Home", href: "/" },
              { label: "Careers", href: "/careers" },
              { label: role.title },
            ]}
          />

          <div className={styles.utilityLinks}>
            <span className={styles.utilityPrompt}>
              <span>Could not find a suitable opportunity?</span>
              <button
                type="button"
                className={styles.utilityActionLink}
                onClick={() => setProfileOpen(true)}
              >
                Create your profile!
              </button>
            </span>
            <span className={styles.utilityDivider} aria-hidden="true" />
            <a
              href="mailto:careers@narayanahealth.org?subject=Employee%20Referral%20%2F%20Internal%20Login"
              className={styles.utilityActionLink}
            >
              Employee Login
            </a>
          </div>
        </div>

        {/* ── 2. CLEAN EDITORIAL ROLE HEADER ── */}
        <header className={styles.roleHeader}>
          <div className={styles.badgeRow}>
            <span className={getRoleTypeBadgeClass(role.type)}>{role.type}</span>
          </div>

          <h1 className={styles.roleTitle}>
            <TextSweepEffect
              words={[role.title]}
              sweepMs={1200}
              finalColor="var(--color-text)"
            />
          </h1>
        </header>
        <DetailStickyBreadcrumb
          currentTitle={role.title}
          parentLabel="Careers"
          parentHref="/careers"
        />

        {/* ── 3. EDITORIAL READING COLUMN + STICKY /ds-lab SUMMARY CARD ── */}
        <div className={styles.contentGrid}>
          <div className={styles.mainColumn}>
            {/* Job Purpose */}
            <section className={styles.editorialSection} aria-labelledby="job-purpose-heading">
              <h2 id="job-purpose-heading" className={styles.sectionHeading}>
                Job Purpose
              </h2>
              <p className={styles.purposeText}>{detail.jobPurpose}</p>
            </section>

            {/* Job Responsibilities */}
            <section className={styles.editorialSection} aria-labelledby="job-responsibilities-heading">
              <h2 id="job-responsibilities-heading" className={styles.sectionHeading}>
                Job Responsibilities
              </h2>
              <ul className={styles.bulletList}>
                {detail.responsibilities.map((item, idx) => (
                  <li key={idx} className={styles.bulletItem}>
                    <CheckCircle2 size={17} className={styles.bulletIcon} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Candidate Requirements */}
            <section className={styles.editorialSection} aria-labelledby="candidate-requirements-heading">
              <h2 id="candidate-requirements-heading" className={styles.sectionHeading}>
                Candidate Requirements
              </h2>
              <ul className={styles.bulletList}>
                {detail.candidateRequirements.map((req, idx) => (
                  <li key={idx} className={styles.bulletItem}>
                    <CheckCircle2 size={17} className={styles.bulletIcon} aria-hidden="true" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right Sticky /ds-lab Summary Card */}
          <aside className={styles.sidebar} aria-label="Role overview summary">
            <div className={styles.summaryCard}>
              <div className={styles.summaryHeader}>
                <h2 className={styles.summaryTitle}>Role Overview</h2>
              </div>

              <div className={styles.summaryList}>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Hospital / Campus</span>
                  <span className={styles.summaryValue}>{role.hospital}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>City</span>
                  <span className={styles.summaryValue}>{role.city}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Department</span>
                  <span className={styles.summaryValue}>{role.department}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Employment Type</span>
                  <span className={styles.summaryValue}>{role.type}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Experience</span>
                  <span className={styles.summaryValue}>{role.experience}</span>
                </div>
              </div>

              <div className={styles.sidebarActions}>
                <button
                  type="button"
                  className={styles.cardPrimaryBtn}

                  aria-label={`Apply for ${role.title}`}
                >
                  <span>Apply now</span>
                </button>

                <Link href="/careers#open-roles" className={styles.cardSecondaryBtn}>
                  Back to all openings
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* ── 4. FIND SIMILAR JOBS (IDENTICAL /careers DS-LAB CARDS) ── */}
        <section className={styles.similarSection} aria-labelledby="similar-jobs-heading">
          <div className={styles.similarHeader}>
            <h2 id="similar-jobs-heading" className={styles.similarHeading}>
              Find Similar Jobs
            </h2>
          </div>

          <div
            id="similar-jobs-track"
            ref={similarGrid}
            className={styles.similarGrid}
            onScroll={({ currentTarget: grid }) => {
              const step = grid.children[1] instanceof HTMLElement
                ? grid.children[1].offsetLeft - (grid.children[0] as HTMLElement).offsetLeft
                : 0;
              if (step > 0) setActiveJob(Math.round(grid.scrollLeft / step));
            }}
          >
            {similarRoles.map((simRole) => (
              <div key={simRole.id} className={styles.jobCard}>
                <div>
                  <span className={getRoleTypeBadgeClass(simRole.type)}>{simRole.type}</span>
                  <h3 className={styles.jobCardTitle}>{simRole.title}</h3>
                  <div className={styles.jobCardMetaList}>
                    <span className={styles.jobCardMetaItem}>
                      <MapPin size={14} aria-hidden="true" />
                      <span>{simRole.location}</span>
                    </span>
                    <span className={styles.jobCardMetaItem}>
                      <Clock size={14} aria-hidden="true" />
                      <span>{simRole.experience}</span>
                    </span>
                  </div>
                </div>

                <div className={styles.jobCardFooter}>
                  <div className={styles.cardActions}>
                    <Link
                      href={`/careers/${getCareerRoleSlug(simRole)}`}
                      className={styles.cardSecondaryBtn}
                    >
                      View details
                    </Link>
                    <button
                      type="button"
                      className={styles.cardPrimaryBtn}

                    >
                      Apply now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {similarRoles.length > 1 && (
            <div className={blogCarousel.controlsRow}>
              <div className={blogCarousel.dotsWrap}>
                {similarRoles.map((job, index) => {
                  const isActive = activeJob === index;
                  return (
                    <button
                      key={job.id}
                      type="button"
                      className={`${blogCarousel.dot} ${isActive ? blogCarousel.dotActive : ""}`}
                      aria-label={`Go to slide ${index + 1}`}
                      aria-current={isActive ? "true" : undefined}
                      style={{ backgroundColor: isActive ? "var(--color-primary)" : "rgba(var(--slate-900-rgb), 0.2)" }}
                      onClick={() => {
                        const grid = similarGrid.current;
                        const card = grid?.children[index];
                        if (grid && card instanceof HTMLElement) grid.scrollTo({ left: card.offsetLeft });
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ── 5. APPLY / CREATE PROFILE MODAL ── */}
      <AnimatePresence>
        {profileOpen && (
          <div className={styles.modalBackdrop} onClick={() => setProfileOpen(false)}>
            <motion.div
              className={styles.modalCard}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="career-modal-title"
            >
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setProfileOpen(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>

              {submitted ? (
                <div style={{ textAlign: "center", padding: "var(--space-32) var(--space-12)" }}>
                  <CheckCircle2 size={48} color="#16a34a" style={{ marginBottom: "var(--space-16)" }} />
                  <h3
                    style={{
                      fontSize: "var(--font-size-xl)",
                      fontWeight: 700,
                      color: "var(--color-text)",
                      margin: "0 0 var(--space-8)",
                    }}
                  >
                    Profile Created!
                  </h3>
                  <p
                    style={{
                      fontSize: "var(--font-size-sm)",
                      color: "var(--color-text-secondary)",
                      lineHeight: "var(--leading-relaxed)",
                      margin: 0,
                    }}
                  >
                    Thank you, <strong>{applicantName || "Candidate"}</strong>.{" "}
                    Your talent profile has been saved with Narayana Health Talent Acquisition.
                  </p>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: "var(--space-20)" }}>
                    <span
                      style={{
                        fontSize: "var(--font-size-xs)",
                        fontWeight: 700,
                        color: "var(--color-primary)",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      Talent Network
                    </span>
                    <h3
                      id="career-modal-title"
                      style={{
                        fontSize: "var(--font-size-xl)",
                        fontWeight: 700,
                        color: "var(--color-text)",
                        margin: "var(--space-4) 0",
                      }}
                    >
                      Create Your Candidate Profile
                    </h3>
                    <p
                      style={{
                        fontSize: "var(--font-size-xs)",
                        color: "var(--color-text-muted)",
                        margin: 0,
                      }}
                    >
                      Share your details and we will match you with upcoming roles across Narayana Health.
                    </p>
                  </div>

                  <form onSubmit={handleFormSubmit} className={styles.formGrid}>
                    <div>
                      <label className={styles.fieldLabel}>Full Name *</label>
                      <input
                        type="text"
                        required
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="e.g. Dr. Rajesh Kumar"
                        className={styles.fieldInput}
                      />
                    </div>

                    <div className={styles.formRowTwo}>
                      <div>
                        <label className={styles.fieldLabel}>Email Address *</label>
                        <input
                          type="email"
                          required
                          value={applicantEmail}
                          onChange={(e) => setApplicantEmail(e.target.value)}
                          placeholder="name@example.com"
                          className={styles.fieldInput}
                        />
                      </div>

                      <div>
                        <label className={styles.fieldLabel}>Mobile Number *</label>
                        <input
                          type="tel"
                          required
                          value={applicantPhone}
                          onChange={(e) => setApplicantPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className={styles.fieldInput}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={styles.fieldLabel}>
                        Experience &amp; Current Designation *
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantExp}
                        onChange={(e) => setApplicantExp(e.target.value)}
                        placeholder="e.g. 4 Years, Senior Clinical Specialist"
                        className={styles.fieldInput}
                      />
                    </div>

                    <div>
                      <label className={styles.fieldLabel}>Resume / CV Link or Brief Summary</label>
                      <textarea
                        rows={3}
                        placeholder="Paste your LinkedIn or resume link, or summarize your key qualifications..."
                        className={styles.fieldTextarea}
                      />
                    </div>

                    <Button type="submit" variant="primary" size="md" fullWidth>
                      <span>
                        Create Profile
                      </span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ClinicalFloatingSideActions />
    </main>
  );
}
