import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import { getDoctorProfileVideos, type DoctorProfileVideo } from "@/features/search/doctorProfileMedia";
import { newsroom } from "@/app/news-media/media";
import { allLeaders, getLeaderBySlug, getRelatedLeaders, type LeaderProfileRecord } from "../leaders";
import LeaderDetailView, { type LeaderArticleCardItem } from "./LeaderDetailView";

const CHAIRMAN_VIDEO_COVERS: Readonly<Record<string, string>> = {
  "ai-WD7atMco": "/images/news-media/radio-interview.webp",
  UtahdIgEOww: "/images/news-media/web-series/a-fathers-question.webp",
  JQvqsjQx3tE: "/images/cardiac/heart_transplant_icu.jpg",
  FUMohmy_cqs: "/images/news-media/podcast-microphone.webp",
  KZsR3_fjUTc: "/images/news-media/web-series/a-high-five.webp",
};

const CHAIRMAN_VIDEO_ORDER = [
  "ai-WD7atMco",
  "UtahdIgEOww",
  "JQvqsjQx3tE",
  "FUMohmy_cqs",
  "KZsR3_fjUTc",
];

export function generateStaticParams() {
  return allLeaders().map((leader) => ({ slug: leader.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const leader = getLeaderBySlug(slug);
  if (!leader) return { title: "Leadership | Narayana Health" };
  return {
    title: `${leader.name} · ${leader.role} | Narayana Health`,
    description: `${leader.name}, ${leader.role} at Narayana Health. ${leader.focus}`,
  };
}

function leaderSearchTokens(leader: LeaderProfileRecord): string[] {
  const cleanName = leader.name
    .replace(/^(Dr|Mr|Ms|Mrs)\.?\s+/i, "")
    .trim();
  const tokens = [cleanName];
  if (leader.id === "dr-devi-prasad-shetty") {
    tokens.push("Devi Shetty");
  }
  return tokens.map((token) => token.toLowerCase());
}

function getLeaderContent(leader: LeaderProfileRecord): {
  videos: DoctorProfileVideo[];
  articles: LeaderArticleCardItem[];
} {
  const tokens = leaderSearchTokens(leader);
  const matchesText = (text: string) => {
    const lower = text.toLowerCase();
    return tokens.some((token) => lower.includes(token));
  };

  const videos: DoctorProfileVideo[] = [];
  const seenVideos = new Set<string>();

  if (leader.id === "dr-devi-prasad-shetty") {
    const { videos: sourceVideos } = getDoctorProfileVideos({ id: "dr-1", speciality: "" });
    const mapped = sourceVideos.map((video) => ({
      ...video,
      thumbnail: CHAIRMAN_VIDEO_COVERS[video.id] ?? video.thumbnail,
    }));
    const byId = new Map(mapped.map((v) => [v.id, v]));
    for (const id of CHAIRMAN_VIDEO_ORDER) {
      const found = byId.get(id);
      if (found && !seenVideos.has(found.id)) {
        seenVideos.add(found.id);
        videos.push(found);
      }
    }
  }

  const articles: LeaderArticleCardItem[] = [];
  const seenHrefs = new Set<string>();

  for (const article of ARTICLES_DIRECTORY_DATA) {
    if (!matchesText(`${article.author} ${article.title}`)) continue;
    const href = `/articles/${article.slug}`;
    if (seenHrefs.has(href)) continue;
    seenHrefs.add(href);
    articles.push({
      id: `article-${article.id}`,
      title: article.title,
      category: article.category || "Article",
      date: article.publishedDate,
      author: article.author,
      image: article.cardImage ?? article.image,
      href,
      external: false,
    });
  }

  const { library } = newsroom(new Date());
  for (const { story } of library) {
    const haystack = `${story.title} ${story.source} ${story.summary ?? ""}`;
    if (!matchesText(haystack)) continue;

    if (story.videoId && !seenVideos.has(story.videoId)) {
      seenVideos.add(story.videoId);
      videos.push({
        id: story.videoId,
        title: story.title,
        thumbnail: story.image,
        speaker: story.source || leader.name,
        year: story.date?.slice(0, 4),
        doctorIds: [],
      });
      continue;
    }

    if (!story.href || seenHrefs.has(story.href)) continue;
    seenHrefs.add(story.href);
    articles.push({
      id: `news-${story.slug ?? story.href}`,
      title: story.title,
      category: story.kind,
      date: story.date,
      author: story.source,
      image: story.image,
      href: story.href,
      external: /^https?:\/\//i.test(story.href),
    });
  }

  return {
    videos: videos.slice(0, 8),
    articles: articles.slice(0, 8),
  };
}

export default async function LeaderProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const leader = getLeaderBySlug(slug);
  if (!leader) notFound();

  const related = getRelatedLeaders(leader, 3);
  const { videos, articles } = getLeaderContent(leader);

  return (
    <>
      <LeaderDetailView
        leader={leader}
        related={related}
        videos={videos}
        articles={articles}
      />
      <BlogCtaBanner
        bg="transparent"
        title="Looking for expert medical care?"
        subtitle="Find a specialist or explore health checkups across Narayana Health."
        primaryBtn={{ href: "/doctors", text: "Find a specialist" }}
        secondaryBtn={{ href: "/health-packages", text: "Explore health checkups" }}
      />
      <ClinicalFloatingSideActions conditionTitle={leader.name} />
    </>
  );
}
