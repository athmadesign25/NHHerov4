import type { Metadata } from "next";
import Link from "next/link";
import ChairmanPortrait from "./ChairmanPortrait";
import LeadershipHero from "./LeadershipHero";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import HeroParameters from "@/components/ui/HeroParameters";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import about from "../about-us/AboutUs.module.css";
import LeadershipTeam from "./LeadershipTeam";
import ChairmanMediaShowcase, { type ChairmanMediaItem } from "./ChairmanMediaShowcase";
import { board, management } from "./leaders";
import { getDoctorProfileVideos } from "@/features/search/doctorProfileMedia";
import { chairmanHonourStory } from "../news-media/media";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import btn from "@/components/ui/SectionButton.module.css";
import styles from "./Leadership.module.css";

// Pair Chairman YouTube talks & media features with clean generated editorial photography
// to avoid low-resolution thumbnails or colliding slide text.
const GENERATED_VIDEO_COVERS: Readonly<Record<string, string>> = {
  "ai-WD7atMco": "/images/news-media/radio-interview.webp",
  UtahdIgEOww: "/images/news-media/web-series/a-fathers-question.webp",
  JQvqsjQx3tE: "/images/cardiac/heart_transplant_icu.jpg",
  FUMohmy_cqs: "/images/news-media/podcast-microphone.webp",
  KZsR3_fjUTc: "/images/news-media/web-series/a-high-five.webp",
};

function buildChairmanMedia(): {
  videos: ReturnType<typeof getDoctorProfileVideos>["videos"];
  items: ChairmanMediaItem[];
} {
  const { videos: sourceVideos } = getDoctorProfileVideos({ id: "dr-1", speciality: "" });
  const videos = sourceVideos.map(video => ({
    ...video,
    thumbnail: GENERATED_VIDEO_COVERS[video.id] ?? video.thumbnail,
  }));
  const byVideoId = new Map(videos.map(video => [video.id, video]));
  const videoOrder = ["ai-WD7atMco", "UtahdIgEOww", "JQvqsjQx3tE", "FUMohmy_cqs", "KZsR3_fjUTc"];

  const videoCards: ChairmanMediaItem[] = videoOrder
    .map(id => byVideoId.get(id))
    .filter((video): video is NonNullable<typeof video> => Boolean(video))
    .map(video => ({
      id: `yt-${video.id}`,
      kind: "video" as const,
      title: video.title,
      image: video.thumbnail,
      href: `https://www.youtube.com/watch?v=${video.id}`,
      external: true,
      videoId: video.id,
    }));

  const honourCard: ChairmanMediaItem = {
    id: "media-national-order-of-merit",
    kind: "media",
    title: chairmanHonourStory.title,
    image: chairmanHonourStory.image,
    href: chairmanHonourStory.href,
    external: true,
    cropMode: "portrait",
  };

  const articleCards: ChairmanMediaItem[] = ARTICLES_DIRECTORY_DATA
    .filter(article => article.author === "Dr. Devi Prasad Shetty")
    .slice(0, 1)
    .map(article => ({
      id: `article-${article.id}`,
      kind: "media" as const,
      title: article.title,
      image: article.image,
      href: `/articles/${article.slug}`,
      external: false,
    }));

  const orderedItems: ChairmanMediaItem[] = [
    ...videoCards.slice(0, 2),
    honourCard,
    ...videoCards.slice(2, 4),
    ...articleCards,
    ...videoCards.slice(4),
  ];

  return { videos, items: orderedItems };
}

export const metadata: Metadata = {
  title: "Our Leadership | Narayana Health",
  description: "Meet founder Dr. Devi Prasad Shetty, the board of directors and the management team guiding care at Narayana Health.",
};

export default function LeadershipPage() {
  const { videos, items } = buildChairmanMedia();

  return (
    <div>
      <LeadershipHero>
        <ClinicalHeroBackdrop src="/images/leadership/hero.webp" alt="A hospital team discussing a plan together" />
        <div className={about.heroInner}>
          <div className={about.heroBreadcrumbs}>
            <Breadcrumbs theme="dark" items={[
              { label: "Home", href: "/" },
              { label: "About Narayana Health", href: "/about-us" },
              { label: "Leadership" },
            ]} />
          </div>
          <h1 className={about.heroTitle} id="leadership-title">
            <TextSweepEffect words={["Our leadership"]} finalColor="var(--white)" />
          </h1>
          <p className={about.heroDesc}>
            Meet the people shaping how Narayana Health delivers care, from the clinical decisions made at the bedside to the hospitals we build for tomorrow.
          </p>
          <HeroParameters items={[
            { value: "2000", label: "Year founded" },
            { value: board.length, label: "Board profiles" },
            { value: management.length, label: "Management profiles" },
          ]} />
        </div>
      </LeadershipHero>
      <DetailStickyBreadcrumb currentTitle="Leadership" parentLabel="About Narayana Health" parentHref="/about-us" />
      <div className={styles.container} data-nav-theme="light">
        <section id="chairman" className={styles.chairman} aria-labelledby="chairman-name">
          <ChairmanPortrait film={{
            title: "Dr. Devi Prasad Shetty · Chairman’s message",
            buttonLabel: "Watch message",
          }} />
          <div className={styles.chairmanCopy}>
            <p className={styles.role}>Founder and Chairman</p>
            <h2 id="chairman-name">Dr. Devi Prasad Shetty</h2>
            <h3>Message from our chairman</h3>
            <blockquote>“Healthcare must move beyond buildings and beds.”</blockquote>
            <p>Dr. Shetty sees the next chapter of care as a lifelong partnership. By bringing clinical expertise and digital tools together, care teams can recognise risks earlier and support patients between hospital visits.</p>
            <div className={styles.chairmanActions}>
              <Link href="/leadership/dr-devi-prasad-shetty" className={`${btn.button} ${btn.sm}`}>
                View full profile
              </Link>
            </div>
          </div>
        </section>
      </div>
      <ChairmanMediaShowcase items={items} videos={videos} />
      <div className={styles.container} data-nav-theme="light">
        <LeadershipTeam />
      </div>
      <BlogCtaBanner title="Looking for expert medical care?" subtitle="Find a specialist or explore health checkups at Narayana Health." primaryBtn={{ href: "/doctors", text: "Find a specialist" }} secondaryBtn={{ href: "/health-packages", text: "Explore health checkups" }} />
      <ClinicalFloatingSideActions />
    </div>
  );
}
