"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Phone, X } from "lucide-react";
import FacilityHeading from "./FacilityHeading";
import type { FacilityProfile } from "./profileTypes";
import styles from "./FacilityProfile.module.css";

type Package = FacilityProfile["packages"][number] & { detailUrl?: string };
export default function FacilityPackages({ packages, phone, name }: { packages: Package[]; phone: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Package>();
  const call = `tel:${phone.replace(/[^+\d]/g, "")}`;
  return <section id="packages" className={`${styles.section} ${styles.faqPadded}`}>
    <FacilityHeading centered description={`Preventive health checkups and screening packages offered at ${name}.`}>Curated health packages</FacilityHeading>
    <div className={styles.grid}>{packages.map(pkg => <article className={styles.photoCard} key={pkg.code || pkg.title}>
      <Image src={pkg.image} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 31vw" />
      <div className={styles.cardScrim} />
      <div className={styles.cardCopy}><h3>{pkg.title}</h3>
        <p className={styles.packageDescription}>{pkg.description}</p>
        <div className={styles.cardSlot}>
          <span className={styles.cardRest}>Health checkup</span>
          <div className={styles.packageActions}>
            <a className={styles.enquireButton} href={call}>Call to enquire</a>
            {pkg.detailUrl ? <a href={pkg.detailUrl}>View details</a>
              : <button onClick={() => { setSelected(pkg); dialog.current?.showModal(); }}>View details</button>}
          </div>
        </div>
      </div>
    </article>)}</div>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="package-title" onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      {selected && <div>
        <button className={styles.close} aria-label="Close package details" onClick={() => dialog.current?.close()}><X /></button>
        <span>{name}</span><h3 id="package-title">{selected.title}</h3><p>{selected.description}</p>
        {selected.code && <p>Package code <strong>{selected.code}</strong></p>}
        <a className={styles.primaryButton} href={call}><Phone size={16} /> Enquire about this package</a>
      </div>}
    </dialog>
  </section>;
}
