import Image from "next/image";
import { History, Pill } from "lucide-react";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import circles from "@/components/ui/OrganSystemChipsCarousel.module.css";
import { type HEALTH_CATEGORIES, type HealthCategory } from "../healthCardContent";
import listing from "./HealthListing3.module.css";
import styles from "./HealthQuickFilters.module.css";

const artwork: Record<Exclude<HealthCategory, "all" | "vitamins">, string> = {
  general: "/Specialities icons/General Medicine.svg",
  women: "/Specialities icons/Gynaecology.svg",
  men: "/Health Checkup/Men's health.png",
  senior: "/Health Checkup/Senior Citizen.png",
  diabetes: "/Specialities icons/Diabetology.svg",
  heart: "/Specialities icons/Cardiology.svg",
  thyroid: "/Specialities icons/Thyroid.svg",
  kidney: "/Specialities icons/Nephrology.svg",
};

interface Props {
  id: string;
  categories: readonly (typeof HEALTH_CATEGORIES)[number][];
  active: string;
  hasHistory: boolean;
  onChange: (category: string) => void;
}

export default function HealthQuickFilters({ id, categories, active, hasHistory, onChange }: Props) {
  const options = [
    { id: "All", label: "All", visual: <span className={circles.cleanAllDotGrid}><span /><span /><span /><span /></span> },
    ...(hasHistory ? [{ id: "booked", label: "Booked before", visual: <History /> }] : []),
    ...categories.filter(category => category.id !== "all").map(({ id, label }) => ({
      id, label, visual: id === "vitamins" ? <Pill /> :
        <Image src={artwork[id]} alt="" width={34} height={34} className={circles.bubbleImg} draggable={false} />,
    })),
  ];

  return <section className={styles.rail} aria-labelledby={id + "-heading"}>
    <HorizontalMediaRail id={id} labelledBy={id + "-heading"} itemLabel="health categories"
      heading={<h2 id={id + "-heading"} className={listing.srOnly}>Filter by health focus</h2>}>
      {options.map(option => {
        const selected = option.id === active;
        return <button key={option.id} type="button" aria-pressed={selected}
          className={selected ? circles.bubbleBtn + " " + circles.bubbleBtnActive : circles.bubbleBtn}
          onClick={() => onChange(selected ? "All" : option.id)}>
          <span className={circles.bubbleImgWrap} aria-hidden="true">{option.visual}</span>
          <span className={circles.bubbleLabel}>{option.label}</span>
        </button>;
      })}
    </HorizontalMediaRail>
  </section>;
}
