import { capturedDoctorProfiles } from "@/features/search/doctorProfileSource";
import { youtubeId } from "@/features/search/doctorProfilePresentation";
import type { MediaStory } from "./media";

const card = "/images/clinical-library/nh-palette/warm/cards/";
const art = "/images/news-media/";
const blogCovers: Record<string, string> = {
  "cardiac-cirrhosis-meaning-causes-symptoms-treatment": card + "liver.webp",
  "heart-health-and-winter-weight-gain-tips-to-stay-on-track": card + "weight.webp",
  "impact-of-sleep-on-heart-health": art + "cardiology-discussion.webp",
  "heart-conditions-pregnancy-evaluating-risks": "/images/clinical-library/nh-palette/cards/maternity.webp",
  "heart-failure-understanding-risks-symptoms-diagnosis-and-treatment": card + "heart.webp",
  "sugar-and-heart-disease-the-bitter-truth": card + "diabetes.webp",
  "oedema-types-causes-symptoms-and-treatment": card + "legs.webp",
  "posterior-hip-replacement-vs-direct-anterior-hip-replacement": card + "joint.webp",
  "direct-anterior-hip-replacement-a-comprehensive-guide": card + "xray.webp",
  "acl-injury-rehabilitation-new-advances-in-recovery-techniques": art + "knee-rehabilitation.webp",
  "ai-in-orthopaedics-transforming-diagnosis-and-surgery": card + "robotics.webp",
  "cellphones-cause-a-threat-to-your-posture": art + "phone-editorial.webp",
  "national-epilepsy-awareness-month-seizure-control-guide": card + "neuro.webp",
  "what-is-dementia": card + "neuro.webp",
  "debunking-common-myths-about-brain-health": card + "mri.webp",
  "myths-and-facts-about-epilepsy": card + "neuro.webp",
  "did-you-know-uncommon-and-fascinating-facts-about-brain-health-and-function": card + "mri.webp",
  "gerd-signs-causes-symptoms-and-treatment-options": card + "digestive.webp",
  "diet-for-a-healthy-liver-dos-and-donts": card + "nutrition.webp",
  "abdominal-bloating-causes-symptoms-and-treatment": card + "abdomen.webp",
  "can-breast-cancer-develop-while-breast-feeding": "/images/clinical-library/nh-palette/cards/maternity.webp",
  "breast-cancer-awareness-myths-vs-facts": card + "mammography.webp",
  "breast-cancer-genomic-testing-and-personalised-treatments": card + "gene-sequencing.webp",
  "lung-cancer-what-are-early-signs": card + "chest-ct.webp",
  "coping-with-cancer-diagnosis-mental-health-support": card + "community.webp",
  "how-genomic-testing-is-personalising-cancer-treatments": card + "gene-sequencing.webp",
  "advances-early-cancer-detection-methods-fight-disease": card + "diagnostics.webp",
};

function publicationDate(date?: string) {
  if (!date) return undefined;
  const time = Date.parse(date + " UTC");
  return Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) : undefined;
}

// A bylined article can appear at each practice. A film with a named filming
// location belongs only to that facility, even if its speaker also visits clinics.
export function clinicianStories(id: number, name: string): MediaStory[] {
  const stories: MediaStory[] = [];
  for (const profile of capturedDoctorProfiles) {
    if (profile.isSample || !profile.overview.locations.some(place => place.id === id)) continue;
    const specialities = [...profile.overview.mainSpecialties];
    for (const blog of profile.blogs?.items || []) {
      const slug = blog.url.split("/").pop() || "";
      const image = blogCovers[slug] || blog.thumbnail || profile.overview.image;
      if (!blog.url || !image?.startsWith("/") || blog.author !== profile.name) continue;
      stories.push({
        kind: "Blog",
        title: blog.title,
        source: blog.author,
        href: blog.url,
        image,
        date: publicationDate(blog.date),
        specialities: blog.category ? [blog.category, ...specialities] : specialities,
      });
    }
    for (const video of profile.videos?.items || []) {
      const videoId = youtubeId(video.url);
      if (!videoId || !video.thumbnail?.startsWith("/") || (video.location && video.location !== name)) continue;
      stories.push({
        kind: "Video",
        title: video.title,
        source: video.speaker || profile.name,
        videoId,
        href: "https://www.youtube.com/watch?v=" + videoId,
        image: video.thumbnail,
        date: publicationDate(video.date),
        specialities,
      });
    }
  }
  return stories;
}
