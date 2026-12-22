import Link from "next/link";
import { CalendarDays, Clock3 } from "lucide-react";
import type { JournalContributor } from "@/data/journals";
import InsightHeaderActions from "./InsightHeaderActions";
import styles from "./Reading.module.css";

type Contributor = Pick<JournalContributor, "name" | "profile" | "editorial"> & { credentials?: string };

interface Props {
  authors?: Contributor[];
  credit?: { name: string; subtitle?: string };
  published: string;
  text: string[];
  shareTitle?: string;
  shareSummary?: string;
}

function contributorKey(author: Contributor) {
  return author.profile || author.name.trim().replace(/\s+/g, " ").toLowerCase();
}

function uniqueContributors(authors: Contributor[]) {
  const seen = new Set<string>();
  return authors.filter(author => {
    const key = contributorKey(author);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function authorSchema(authors: JournalContributor[], baseUrl: string) {
  return uniqueContributors(authors).map(author => ({
    "@type": author.editorial ? "Organization" : "Person",
    name: author.name,
    url: author.profile && new URL(author.profile, baseUrl).href,
  }));
}

export function articleDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "short", day: value.length === 10 ? "numeric" : undefined, year: "numeric", timeZone: "UTC",
  }).format(new Date(value));
}

export function readingTime(text: string[]) {
  const minutes = Math.ceil(text.join(" ").trim().split(/\s+/).length / 200);
  return `${minutes} min read`;
}

export default function InsightByline({ authors, credit, published, text, shareTitle, shareSummary }: Props) {
  const hasAuthors = !!authors?.length;
  return (
    <div className={styles.byline}>
      {hasAuthors ? (
        <ul className={styles.authors} aria-label="Authors">
          {uniqueContributors(authors).map(({ name, credentials, editorial, profile }) => (
            <li key={contributorKey({ name, profile })}>
              <strong>{profile ? <Link href={profile}>{name}</Link> : name}</strong>
              {!editorial && credentials && <span>{credentials}</span>}
            </li>
          ))}
        </ul>
      ) : credit ? (
        <div className={styles.creditBlock}>
          <strong>{credit.name}</strong>
          {credit.subtitle && <span>{credit.subtitle}</span>}
        </div>
      ) : null}
      <div className={styles.metaRight}>
        <div className={styles.timing}>
          <time dateTime={published} aria-label={`Published ${articleDate(published)}`}>
            <CalendarDays aria-hidden="true" />{articleDate(published)}
          </time>
          <span><Clock3 aria-hidden="true" />{readingTime(text)}</span>
        </div>
        {shareTitle && <InsightHeaderActions title={shareTitle} summary={shareSummary} />}
      </div>
    </div>
  );
}
