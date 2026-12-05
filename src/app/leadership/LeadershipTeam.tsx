"use client";

import LibrarySubFilterTabs from "@/components/ui/LibrarySubFilterTabs";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { board, management, type Leader } from "./leaders";
import LeaderProfile from "./LeaderProfile";
import styles from "./Leadership.module.css";

const teams = { "Board of directors": board, Management: management };

export default function LeadershipTeam() {
  const [group, setGroup] = useState<keyof typeof teams>("Board of directors");
  const [selected, setSelected] = useState<Leader | null>(null);

  return (
    <section id="team" className={styles.team} aria-labelledby="team-title">
      <h2 id="team-title"><TextSweepEffect words={["The team behind our mission"]} finalColor="var(--color-text)" /></h2>
      <LibrarySubFilterTabs className={styles.teamSwitcher} ariaLabel="Leadership team" controls="leader-grid"
        tabs={[{ id: "Board of directors", label: "Board of directors" }, { id: "Management", label: "Management" }]}
        activeTab={group} onTabChange={setGroup} allowDeselect={false} />
      <div id="leader-grid" className={styles.grid} key={group}>
        {teams[group].map(person => (
          <article className={styles.card} key={person.id}>
            <Image src={`/images/leadership/portraits/${person.id}.webp`} alt="" fill sizes="(max-width: 640px) 95vw, (max-width: 1023px) 46vw, 32vw" />
            <div className={styles.cardCopy}>
              <div className={styles.cardDetails}>
                <div className={styles.cardText}>
                  <div className={styles.identity}>
                    <h3>{person.name}</h3>
                    <p>{person.role}</p>
                  </div>
                  <ul className={styles.reveal}>
                    {person.highlights.map(point => <li key={point}>{point}</li>)}
                  </ul>
                </div>
              </div>
              <button type="button" className={styles.profileAction} aria-label={`View profile of ${person.name}`} aria-haspopup="dialog" onClick={() => setSelected(person)}>
                <span className={styles.restAction} aria-hidden>View profile <ArrowUpRight size={16} /></span>
                <span className={styles.hoverAction} aria-hidden>View profile</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      {selected && <LeaderProfile person={selected} onDismiss={() => setSelected(null)} />}
    </section>
  );
}
