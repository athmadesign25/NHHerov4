import React, { type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock3, ShieldCheck } from "lucide-react";
import { authorInitials } from "@/components/ui/ArticleByline";
import SectionLink from "@/components/ui/SectionLink";
import { doctorNameSlug } from "@/features/search/doctorProfileUrl";
import styles from "./MedicallyReviewedBand.module.css";

export type MedicalReviewTemplate = "cmd" | "specialist";

export interface DoctorReviewer {
  name: string;
  designation: string;
  specialty: string;
  /** Hospital / unit name (Case 2 template). */
  hospital?: string;
  qualifications?: string;
  /** Years of experience (e.g. "20+ yrs" or "20+ years"). */
  experience?: string;
  image?: string;
  profileHref?: string;
  reviewDate?: string;
  articleSlug?: string;
}

export interface MedicallyReviewedBandProps {
  /** Case 1 ("cmd" = Dr. Uthappa PM) or Case 2 ("specialist" = specialty doctor). Auto-inferred when omitted. */
  template?: MedicalReviewTemplate;
  specialityName?: string;
  reviewer?: DoctorReviewer;
  /** Editable heading label (defaults to "Medically Reviewed"). */
  headingLabel?: string;
  /** Editable governance note overriding the default concise statement. */
  reviewStatement?: string;
  /** Formatted review date (e.g. "15 November 2026"). Falls back to reviewer.reviewDate. */
  lastReviewed?: string;
  /** Optional last updated date (used on Patient Stories, Case Studies & Clinical Journals). */
  updatedDate?: string;
  /** Optional next scheduled clinical review date. */
  reviewDueDate?: string;
  /** Optional pending / preview status flag (e.g. draft insights). */
  pending?: boolean;
  /** Optional status caption shown only when pending or explicitly provided. */
  statusLabel?: string;
  /** Destination for the clinical review process CTA (defaults to "/editorial-policy"). */
  reviewProcessHref?: string;
  /** Label for the clinical review process CTA (defaults to "Our clinical review process"). */
  reviewProcessLabel?: string;
  /** Extra editorial notes, disclosures, or patient-story disclaimers rendered inside the review card. */
  children?: ReactNode;
  className?: string;
  theme?: "light" | "dark";
  fluid?: boolean;
  id?: string;
}

/** Case 1 canonical reviewer: Office of the Group Chief Medical Director. */
export const GROUP_CMD_REVIEWER: DoctorReviewer = {
  name: "Dr. Uthappa PM",
  designation: "Group Chief Medical Director",
  specialty: "Narayana Health",
  image: "/images/leadership/portraits/p-m-uthappa.webp",
  profileHref: "/leadership",
  reviewDate: "15 November 2026",
};

const DEFAULT_SPECIALIST_REVIEWER: DoctorReviewer = {
  name: "Dr. Bagirath Raghuraman",
  designation: "Senior Consultant & Head",
  specialty: "Cardiac Sciences",
  hospital: "Narayana Institute of Cardiac Sciences, Bengaluru",
  qualifications: "MBBS, MD, DM",
  experience: "22+ yrs",
  image: "/doctors/doc_bagirath.jpg",
  reviewDate: "15 November 2026",
};

function formatCompactExperience(raw?: string): string | undefined {
  if (!raw?.trim()) return undefined;
  const digits = raw.match(/\d+(?:\.\d+)?/)?.[0];
  return digits ? `${digits}+ yrs exp` : raw.trim();
}

/** Avoid echoing the department when the designation already names it (e.g. "Cardiac Surgeon" + "Cardiac Surgery"). */
function buildRoleLine(designation: string, specialty?: string): string {
  if (!specialty?.trim()) return designation;
  const desNorm = designation.toLowerCase();
  const specWords = specialty
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 4 && w !== "care" && w !== "medicine" && w !== "surgery");
  const overlaps = specWords.some((word) => desNorm.includes(word.slice(0, 5)));
  return overlaps ? designation : `${designation}, ${specialty}`;
}

function buildDefaultStatement(mode: MedicalReviewTemplate): string {
  if (mode === "cmd") {
    return "Reviewed with the Office of the Group Chief Medical Director and relevant specialty teams.";
  }
  return "Reviewed in coordination with the Office of the Group Chief Medical Director, Narayana Health.";
}

