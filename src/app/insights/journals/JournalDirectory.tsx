import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import InsightDirectory from "../InsightDirectory";
import type { JournalCard } from "./catalogue";

export default function JournalDirectory({ cards, preview }: { cards: JournalCard[]; preview: boolean }) {
  return (
    <InsightDirectory collection="journals" cards={cards} preview={preview}>
      <div>
        <h2>Using the clinical journals</h2>
        <p>Search by topic or author, filter by speciality, or browse titles A–Z. Each article opens with the key findings, followed by the clinical context and current approaches to care.</p>
        <p>Use the section index to compare patient selection criteria, outcomes and evidence. The references link to the original studies and clinical guidance. A plain-language summary can help you discuss the findings with patients and families.</p>
      </div>
      <nav aria-label="Related clinical services">
        <h3>Explore care at Narayana Health</h3>
        <Link href="/centre-of-excellence/orthopaedics">Orthopaedics & joint replacement <ArrowUpRight /></Link>
        <Link href="/procedures/knee-replacement-surgery">Knee replacement surgery <ArrowUpRight /></Link>
        <Link href="/centre-of-excellence/cardiology">Cardiology & cardiac surgery <ArrowUpRight /></Link>
        <Link href="/procedures/cardiac-rehabilitation-therapy">Cardiac rehabilitation <ArrowUpRight /></Link>
        <Link href="/centre-of-excellence">All centres of excellence <ArrowUpRight /></Link>
      </nav>
    </InsightDirectory>
  );
}
