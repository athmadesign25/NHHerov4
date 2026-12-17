import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MedicallyReviewedBand, { GROUP_CMD_REVIEWER } from "@/components/ui/MedicallyReviewedBand";
import { NH_HELPLINE } from "@/lib/contact";
import styles from "./EditorialPolicy.module.css";

export const metadata: Metadata = {
  title: "Editorial Policy & Clinical Review Process | Narayana Health",
  description:
    "Learn how Narayana Health creates, clinically reviews, updates, and maintains accurate patient-first medical information across our digital health library.",
};

export default function EditorialPolicyPage() {
  return (
    <main className={styles.page} data-nav-theme="light">
      <header className={styles.hero}>
        <div className={styles.container}>
          <Breadcrumbs
            theme="light"
            items={[
              { label: "Home", href: "/" },
              { label: "Editorial Policy & Clinical Review Process" },
            ]}
          />
          <h1 className={styles.title}>Editorial Policy &amp; Clinical Review Process</h1>
          <p className={styles.lead}>
            Every clinical guide, procedure overview, condition summary, diagnostic explainer, and health article on Narayana Health is prepared to help patients and families make informed healthcare decisions with clarity and confidence.
          </p>
          <p className={styles.updatedMeta}>Last updated: 15 November 2026</p>
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.container}>
          <article className={styles.article}>
            <section className={styles.section}>
              <h2>1. Our Editorial Mission</h2>
              <p>
                Narayana Health publishes patient-first clinical education grounded in current medical evidence, institutional clinical protocols, and clear everyday language. Our content is written to support patients, caregivers, and families before and after consultations — never to replace personalized advice from a qualified physician.
              </p>
            </section>

            <section className={styles.section}>
              <h2>2. Two-Tier Clinical Review Governance</h2>
              <p>
                Before publication or major revision, every medical page undergoes clinical verification under one of two governance pathways overseen by the Office of the Group Chief Medical Director:
              </p>
              <ul>
                <li>
                  <strong>Specialty Clinical Review:</strong> Procedure, disease, symptom, health blog, case study, and patient-story pages are reviewed by a credentialed Narayana Health consultant or department head in the relevant clinical specialty, alongside the Office of the Group Chief Medical Director.
                </li>
                <li>
                  <strong>Institutional CMD Review:</strong> Cross-specialty diagnostic guides, hospital overview pages, and general clinical pages are reviewed by Dr. Uthappa PM and the Office of the Group Chief Medical Director in consultation with the relevant specialty teams at Narayana Health.
                </li>
              </ul>
            </section>

            <section className={styles.section}>
              <h2>3. Evidence &amp; Accuracy Standards</h2>
              <p>
                Our medical writers and clinician reviewers rely on peer-reviewed medical literature, national and international clinical practice guidelines (including AHA, ACC, NCCN, NICE, ICMR, and specialty society advisories), and Narayana Health&apos;s own clinical governance protocols. Statistics, recovery timelines, and diagnostic ranges are cross-checked for accuracy and presented transparently.
              </p>
            </section>

            <section className={styles.section}>
              <h2>4. Ongoing Updates &amp; Review Dates</h2>
              <p>
                Medicine evolves continuously. Every reviewed page displays its <strong>Last reviewed</strong> date at the bottom of the clinical guide. Pages are scheduled for periodic re-evaluation — and updated sooner whenever major clinical guidelines, surgical technologies, or safety recommendations change.
              </p>
            </section>

            <section className={styles.section}>
              <h2>5. Editorial Independence, Disclosures &amp; Corrections</h2>
              <p>
                Clinical education on Narayana Health is independent of third-party commercial sponsorship. Any clinician disclosures or editorial preview notices are clearly stated within the page&apos;s medical review block. If you spot an inaccuracy or outdated reference, please write to our editorial team through our{" "}
                <Link href="/contact-us" className={styles.inlineLink}>
                  Contact Us
                </Link>{" "}
                page so we can review and update it promptly.
              </p>
            </section>

            <section className={styles.section}>
              <h2>6. Medical Disclaimer</h2>
              <p>
                Information published on this website is intended for general educational purposes and does not constitute a medical diagnosis, prescription, or individualized treatment plan. Always consult a qualified doctor regarding any medical condition or symptoms. For urgent medical assistance in India, call our 24×7 helpline at{" "}
                <a href={NH_HELPLINE.href} className={styles.inlineLink}>
                  {NH_HELPLINE.number}
                </a>{" "}
                or visit your nearest emergency department immediately.
              </p>
            </section>
          </article>

          <MedicallyReviewedBand
            template="cmd"
            reviewer={GROUP_CMD_REVIEWER}
            lastReviewed="15 November 2026"
            reviewProcessLabel="Contact our editorial desk"
            reviewProcessHref="/contact-us"
            theme="light"
            fluid
          />
        </div>
      </div>
    </main>
  );
}