export default function MedicallyReviewedBand({
  template,
  specialityName,
  reviewer,
  headingLabel = "Medically Reviewed",
  reviewStatement,
  lastReviewed,
  updatedDate,
  reviewDueDate,
  pending = false,
  statusLabel,
  reviewProcessHref = "/editorial-policy",
  reviewProcessLabel = "Our clinical review process",
  children,
  className,
  theme = "light",
  fluid = false,
  id,
}: MedicallyReviewedBandProps) {
  const isLight = theme === "light";
  const resolvedMode: MedicalReviewTemplate =
    template ??
    (!reviewer || /uthappa/i.test(reviewer.name) ? "cmd" : "specialist");

  const activeReviewer: DoctorReviewer =
    resolvedMode === "cmd"
      ? { ...GROUP_CMD_REVIEWER, ...reviewer }
      : { ...DEFAULT_SPECIALIST_REVIEWER, ...reviewer };

  const baseProfilePath =
    activeReviewer.profileHref ?? `/doctors/${doctorNameSlug(activeReviewer.name)}`;
  const profileHref = activeReviewer.articleSlug
    ? `${baseProfilePath}?article=${encodeURIComponent(activeReviewer.articleSlug)}`
    : baseProfilePath;

  const experienceText = formatCompactExperience(activeReviewer.experience);
  const metaParts = [activeReviewer.qualifications, experienceText].filter(Boolean);
  const roleLine =
    resolvedMode === "cmd"
      ? `${activeReviewer.designation}, ${activeReviewer.specialty}`
      : buildRoleLine(activeReviewer.designation, activeReviewer.specialty || specialityName);

  const statement = reviewStatement ?? (pending ? undefined : buildDefaultStatement(resolvedMode));
  const resolvedLastReviewed =
    lastReviewed ?? (pending ? undefined : activeReviewer.reviewDate ?? "15 November 2026");
  const pendingCaption = statusLabel ?? (pending ? "Pending clinical approval" : undefined);

  return (
    <section
      id={id}
      className={`${styles.bandWrapper} ${isLight ? styles.bandWrapperLight : ""} ${fluid ? styles.bandWrapperFluid : ""} ${className || ""}`}
      aria-label={headingLabel}
    >
      <div className={styles.bandContainer}>
        <div className={styles.sleekBar}>
          {/* Left Column: Trust Badge + Review Dates + Process Link */}
          <div className={styles.trustCol}>
            <div className={styles.trustHead}>
              <div className={`${styles.shieldIconWrapper} ${pending ? styles.shieldPending : ""}`}>
                {pending ? (
                  <Clock3 size={16} strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  <ShieldCheck size={16} strokeWidth={2.4} aria-hidden="true" />
                )}
              </div>
              <div className={styles.trustTitleStack}>
                <h2 className={styles.reviewLabel}>{headingLabel}</h2>
                {pendingCaption && <span className={styles.pendingTag}>{pendingCaption}</span>}
              </div>
            </div>

            {(resolvedLastReviewed || updatedDate || reviewDueDate) && <div className={styles.metaDates}>
              {resolvedLastReviewed && (
                <span>Last reviewed: <strong className={styles.metaDateValue}>{resolvedLastReviewed}</strong></span>
              )}
              {updatedDate && updatedDate !== resolvedLastReviewed && (
                <span>Updated: <strong className={styles.metaDateValue}>{updatedDate}</strong></span>
              )}
              {reviewDueDate && (
                <span>Next review: <strong className={styles.metaDateValue}>{reviewDueDate}</strong></span>
              )}
            </div>}

            <SectionLink
              href={reviewProcessHref}
              className={styles.processLink}
              surface={isLight ? "light" : "dark"}
            >
              {reviewProcessLabel}
            </SectionLink>
          </div>

          <div className={styles.verticalDivider} aria-hidden="true" />

          {/* Right Column: Compact Reviewer Identity + Single Governance Note */}
          <div className={styles.doctorSide}>
            {activeReviewer.image ? (
              <span className={styles.portrait}>
                <Image
                  src={activeReviewer.image}
                  alt={activeReviewer.name}
                  fill
                  sizes="48px"
                  loading="lazy"
                />
              </span>
            ) : (
              <span className={styles.portraitInitials} aria-hidden="true">
                {authorInitials(activeReviewer.name)}
              </span>
            )}

            <div className={styles.doctorDetails}>
              <div className={styles.nameRow}>
                <h3 className={styles.docName}>
                  {resolvedMode === "specialist" ? (
                    <Link href={profileHref} className={styles.docNameLink}>
                      {activeReviewer.name}
                    </Link>
                  ) : (
                    activeReviewer.name
                  )}
                </h3>
                {resolvedMode === "specialist" && metaParts.length > 0 && (
                  <span className={styles.docCredentials}>{metaParts.join(" · ")}</span>
                )}
              </div>

              <p className={styles.docRole}>
                <span>{roleLine}</span>
                {resolvedMode === "specialist" && activeReviewer.hospital && (
                  <>
                    <span className={styles.metaDot} aria-hidden="true"> · </span>
                    <span className={styles.docUnit}>{activeReviewer.hospital}</span>
                  </>
                )}
              </p>

              {statement && <p className={styles.reviewStatement}>{statement}</p>}

              {children && <div className={styles.extraContent}>{children}</div>}

              {resolvedMode === "specialist" && (
                <SectionLink
                  href={profileHref}
                  className={styles.profileLink}
                  surface={isLight ? "light" : "dark"}
                  aria-label={`View profile of ${activeReviewer.name}`}
                >
                  View profile
                </SectionLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
