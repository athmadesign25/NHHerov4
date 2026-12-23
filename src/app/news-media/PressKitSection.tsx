import Image from "next/image";
import { Film, Mail, Shapes } from "lucide-react";
import btn from "@/components/ui/SectionButton.module.css";
import styles from "./PressKitSection.module.css";

const MEDIA_CONTACTS = [
  {
    name: "Abhishek Misra",
    role: "Corporate Communications",
    email: "abhishek.misra@narayanahealth.org",
  },
  {
    name: "Debalina Bhaumik",
    role: "Corporate Communications",
    email: "debalina.bhaumik@narayanahealth.org",
  },
] as const;

const PRESS_MAILTO_BASE = `mailto:${MEDIA_CONTACTS.map((c) => c.email).join(",")}`;

export default function PressKitSection() {
  return (
    <section
      id="press-kit"
      aria-labelledby="press-kit-heading"
      className={styles.section}
      data-nav-theme="light"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Press Kit</span>
          <h2 id="press-kit-heading" className={styles.title}>
            Brand assets &amp; media contacts
          </h2>
          <p className={styles.subtitle}>
            Official Narayana Health brand files, corporate film access, and Corporate Communications contacts for journalists and partners.
          </p>
        </header>

        <div className={styles.grid}>
          {/* 1. Brand Video */}
          <article className={styles.card}>
            <div className={styles.cardHead}>
              <span className={styles.iconTile} aria-hidden="true">
                <Film size={20} />
              </span>
              <span className={styles.formatPill}>HD · On request</span>
            </div>
            <h3 className={styles.cardTitle}>Brand Video</h3>
            <p className={styles.cardBody}>
              A concise overview of Narayana Health’s clinical mission, national hospital network, and patient care impact — available in broadcast HD format.
            </p>
            <div className={styles.actions}>
              <a
                href={`${PRESS_MAILTO_BASE}?subject=${encodeURIComponent("Press Kit Request — Narayana Health Brand Video (HD)")}`}
                className={`${btn.button} ${btn.sm}`}
              >
                Request HD Video
              </a>
            </div>
          </article>

          {/* 2. Brand Logo */}
          <article className={styles.card}>
            <div className={styles.cardHead}>
              <span className={styles.iconTile} aria-hidden="true">
                <Shapes size={20} />
              </span>
              <span className={styles.formatPill}>JPEG · PNG · SVG · EPS</span>
            </div>
            <h3 className={styles.cardTitle}>Brand Logo</h3>
            <div className={styles.logoPreview}>
              <Image
                src="/NH-logo.svg"
                alt="Narayana Health official logo"
                width={148}
                height={38}
              />
            </div>
            <p className={styles.cardBody}>
              Download the official Narayana Health vector logo directly, or request the full press logo kit with print EPS and dark-surface variants.
            </p>
            <div className={styles.actions}>
              <a
                href="/NH-logo.svg"
                download="Narayana-Health-Logo.svg"
                className={`${btn.button} ${btn.sm}`}
              >
                Download SVG Logo
              </a>
              <a
                href={`${PRESS_MAILTO_BASE}?subject=${encodeURIComponent("Press Kit Request — Narayana Health Full Logo Pack (JPEG, PNG, SVG, EPS)")}`}
                className={styles.inlineLink}
              >
                Request full logo pack
              </a>
            </div>
          </article>

          {/* 3. Media Contact */}
          <article className={styles.card}>
            <div className={styles.cardHead}>
              <span className={styles.iconTile} aria-hidden="true">
                <Mail size={20} />
              </span>
              <span className={styles.formatPill}>Corporate Communications</span>
            </div>
            <h3 className={styles.cardTitle}>Media Contact</h3>
            <p className={styles.cardBody}>
              Reach our Corporate Communications team for press releases, spokesperson interviews, or high-resolution press assets.
            </p>
            <ul className={styles.contactList}>
              {MEDIA_CONTACTS.map((contact) => (
                <li key={contact.email} className={styles.contactItem}>
                  <span className={styles.contactName}>{contact.name}</span>
                  <a href={`mailto:${contact.email}`} className={styles.contactEmail}>
                    {contact.email}
                  </a>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
