import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { patientStories } from "@/data/patientStories";
import InsightDirectory from "../InsightDirectory";
import { storyBreadcrumbs, storyCards, storyUrl } from "./catalogue";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const preview = patientStories.some(story => story.status === "sample");

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const page = Number(params.page ?? 1);
  const filtered = Object.keys(params).some(key => key !== "page");
  return {
    title: "Patient Stories | Narayana Health",
    description: "Read and watch patient stories from Narayana Health. Search by keyword or browse stories from A to Z to learn about treatment and recovery.",
    alternates: { canonical: !filtered && page > 1 && Number.isInteger(page) ? `${storyUrl}?page=${page}` : storyUrl },
    robots: { index: !preview && !filtered && page === 1, follow: true },
  };
}

export default async function PatientStoryListing({ searchParams }: Props) {
  await searchParams;
  return (
    <InsightDirectory cards={storyCards()} collection="patient-stories" preview={preview}>
      <script type="application/ld+json">{JSON.stringify(storyBreadcrumbs()).replace(/</g, "\\u003c")}</script>
      <div>
        <h2>What recovery looks like in everyday life</h2>
        <p>For one person, the first sign of progress is climbing the stairs to a terrace garden. For someone else, it might be walking to the park, getting through a doorway or sitting down to a meal with family. These stories follow the moments patients and families remember long after a hospital visit.</p>
        <p>Search for a word or phrase that matters to you, like “knee pain” or “walking”. If you remember how a story’s title begins, choose its first letter in A–Z. Each card gives you a glimpse of the story before you open it.</p>
        <p>Where a video is available, you can watch it with captions. The written story starts with the challenge that brought the patient to the hospital. It explains how the team reached a diagnosis, what the patient wanted to be able to do again and why they chose a particular approach.</p>
        <p>Follow the timeline to see which milestones happened in hospital and which came weeks later at home. The doctor’s perspective explains the thinking behind the plan. The patient’s account describes what it felt like to live through those changes.</p>
        <p>If a story raises a question about your own care, write it down for your next appointment. You might want to ask how much help you would need at home, what happens at a follow-up visit or how your team would measure progress. Every person’s circumstances are different. The experience described in a story cannot predict your own outcome.</p>
      </div>
      <nav aria-label="Explore related care">
        <h3>Explore care at Narayana Health</h3>
        <Link href="/insights/journals">Clinical journals <ArrowUpRight /></Link>
        <Link href="/insights/case-studies">Case studies <ArrowUpRight /></Link>
        <Link href="/procedures">Procedures and treatments <ArrowUpRight /></Link>
        <Link href="/centre-of-excellence">Centres of excellence <ArrowUpRight /></Link>
        <Link href="/hospitals-clinics">Hospitals and clinics <ArrowUpRight /></Link>
        <Link href="/doctors">Find a doctor <ArrowUpRight /></Link>
      </nav>
    </InsightDirectory>
  );
}
