import { ChevronRight, Layers3, TestTubes } from "lucide-react";
import type { HealthCatalogueType } from "@/lib/healthCatalogueEntry";
import type { healthDirectory } from "./healthDirectory";
import styles from "./HealthBrowseDirectory.module.css";

interface Props {
  showPaths: boolean;
  directory: ReturnType<typeof healthDirectory>;
  type?: HealthCatalogueType;
  focus: string;
  resultsId: string;
  searching: boolean;
  onBrowse: (type: HealthCatalogueType, focus?: string) => void;
}

export default function HealthBrowseDirectory({ showPaths, directory, type, focus, resultsId, searching, onBrowse }: Props) {
  const { tests, packages, topics, examples, letters } = directory;
  const featuredTopics = [...topics].sort((a, b) => Number(b.id === "heart") - Number(a.id === "heart")).slice(0, 2);
  function openExample(kind: HealthCatalogueType, key: string) {
    onBrowse(kind, key);
    requestAnimationFrame(() => {
      const results = document.getElementById(resultsId);
      if (!results) return;
      results.focus({ preventScroll: true });
      const firstCard = results.querySelector("article");
      if (firstCard && firstCard.getBoundingClientRect().bottom > window.innerHeight) {
        results.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
    });
  }

  return <div className={styles.directory}>
    {showPaths && <nav className={styles.paths} aria-label="Browse packages and tests at this centre">
      {(["test", "package"] as const).map(kind => {
        const lab = kind === "test";
        const count = lab ? tests.length : packages.length;
        const Icon = lab ? TestTubes : Layers3;
        const title = lab ? "Lab tests A–Z" : "Health packages by focus";
        const shortcuts = lab ? examples.map(item => ({ label: item.name, key: "item:" + item.id }))
          : featuredTopics.map(topic => ({ label: topic.label, key: topic.id }));
        return <div key={kind} className={styles.path} data-kind={kind} data-current={type === kind || undefined}>
          <button type="button" className={styles.pathButton} aria-controls={resultsId} aria-pressed={type === kind}
            onClick={() => onBrowse(kind)}>
            <span className={styles.symbol}><Icon aria-hidden /></span>
            <span className={styles.title}>{title}</span><span className={styles.count}>{count}</span><ChevronRight className={styles.arrow} aria-hidden />
          </button>
          {shortcuts.length > 0 && <div className={styles.examples}>{shortcuts.map(example =>
            <button type="button" key={example.key} title={example.label} aria-controls={resultsId}
              aria-pressed={type === kind && focus === example.key} onClick={() => openExample(kind, example.key)}>{example.label}</button>)}</div>}
        </div>;
      })}
    </nav>}
    {type && !searching && (type === "test" ? tests.length > 0 : packages.length > 0) && <div className={styles.index} role="group"
      aria-label={type === "test" ? "Filter lab tests by initial" : "Filter packages by health focus"}>
      {[{ key: "All", label: type === "test" ? "All tests" : "All packages" }, ...(type === "test"
        ? letters.map(letter => ({ key: "letter:" + letter, label: letter }))
        : topics.map(topic => ({ key: topic.id, label: topic.label })))].map(option =>
          <button key={option.key} type="button" aria-pressed={focus === option.key} aria-controls={resultsId}
            aria-label={option.label === "#" ? "Tests beginning with a number or symbol" : undefined}
            onClick={() => onBrowse(type, option.key)}>{option.label}</button>)}
    </div>}
  </div>;
}
