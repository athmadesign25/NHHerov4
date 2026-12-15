import SpecialityFAQ from "@/features/clinical-library/components/ui/SpecialityFAQ";

interface Props {
  items: readonly { question: string; answer: string }[];
  idPrefix: string;
}

/** One FAQ treatment shared with procedure pages throughout doctor booking. */
export default function DoctorFAQAccordion({ items, idPrefix }: Props) {
  return <SpecialityFAQ faqs={[...items]} theme="light" fluid idPrefix={idPrefix} />;
}
