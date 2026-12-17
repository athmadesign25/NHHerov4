import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import InsightDirectory from "../InsightDirectory";
import type { JournalCard } from "./catalogue";

export default function JournalDirectory({ cards, preview }: { cards: JournalCard[]; preview: boolean }) {
  return (
    <InsightDirectory collection="journals" cards={cards} preview={preview}>
      <div>
        <h2>How to read a clinical journal</h2>
        <p>Start with the question that brought you here. You may be weighing two ways to replace a knee, wondering what a test result means or planning for life after heart surgery. Each journal looks at one clinical question and explains how researchers and care teams have approached it.</p>
        <p>The key takeaways give you a quick overview. The plain-language summary explains unfamiliar terms so you can follow the discussion with your family. For a closer look, use the index to jump to the clinical context, the treatment options or the evidence behind them.</p>
        <p>When you read about a new technology, look at what researchers compared it with and who took part in the study. A test result, the time it takes to return to work and how someone feels a year later are different ways of measuring progress. Think about which outcome matters most to you.</p>
        <p>Check the references to read the original studies and guidance. The dates on each journal show when the article was written and updated. Patient stories offer a personal view of treatment and recovery. Your own experience may differ, even with the same diagnosis.</p>
        <p>Before a consultation, write down the part you want to understand better and bring any relevant reports. Ask your doctor how the research applies to your health, which alternatives are available and what you can expect after treatment.</p>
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
