import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { newsroom, type MediaStory } from "../media";
import { hasStoryPage, storySlug } from "../storySlug";
import { formatDate } from "../MediaTile";
import detail from "../../careers/[slug]/CareerDetail.module.css";
import academic from "../../academics/[slug]/AcademicDetail.module.css";

type Params = { slug: string };

// The library follows the calendar day in India, so the page is resolved per request.
export const dynamic = "force-dynamic";

// TODO(content): placeholder copy built from the story's own details. Replace with an editorial summary.
const KIND_INTRO: Record<string, string> = {
  Blog: "a health article from the Narayana Health team",
  News: "a news update from Narayana Health",
  "Press coverage": "press coverage of Narayana Health",
  "Press release": "a press release from Narayana Health",
  "Community event": "a community event involving Narayana Health",
  "Community health": "a community health initiative from Narayana Health",
  Award: "an achievement recognised at Narayana Health",
  Podcast: "a podcast episode from Narayana Health",
};

function fillerParagraphs(story: MediaStory & { href: string }) {
  const intro = KIND_INTRO[story.kind] ?? "a story from Narayana Health";
  const host = new URL(story.href).hostname.replace(/^www\./, "");
  const when = story.date ? ` on ${formatDate(story.date)}` : "";
  const isPdf = /\.pdf($|[?#])/i.test(story.href);
  return [
    `"${story.title}" is ${intro}, published by ${story.source}${when}.`,
    `This page gives a short introduction. The full ${isPdf ? "document" : "story"} is hosted on ${host}, and the button below opens it in a new tab so you can read it in full there.`,
    "Looking for more from Narayana Health? You can return to Media and News to browse other stories, films, photographs and community events from our hospitals and clinics.",
  ];
}

function findStory(slug: string): (MediaStory & { href: string }) | undefined {
  const { library, galleries } = newsroom(new Date());
  const all = [...library.map(entry => entry.story), ...galleries.flatMap(gallery => gallery.stories)];
  return all.filter(hasStoryPage).find(story => storySlug(story) === slug);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const story = findStory(slug);
  return { title: story ? `${story.title} | Media and News | Narayana Health` : "Media and News | Narayana Health" };
}

export default async function StoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const story = findStory(slug);
  if (!story) notFound();

  return (
    <main className={detail.page} data-nav-theme="light">
      <div className={detail.container}>
        <div className={detail.topUtilityBar}>
          <Breadcrumbs
            theme="light"
            items={[
              { label: "Home", href: "/" },
              { label: "Media and News", href: "/news-media" },
              { label: story.title },
            ]}
          />
        </div>

        <header className={detail.roleHeader}>
          <h1 className={detail.roleTitle}>
            <TextSweepEffect words={[story.title]} sweepMs={1200} finalColor="var(--color-text)" />
          </h1>
        </header>

        <div className={`${detail.contentGrid} ${academic.singleColumn}`}>
          <div className={detail.mainColumn}>
            <section className={detail.editorialSection}>
              <p className={detail.purposeText}>
                {story.kind}
                {story.date && <time dateTime={story.date}> · {formatDate(story.date)}</time>}
                {story.source && ` · ${story.source}`}
              </p>
              {story.summary && <p className={detail.purposeText}>{story.summary}</p>}
              {fillerParagraphs(story).map((para) => (
                <p key={para} className={detail.purposeText}>{para}</p>
              ))}
            </section>

            <a
              href={story.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${detail.cardPrimaryBtn} ${academic.downloadBtn}`}
            >
              <span>Read story</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
