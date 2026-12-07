import type { Metadata } from "next";
import Link from "next/link";
import { buttonGroups } from "./ButtonExamples";
import MeasuredPreview from "./MeasuredPreview";
import MergeBoard from "./MergeBoard";
import { keepDistinct, proposals } from "./mergeProposals";
import styles from "./ButtonAudit.module.css";

export const metadata: Metadata = {
  title: "Button inventory",
  robots: { index: false, follow: false },
};

// Components with their own <button> styling that the inventory does not sample yet.
const unsampled = [
  "Health checkups: cart dock, checkout, type toggle, catalogue tabs",
  "Booking flow: BookingActionBar, member picker, patient row",
  "Doctor, hospital and editorial mega menus",
  "GlobalPulseFAB, FloatingTOC, GuideFeedbackWidget",
  "Date, birth-date and country-code pickers",
];

export default function ButtonAuditPage() {
  return (
    <div className={styles.page} id="button-inventory">
      <header className={styles.header}>
        <div className={styles.intro}>
          <h1>Button inventory</h1>
          <p>Live samples from <code>UI-optimised</code>, each measured in your browser. Start with the merge proposals, then use the inventory below to see every style in its family.</p>
        </div>
        <a className={styles.planLink} href="#merge">Merge proposals <span aria-hidden="true">↓</span></a>
      </header>

      <nav className={styles.jumpLinks} aria-label="Button families">
        <a href="#merge">Merge proposals</a>
        {buttonGroups.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
      </nav>

      <section className={styles.section} id="merge" aria-labelledby="merge-title">
        <div className={styles.sectionHeading}>
          <h2 id="merge-title">Merge proposals</h2>
          <p>Each group shows the styles that could become one component, side by side, with the props each would take. Pick Merge, Keep separate or Discuss on every group. Your choices are saved in this browser, and Copy decisions puts them on your clipboard.</p>
        </div>
        <MergeBoard proposals={proposals} keepDistinct={keepDistinct} />
        <aside className={styles.unsampled} aria-labelledby="unsampled-title">
          <h3 id="unsampled-title">Not sampled yet</h3>
          <p>These also style their own buttons and should be checked before a merge is final:</p>
          <ul>{unsampled.map(item => <li key={item}>{item}</li>)}</ul>
        </aside>
      </section>

      {buttonGroups.map(({ id, title, scope, pages, examples }) => (
        <section className={styles.section} id={id} key={id} aria-labelledby={`${id}-title`}>
          <div className={styles.sectionHeading}>
            <h2 id={`${id}-title`}>{title}</h2>
            <p>{scope}</p>
            <ul className={styles.references}>
              {pages.map(([label, href]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}
            </ul>
          </div>
          <div className={styles.grid}>
            {examples.map(({ name, source, control, surface }) => (
              <article className={styles.sample} key={name} data-sample={source}>
                <MeasuredPreview surface={surface ?? "light"}>{control}</MeasuredPreview>
                <div className={styles.caption}>
                  <h3>{name}</h3>
                  <code>{source}</code>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <a className={styles.backLink} href="#button-inventory">Back to top <span aria-hidden="true">↑</span></a>
    </div>
  );
}
