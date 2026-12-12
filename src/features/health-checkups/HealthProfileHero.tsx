import type { ReactNode } from "react";
import ProfileHero from "@/components/ui/profile/ProfileHero";
import ProfileShare from "@/components/ui/profile/ProfileShare";
import hero from "@/components/ui/profile/ProfileHero.module.css";
import layout from "@/components/ui/profile/ProfilePage.module.css";
import actions from "@/components/ui/profile/ProfileHeroAction.module.css";
import styles from "./HealthProfileHero.module.css";

interface Props {
  name: string;
  kind: string;
  subtitle?: string;
  image?: string;
  facility: string;
  city: string;
  browseHref: string;
  shareHref: string;
  facts: { label: string; value: string }[];
  action: ReactNode;
  price: ReactNode;
  onNavigate: (keyboard: boolean) => void;
}

export default function HealthProfileHero({ name, kind, subtitle, image, facility, city, browseHref, shareHref, facts, action, price, onNavigate }: Props) {
  return <ProfileHero title={name} headingId="health-profile-name" image={image}
    breadcrumbs={[{ label: "Home", href: "/" }, { label: "Health checkups & tests", href: browseHref }, { label: name }]}
    share={<ProfileShare title={name} profileUrl={shareHref} className={layout.heroShare} />}
    action={<div className={`${actions.actions} ${styles.action}`} data-profile-hero-action>{price}{action}</div>}>
    <p className={styles.subtitle}>{[kind, subtitle].filter(Boolean).join(" · ")}</p>
    <div className={hero.credentials}>
      <a href="#where-to-book" className={styles.facility} onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate(event.detail === 0);
      }}>{facility}{city && !facility.toLowerCase().includes(city.toLowerCase()) && ` · ${city}`}</a>
      {facts.length > 0 && <dl className={styles.facts}>{facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>}
    </div>
  </ProfileHero>;
}
