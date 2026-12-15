import React from "react";
import Image from "next/image";
import SectionLink from "@/components/ui/SectionLink";
import { doctorNameSlug } from "@/features/search/doctorProfileUrl";
import { ShieldCheck } from "lucide-react";
import styles from "./MedicallyReviewedBand.module.css";

export interface DoctorReviewer {
  name: string;
  designation: string;
  specialty: string;
  qualifications?: string;
  image: string;
  reviewDate?: string;
  articleSlug?: string;
  /** Hospital or unit the reviewer practises at. */
  unit?: string;
  /** Years of experience as written on the doctor's profile, e.g. "24+ yrs". */
  experience?: string;
  /** Overrides the default /doctors/<name> profile link. */
  profileHref?: string;
}

export interface MedicallyReviewedBandProps {
  specialityName?: string;
  reviewer?: DoctorReviewer;
  className?: string;
  theme?: "light" | "dark";
  fluid?: boolean;
  id?: string;
  /** Page explaining how clinical content is reviewed. */
  reviewProcessHref?: string;
}

const DEFAULT_REVIEWER: DoctorReviewer = {
  name: "Dr. Bagirath Raghuraman",
  designation: "Senior Consultant & Clinical Director",
  specialty: "Surgical Oncology & Robotic Surgery",
  qualifications: "MBBS, MS, MCh",
  image: "/doctors/doc_bagirath.jpg",
  reviewDate: "November 2026",
};

/** Dr. Uthappa PM reviews on behalf of the Office of the Group Chief Medical Director. */
const isGroupCmdReviewer = (name: string) => /uthappa/i.test(name);

export default function MedicallyReviewedBand({
  specialityName = "Cancer Care",
  reviewer = DEFAULT_REVIEWER,
  className,
  theme = "light",
  fluid = false,
  id,
  reviewProcessHref = "/clinical-review-process",
}: MedicallyReviewedBandProps) {
  const isLight = theme === "light";
  const profilePath = `/doctors/${doctorNameSlug(reviewer.name)}`;
  const profileHref = reviewer.profileHref ?? (reviewer.articleSlug
    ? `${profilePath}?article=${encodeURIComponent(reviewer.articleSlug)}`
    : profilePath);

  const groupCmd = isGroupCmdReviewer(reviewer.name);
  const reviewStatement = groupCmd
    ? "This page has been clinically reviewed by Dr. Uthappa PM and the Office of the Group Chief Medical Director, in consultation with the relevant specialty teams at Narayana Health."
    : `This page has been clinically reviewed by ${[reviewer.name, reviewer.designation, reviewer.specialty].filter(Boolean).join(", ")}, Narayana Health, along with the Office of the Group Chief Medical Director.`;

  // Shown under the reviewer's name. Case 2 (Dr. Uthappa) shows only his role; case 1 shows the full credentials.
  const years = reviewer.experience?.replace(/\s*yrs?\.?$/i, "");
  // Three lines in all with the name: the name row, then two credential lines.
  // Each line is a list of parts; parts on one line are split by a vertical divider.
  const credentialLines: string[][] = groupCmd
    ? [["Group Chief Medical Director, Narayana Health"]]
    : [
        [[reviewer.designation, reviewer.specialty].filter(Boolean).join(", "), reviewer.unit ?? ""],
        [reviewer.qualifications ?? "", years ? `${years} years of experience` : ""],
      ]
        .map((parts) => parts.filter(Boolean))
        .filter((parts) => parts.length > 0);

  return (
    <div
      id={id}
      className={`${styles.bandWrapper} ${isLight ? styles.bandWrapperLight : ""} ${fluid ? styles.bandWrapperFluid : ""} ${className || ""}`}
      aria-label="Medical Review"
    >
      <div className={styles.bandContainer}>
        <div className={styles.sleekBar}>
          {/* Trust Badge & Context */}
          <div className={styles.trustSide}>
            <div className={styles.shieldIconWrapper}>
              <ShieldCheck className={styles.shieldIcon} size={18} strokeWidth={2.4} />
            </div>
            <div className={styles.trustTextGroup}>
              <div className={styles.statusRow}>
                <span className={styles.reviewLabel}>Medically Reviewed</span>
              </div>
              <span className={styles.reviewDate}>
                Last reviewed: {reviewer.reviewDate || "October 2024"}
              </span>
            </div>
          </div>

          <div className={styles.verticalDivider} aria-hidden />

          {/* Reviewer Doctor Info */}
          <div className={styles.doctorSide}>
            <span className={styles.portrait}>
              <Image
                src={reviewer.image}
                alt={reviewer.name}
                fill
                sizes="48px"
                loading="lazy"
              />
            </span>

            <div className={styles.doctorDetails}>
              <div className={styles.nameRow}>
                <h4 className={styles.docName}>{reviewer.name}</h4>
                <SectionLink href={profileHref} className={styles.profileLink} surface={isLight ? "light" : "dark"}
                  aria-label={`View profile of ${reviewer.name}`}>
                  View profile
                </SectionLink>
              </div>
              <ul className={styles.docCredentials}>
                {credentialLines.map((parts) => (
                  <li key={parts.join("|")}>
                    {parts.map((part, i) => (
                      <React.Fragment key={part}>
                        {i > 0 && <span className={styles.credentialDivider} aria-hidden />}
                        <span>{part}</span>
                      </React.Fragment>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className={styles.reviewNote}>
            <p className={styles.reviewStatement}>{reviewStatement}</p>
            <p className={styles.reviewMeta}>
              <SectionLink href={reviewProcessHref} className={styles.reviewProcessLink} surface={isLight ? "light" : "dark"}>
                Our clinical review process
              </SectionLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
