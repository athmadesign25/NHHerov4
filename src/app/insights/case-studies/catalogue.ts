import type { FeaturedStory } from "@/components/blog/MoreFromOurBlogCarousel";
import { caseStudies, type CaseStudy } from "@/data/caseStudies";
import { DIAGNOSTICS_DATA } from "@/data/diagnosticsData";
import { journals, type Journal } from "@/data/journals";
import { journalMedia, journalRelations, journalStories } from "../journals/catalogue";

export const caseStudyPath = "/insights/case-studies";
export const caseStudyUrl = `https://www.narayanahealth.org${caseStudyPath}`;

// Use the linked clinical topic for shared assets and care links. A case can
// specify its own actual team, procedures and diagnoses independently.
export function caseTopic(study: CaseStudy) {
  const journal = journals.find(item => item.slug === study.journal);
  if (!journal) throw new Error(`Missing journal for case study ${study.slug}`);
  const links = journalRelations({
    ...journal,
    doctors: study.doctors ?? journal.doctors,
    procedures: study.procedures ?? journal.procedures,
    conditions: study.conditions ?? journal.conditions,
  });
  return { study, journal, ...links, centreName: study.centreName ?? links.centre.name, photo: journalMedia(journal) };
}

export function caseCards() {
  return caseStudies.map(study => {
    const { journal, centreName, speciality, doctors, procedures, conditions, photo } = caseTopic(study);
    return {
      slug: study.slug, shortTitle: study.shortTitle, title: study.title, summary: study.summary,
      organ: journal.organ, speciality: centreName, procedure: study.procedure, published: study.published,
      image: photo.card,
      facets: {
        procedure: [study.procedure], related: procedures.map(item => item.shortTitle),
        condition: [study.condition, ...conditions.map(item => item.shortTitle)],
        centre: [centreName, speciality, study.hospital], team: [study.team, ...doctors.map(doctor => doctor.name)],
        reviewer: study.reviewer ? [study.reviewer] : [],
      },
    };
  });
}

export function caseFigures({ study, conditions, procedures }: ReturnType<typeof caseTopic>) {
  const diagnostic = DIAGNOSTICS_DATA.find(item => item.slug === study.diagnostic);
  const items = [conditions[0], ...procedures, ...conditions.slice(1)];
  return [...items, diagnostic].flatMap(item => item?.figureImage && item.figureCaption
    ? [{ src: item.figureImage, alt: item.figureCaption, caption: item.figureCaption }] : []).slice(0, 2);
}

export function relatedReading({ study, journal }: ReturnType<typeof caseTopic>): FeaturedStory[] {
  const matches = [journal, ...journals.filter(item => item.centre === journal.centre && item.slug !== journal.slug)];
  const articles = matches.map(item => ({
    title: item.title, category: "Clinical journal", author: item.author.name, description: item.summary,
    image: journalMedia(item).card, href: `/insights/journals/${item.slug}`, action: "Read journal",
  }));
  const stories = journalStories(journal).filter(item => item.category === "Patient story" || item.category === "Patient stories");
  const preferred = stories.findIndex(item => item.href.endsWith(`?v=${study.featuredVideoId}`));
  if (preferred > 0) stories.unshift(...stories.splice(preferred, 1));
  return [...articles, ...stories];
}

export function casesForJournal(journal: Journal): FeaturedStory[] {
  return caseStudies.filter(study => study.journal === journal.slug && (study.status === "published" || journal.status === "sample"))
    .map(study => ({
      title: study.shortTitle, category: study.status === "sample" ? "Case study · Preview" : "Case study",
      href: `${caseStudyPath}/${study.slug}`, action: "Read case study", description: study.summary,
      image: journalMedia(journal).card, author: study.team,
    }));
}
