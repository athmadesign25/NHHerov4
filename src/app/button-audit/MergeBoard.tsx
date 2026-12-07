"use client";

import { useCallback, useEffect, useState } from "react";
import MeasuredPreview, { type Spec } from "./MeasuredPreview";
import type { Confidence, Distinct, Proposal, Status } from "./mergeProposals";
import styles from "./ButtonAudit.module.css";

type Decision = "merge" | "keep" | "discuss";
const STORAGE_KEY = "nh-button-audit-decisions";
const CHOICES: [Decision, string][] = [["merge", "Merge"], ["keep", "Keep separate"], ["discuss", "Discuss"]];
const CONFIDENCE: Record<Confidence, string> = {
  identical: "Identical geometry",
  near: "Near-identical",
  call: "Design call",
};
const STATUS: Record<Exclude<Status, "open">, string> = {
  merged: "Merged in code",
  shared: "Already one component",
  deferred: "Deferred",
};

function Cluster({ proposal, decision, onDecide }: {
  proposal: Proposal;
  decision?: Decision;
  onDecide: (decision: Decision) => void;
}) {
  const [anchor, setAnchor] = useState<Spec | null>(null);
  const { id, title, target, confidence, status, decision: given, why, changes, members } = proposal;

  return (
    <article className={styles.cluster} id={`merge-${id}`} aria-labelledby={`merge-${id}-title`}
      data-status={status} data-decision={status === "open" ? decision : undefined}>
      <header className={styles.clusterHeader}>
        <div>
          <span className={styles.confidence} data-confidence={confidence}>{CONFIDENCE[confidence]}</span>
          {status !== "open" && <span className={styles.status} data-status={status}>{STATUS[status]}</span>}
          <h3 id={`merge-${id}-title`}>{title}</h3>
          <p className={styles.target}><span>{members.length} → 1</span><code>{target}</code></p>
          {given && <p className={styles.given}><strong>Your call:</strong> {given}</p>}
          <p>{why}</p>
        </div>
        {status === "open" && <div className={styles.decision} role="radiogroup" aria-label={`Decision for ${title}`}>
          {CHOICES.map(([value, label]) => (
            <button key={value} type="button" role="radio" aria-checked={decision === value} data-choice={value} onClick={() => onDecide(value)}>
              {label}
            </button>
          ))}
        </div>}
      </header>

      <ul className={styles.changes} aria-label={status === "merged" ? "What changed" : "What changes on merge"}>
        {changes.map(change => <li key={change}>{change}</li>)}
      </ul>

      <div className={styles.memberGrid}>
        {members.map(({ name, source, surface, control, props }, index) => (
          <figure className={styles.sample} key={name}>
            <MeasuredPreview surface={surface} compare={index === 0 ? null : anchor} onMeasure={index === 0 ? setAnchor : undefined}>
              {control}
            </MeasuredPreview>
            <figcaption className={styles.caption}>
              <h4>{index === 0 && <span className={styles.anchorTag}>Reference</span>}{name}</h4>
              <code className={styles.props}>{props}</code>
              <code>{source}</code>
            </figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}

export default function MergeBoard({ proposals, keepDistinct }: { proposals: Proposal[]; keepDistinct: Distinct[] }) {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      // Hydrate saved decisions after mount; reading storage during render would mismatch the server HTML.
      if (saved) setDecisions(JSON.parse(saved));
    } catch { /* Storage unavailable or malformed: start fresh. */ }
  }, []);

  const decide = useCallback((id: string, decision: Decision) => {
    setDecisions(current => {
      const next = { ...current, [id]: decision };
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Non-critical. */ }
      return next;
    });
  }, []);

  const open = proposals.filter(({ status }) => status === "open");
  const counts = CHOICES.map(([value, label]) => [label, open.filter(({ id }) => decisions[id] === value).length] as const);
  const done = proposals.filter(({ status }) => status === "merged" || status === "shared").length;
  const before = proposals.reduce((sum, { members }) => sum + members.length, 0);
  const after = proposals.reduce((sum, { id, status, members }) =>
    sum + (status === "merged" || status === "shared" || decisions[id] === "merge" ? 1 : members.length), 0);

  const copy = async () => {
    const lines = proposals.map(({ id, title, target, status }) =>
      `- ${title} → ${target}: ${status === "open" ? decisions[id] ?? "undecided" : STATUS[status]}`);
    try {
      await navigator.clipboard.writeText(`Button merge decisions\n${lines.join("\n")}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* Clipboard blocked; the list stays on screen. */ }
  };

  return <>
    <div className={styles.legend}>
      <p><strong>How to read this.</strong> Each card renders the live control and measures it in your browser. Values that differ from the reference are flagged. On merged groups, only colour (the variant) should still differ.</p>
      <dl>
        <div><dt><span data-diff="geometry">red</span></dt><dd>Geometry (height, radius, padding, type) that changes on merge.</dd></div>
        <div><dt><span data-diff="variant">blue</span></dt><dd>Colour only. Becomes a variant prop; nothing is lost.</dd></div>
      </dl>
    </div>

    <div className={styles.tally} aria-live="polite">
      <p><strong>{before}</strong> styles in these groups → <strong>{after}</strong> after your merges</p>
      <p>Done: {done} · Deferred: {proposals.filter(({ status }) => status === "deferred").length} · Open: {open.length} ({counts.map(([label, count]) => `${label} ${count}`).join(", ")}, undecided {open.filter(({ id }) => !decisions[id]).length})</p>
      <button type="button" className={styles.planLink} onClick={copy}>{copied ? "Copied" : "Copy decisions"}</button>
    </div>

    {proposals.map(proposal => (
      <Cluster key={proposal.id} proposal={proposal} decision={decisions[proposal.id]} onDecide={decision => decide(proposal.id, decision)} />
    ))}

    <article className={styles.cluster} id="merge-keep" aria-labelledby="merge-keep-title">
      <header className={styles.clusterHeader}>
        <div>
          <span className={styles.confidence} data-confidence="keep">Keep distinct</span>
          <h3 id="merge-keep-title">Not merged: these carry a different job</h3>
          <p>None of the merges above touch these. Each has its own interaction or role.</p>
        </div>
      </header>
      <div className={styles.memberGrid}>
        {keepDistinct.map(({ name, source, surface, control, reason }) => (
          <figure className={styles.sample} key={name}>
            <MeasuredPreview surface={surface}>{control}</MeasuredPreview>
            <figcaption className={styles.caption}>
              <h4>{name}</h4>
              <p className={styles.reason}>{reason}</p>
              <code>{source}</code>
            </figcaption>
          </figure>
        ))}
      </div>
    </article>
  </>;
}
