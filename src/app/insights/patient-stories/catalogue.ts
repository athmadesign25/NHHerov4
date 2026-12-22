import type { FeaturedStory } from "@/components/blog/MoreFromOurBlogCarousel";
import { HOSPITALS_DATA } from "@/data/hospitalsData";
import { journals } from "@/data/journals";
import { patientStories, type PatientStory } from "@/data/patientStories";
import { casesForJournal } from "../case-studies/catalogue";
import { featuredJournal, journalMedia, journalRelations, journalStories } from "../journals/catalogue";

export const storyPath = "/insights/patient-stories";
export const storyUrl = `https://www.narayanahealth.org${storyPath}`;

export function storyTopic(story: PatientStory) {
  const journal = journals.find(item => item.slug === story.journal);
  const hospital = HOSPITALS_DATA.find(item => item.id === story.hospitalId);
  if (!journal || !hospital) throw new Error(`Missing patient story links for ${story.slug}`);
  const links = journalRelations({
    ...journal, doctors: story.doctors ?? journal.doctors, conditions: story.conditions ?? journal.conditions,
    procedures: story.procedures ?? journal.procedures,
  });
  return { journal, hospital, ...links };
}

export function storyCards() {
  return patientStories.map(story => {
    const { journal, centre, doctors, speciality } = storyTopic(story);
    return {
      title: story.title, shortTitle: story.shortTitle, slug: story.slug, summary: story.summary,
      speciality: centre.name, organ: journal.organ, image: story.image, published: story.published, detail: story.procedure,
      facets: {
        treatment: [story.treatment], procedure: [story.procedure], condition: [story.condition],
        centre: [centre.name], location: [story.location, ...(story.from ? [story.from.split(",")[0]] : [])],
        details: [speciality, story.hospital, ...doctors.map(item => item.name)],
      },
    };
  });
}

export function learnMore(story: PatientStory, journal: ReturnType<typeof storyTopic>["journal"]): FeaturedStory[] {
  const matches = [journal, ...journals.filter(item => item.centre === journal.centre && item.slug !== journal.slug)]
    .filter(item => story.status === "sample" || item.status === "published");
  const relatedStories = journalStories(journal).filter(item => item.href !== `${storyPath}/${story.slug}`);
  const peerStories: FeaturedStory[] = patientStories
    .filter(item => item.slug !== story.slug && (story.status === "sample" || item.status === "published"))
    .map(item => ({
      title: item.shortTitle,
      category: "Patient story",
      href: `${storyPath}/${item.slug}`,
      action: "Read story",
      description: item.summary,
      image: item.image,
      detail: item.procedure,
    }));
  const combined: FeaturedStory[] = [
    ...matches.map(featuredJournal),
    ...matches.flatMap(item => casesForJournal(item).map(study => ({
      ...study, image: journalMedia(item).figure ?? study.image,
    }))),
    ...relatedStories,
    ...peerStories,
  ];
  const seen = new Set<string>();
  return combined.filter(card => {
    if (seen.has(card.href)) return false;
    seen.add(card.href);
    return true;
  }).slice(0, 8);
}

export function storyBreadcrumbs(story?: PatientStory) {
  const links = [["Home", "/"], ["Insights", "/insights"], ["Patient Stories", storyPath]];
  if (story) links.push([story.shortTitle, `${storyPath}/${story.slug}`]);
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: links.map(([name, item], index) =>
      ({ "@type": "ListItem", position: index + 1, name, item: new URL(item, storyUrl).href })),
  };
}
