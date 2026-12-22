import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { caseStudies } from "@/data/caseStudies";
import InsightDirectory from "../InsightDirectory";
import { caseCards, caseStudyUrl } from "./catalogue";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const preview = caseStudies.some(study => study.status === "sample");

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const page = Number(params.page ?? 1);
  const filtered = Object.keys(params).some(key => key !== "page");
  return {
    title: "Clinical Case Studies | Narayana Health",
    description: "Browse Narayana Health case studies by speciality, condition or procedure. Follow clinical decisions, treatment timelines and recovery.",
    alternates: { canonical: page > 1 && Number.isInteger(page) ? `${caseStudyUrl}?page=${page}` : caseStudyUrl },
    robots: { index: !preview && !filtered && page === 1, follow: true },
  };
}

export default async function CaseStudyListing({ searchParams }: Props) {
  await searchParams;
  const breadcrumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ["Insights", "/insights"], ["Case Studies", caseStudyUrl]].map(([name, item], index) =>
      ({ "@type": "ListItem", position: index + 1, name, item: new URL(item, caseStudyUrl).href })),
  };
  return (
    <InsightDirectory cards={caseCards()} collection="case-studies" preview={preview}>
      <script type="application/ld+json">{JSON.stringify(breadcrumbs).replace(/</g, "\\u003c")}</script>
      <div>
        <h2>Using the case studies</h2>
        <p>Search by condition, procedure, hospital or specialist. Filter by speciality or browse case titles A–Z. Each overview summarises the presentation, intervention and follow-up period.</p>
        <p>Use the section index to review the investigations and treatment rationale. The timeline connects each intervention to the recorded outcomes. Related journals provide clinical context for the decisions made in each case.</p>
      </div>
      <nav aria-label="Related clinical services">
        <h3>Explore care at Narayana Health</h3>
        <Link href="/insights/journals">Clinical journals <ArrowUpRight /></Link>
        <Link href="/procedures">Procedures and treatments <ArrowUpRight /></Link>
        <Link href="/symptoms">Symptoms <ArrowUpRight /></Link>
        <Link href="/centre-of-excellence">Centres of excellence <ArrowUpRight /></Link>
        <Link href="/doctors">Find a doctor <ArrowUpRight /></Link>
      </nav>
    </InsightDirectory>
  );
}
