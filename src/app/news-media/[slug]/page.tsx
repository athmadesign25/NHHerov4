import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getNewsArticleBySlug } from "../newsArticles";
import { formatDate } from "../MediaTile";
import styles from "./NewsArticle.module.css";

// Newsroom availability follows the current calendar day.
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getNewsArticleBySlug(slug);
  if (!article) {
    return { title: "News & Media | Narayana Health" };
  }
  return {
    title: `${article.title} | Media & News | Narayana Health`,
    description: article.lead,
  };
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getNewsArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const metaParts = [
    article.kind,
    article.date ? formatDate(article.date) : null,
    article.source,
  ].filter(Boolean);

  return (
    <main className={styles.page} data-nav-theme="light">
      <div className={styles.container}>
        <article className={styles.article}>
          <Breadcrumbs
            theme="light"
            className={styles.breadcrumbs}
            items={[
              { label: "Home", href: "/" },
              { label: "Media and News", href: "/news-media" },
              { label: article.title },
            ]}
          />

          <p className={styles.meta}>{metaParts.join(" · ")}</p>
          <h1 className={styles.title}>{article.title}</h1>
          <p className={styles.lead}>{article.lead}</p>

          {article.image && (
            <figure className={styles.figure}>
              <div className={styles.imageFrame}>
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 760px"
                  className={styles.image}
                />
              </div>
              {article.imageCaption && (
                <figcaption className={styles.caption}>{article.imageCaption}</figcaption>
              )}
            </figure>
          )}

          <div className={styles.body}>
            {article.sections.map((section, idx) => (
              <section key={idx} className={styles.section}>
                {section.heading && <h2>{section.heading}</h2>}
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </section>
            ))}
          </div>

          <footer className={styles.footer}>
            <Link href="/news-media" className={styles.backLink}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Media and News</span>
            </Link>
            {article.externalHref && (
              <a
                href={article.externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.sourceLink}
              >
                <span>Original publication</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </footer>
        </article>
      </div>
    </main>
  );
}
