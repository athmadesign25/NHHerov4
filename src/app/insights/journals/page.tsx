import type { Metadata } from "next";
import { journals } from "@/data/journals";
import { journalCards, journalUrl } from "./catalogue";
import JournalDirectory from "./JournalDirectory";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const page = Number(params.page ?? 1);
  const filtered = Object.keys(params).some(key => key !== "page");
  const index = !filtered && page === 1 && journals.some(item => item.status === "published" && !item.noIndex);
  return {
    title: "Clinical Journals | Narayana Health",
    description: "Explore clinical research, medical innovations and expert perspectives across Narayana Health specialities, conditions and procedures.",
    alternates: { canonical: page > 1 && Number.isInteger(page) ? `${journalUrl}?page=${page}` : journalUrl },
    robots: { index, follow: true },
  };
}

export default async function JournalListing({ searchParams }: Props) {
  await searchParams;
  return <JournalDirectory cards={journalCards()} preview={journals.some(item => item.status === "sample")} />;
}
