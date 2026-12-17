import type { ReactNode } from "react";
import MedicallyReviewedBand, {
  GROUP_CMD_REVIEWER,
  type DoctorReviewer,
} from "@/components/ui/MedicallyReviewedBand";
import { articleDate } from "./InsightByline";
import styles from "./InsightReview.module.css";

interface Props {
  preview: boolean;
  reviewer?: {
    name: string;
    href?: string;
    credentials?: string;
    designation?: string;
    department?: string;
    hospital?: string;
    experience?: string;
    image?: string;
  };
  updated?: string;
  lastReviewed?: string;
  reviewDue?: string;
  reviewStatement?: string;
  children?: ReactNode;
}

export const reviewSection = { id: "review", label: "Medically Reviewed" };

/**
 * Shared medical review card for Clinical Journals, Case Studies, and Patient Stories.
 * Delegates to MedicallyReviewedBand so it follows the exact Case 1 (CMD) / Case 2 (Specialty Doctor)
 * templates while supporting additional editorial notes, disclosures, updated dates, and review due dates.
 */
export default function InsightReview({
  preview,
  reviewer,
  updated,
  lastReviewed,
  reviewDue,
  reviewStatement,
  children,
}: Props) {
  const pending = preview || !reviewer;
  const formattedLastReviewed = lastReviewed
    ? articleDate(lastReviewed)
    : updated
    ? articleDate(updated)
    : undefined;
  const formattedUpdated =
    updated && updated !== lastReviewed ? articleDate(updated) : undefined;
  const formattedReviewDue = reviewDue ? articleDate(reviewDue) : undefined;

  const mappedReviewer: DoctorReviewer | undefined = reviewer
    ? {
        name: reviewer.name,
        designation: reviewer.designation || "Senior Consultant",
        specialty: reviewer.department || "Narayana Health Clinical Panel",
        hospital: reviewer.hospital,
        qualifications: reviewer.credentials,
        experience: reviewer.experience,
        image: reviewer.image,
        profileHref: reviewer.href,
        reviewDate: formattedLastReviewed,
      }
    : GROUP_CMD_REVIEWER;

  return (
    <MedicallyReviewedBand
      id={reviewSection.id}
      className={styles.review}
      template={reviewer ? "specialist" : "cmd"}
      reviewer={mappedReviewer}
      headingLabel="Medically Reviewed"
      pending={pending}
      statusLabel={pending ? "Pending approval" : undefined}
      reviewStatement={
        reviewStatement ??
        (preview
          ? "Preview edition awaiting final sign-off from the specialty reviewer and Office of the Group Chief Medical Director."
          : undefined)
      }
      lastReviewed={formattedLastReviewed}
      updatedDate={formattedUpdated}
      reviewDueDate={formattedReviewDue}
      theme="light"
      fluid
    >
      {children}
    </MedicallyReviewedBand>
  );
}
