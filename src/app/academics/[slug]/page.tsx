import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Download } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { ACADEMIC_PROGRAMS } from "@/data/academicsData";
import detail from "../../careers/[slug]/CareerDetail.module.css";
import styles from "./AcademicDetail.module.css";

type Params = { slug: string };

export function generateStaticParams() {
  return ACADEMIC_PROGRAMS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const program = ACADEMIC_PROGRAMS.find((p) => p.id === slug);
  return { title: program ? `${program.title} | Academics | Narayana Health` : "Academics | Narayana Health" };
}

export default async function AcademicDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const program = ACADEMIC_PROGRAMS.find((p) => p.id === slug);
  if (!program) notFound();

  return (
    <main className={detail.page} data-nav-theme="light">
      <div className={detail.container}>
        <div className={detail.topUtilityBar}>
          <Breadcrumbs
            theme="light"
            items={[
              { label: "Home", href: "/" },
              { label: "Academics", href: "/academics" },
              { label: program.title },
            ]}
          />
        </div>

        <header className={detail.roleHeader}>
          <h1 className={detail.roleTitle}>
            <TextSweepEffect words={[program.title]} sweepMs={1200} finalColor="var(--color-text)" />
          </h1>
        </header>

        <div className={`${detail.contentGrid} ${styles.singleColumn}`}>
          <div className={detail.mainColumn}>
            <section className={detail.editorialSection}>
              <p className={detail.purposeText}>{program.summary}</p>
              {program.details?.map((para) => (
                <p key={para} className={detail.purposeText}>{para}</p>
              ))}
            </section>

            <section className={detail.editorialSection} aria-labelledby="program-areas-heading">
              <h2 id="program-areas-heading" className={detail.sectionHeading}>
                Areas covered
              </h2>
              <ul className={detail.bulletList}>
                {program.areas.map((area) => (
                  <li key={area} className={detail.bulletItem}>
                    <CheckCircle2 size={17} className={detail.bulletIcon} aria-hidden="true" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </section>

            {program.pdfUrl && (
              <a
                href={program.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${detail.cardPrimaryBtn} ${styles.downloadBtn}`}
              >
                <Download aria-hidden="true" />
                <span>Download file</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
