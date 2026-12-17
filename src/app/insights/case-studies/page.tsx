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
    description: "Browse Narayana Health case studies by organ system, condition or procedure. Follow clinical decisions, treatment timelines and recovery.",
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
        <h2>How to read a case study</h2>
        <p>A case study follows one person through a specific decision about their care. Two people with the same diagnosis may have different treatment options. Previous surgery, other health conditions and what a patient hopes to do again can all affect that decision.</p>
        <p>Search by condition, procedure, hospital or specialist. You can also browse by organ system or the first letter of a case title. Each case opens with a short overview and a summary of the team, hospital and length of follow-up.</p>
        <p>Use the index to go straight to the investigations if you want to understand how the team reached a diagnosis. The clinical challenge and treatment sections explain which options the team considered and why they chose a particular approach.</p>
        <p>The timeline connects the first assessment to treatment and follow-up. Look at when each outcome was recorded. Being able to walk on the ward a day after surgery is a different milestone from managing the stairs at home several weeks later.</p>
        <p>For a broader view, open a related clinical journal to explore the evidence or hear a patient describe their experience in a video. If you recognise something from your own care, note the questions you would like to discuss with your doctor. An individual outcome cannot predict how another patient will respond.</p>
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
