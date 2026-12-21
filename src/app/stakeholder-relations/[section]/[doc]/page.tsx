import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { STAKEHOLDER_DOCS, STAKEHOLDER_RELATIONS_HERO } from "@/data/stakeholderRelationsData";
import detail from "../../../careers/[slug]/CareerDetail.module.css";
import styles from "../../../academics/[slug]/AcademicDetail.module.css";

type Params = { section: string; doc: string };

const findDoc = (section: string, doc: string) =>
  STAKEHOLDER_DOCS.find((d) => d.sectionId === section && d.slug === doc);

/** "NHL 26th AGM Transcript." reads better as a heading without its trailing full stop. */
const cleanTitle = (name: string) => name.replace(/\.\s*$/, "");

export function generateStaticParams() {
  return STAKEHOLDER_DOCS.map((d) => ({ section: d.sectionId, doc: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { section, doc } = await params;
  const entry = findDoc(section, doc);
  return {
    title: entry
      ? `${cleanTitle(entry.name)} | ${entry.sectionLabel} | Narayana Health`
      : "Stakeholder Relations | Narayana Health",
  };
}

export default async function StakeholderDocPage({ params }: { params: Promise<Params> }) {
  const { section, doc } = await params;
  const entry = findDoc(section, doc);
  if (!entry) notFound();

  const title = cleanTitle(entry.name);
  const sectionHref = `/stakeholder-relations#${entry.sectionId}`;

  return (
    <main className={detail.page} data-nav-theme="light">
      <div className={detail.container}>
        <div className={detail.topUtilityBar}>
          <Breadcrumbs
            theme="light"
            items={[
              { label: "Home", href: "/" },
              { label: STAKEHOLDER_RELATIONS_HERO.title, href: "/stakeholder-relations" },
              { label: entry.sectionLabel, href: sectionHref },
              { label: title },
            ]}
          />
        </div>

        <header className={detail.roleHeader}>
          <h1 className={detail.roleTitle}>
            <TextSweepEffect words={[title]} sweepMs={1200} finalColor="var(--color-text)" />
          </h1>
        </header>

        <div className={`${detail.contentGrid} ${styles.singleColumn}`}>
          <div className={detail.mainColumn}>
            <section className={detail.editorialSection}>
              <p className={detail.purposeText}>
                {entry.sectionLabel} &middot; {entry.year}
                {entry.group ? ` · ${entry.group}` : ""}
              </p>
              <p className={detail.purposeText}>
                This document is published for the investors and stakeholders of Narayana Health. Download the file
                to read it in full.
              </p>
            </section>

            <a
              href={entry.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${detail.cardPrimaryBtn} ${styles.downloadBtn}`}
            >
              <Download aria-hidden="true" />
              <span>Download file</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
