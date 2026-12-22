import { DISEASES_DATA } from "@/data/diseasesData";
import { journals, type Journal, type JournalStory } from "@/data/journals";
import { ALL_SPECIALITIES } from "@/data/specialities";
import { patientStories } from "@/data/patientStories";
import { SYMPTOMS_DATA } from "@/data/symptomsData";
import { TREATMENTS_PROCEDURES_DATA } from "@/data/treatmentsProceduresData";
import { capturedProfileToDoctor, getCapturedDoctorProfileBySlug } from "@/features/search/doctorProfileSource";
import { doctorCardBookingHref } from "@/features/search/doctorCardProfile";
import { readingTime } from "../InsightByline";
import type { CardCredit, FeaturedStory } from "@/components/blog/MoreFromOurBlogCarousel";

export const journalUrl = "https://www.narayanahealth.org/insights/journals";

function lookup<T extends { slug: string }>(records: T[], slug: string) {
  const record = records.find(item => item.slug === slug);
  if (!record) throw new Error(`Missing journal relation: ${slug}`);
  return record;
}

const media = [...TREATMENTS_PROCEDURES_DATA, ...DISEASES_DATA, ...SYMPTOMS_DATA];

export function journalMedia(journal: Journal) {
  const item = lookup(media, journal.photoSource);
  return {
    hero: item.heroImage ?? item.image,
    mobile: "phoneImage" in item ? item.phoneImage : undefined,
    alt: journal.imageAlt ?? item.heroCaption ?? item.shortTitle,
    card: item.cardImage ?? item.image,
    figure: item.figureImage,
    caption: item.figureCaption,
  };
}

export function journalRelations(journal: Journal) {
  const centre = lookup(ALL_SPECIALITIES, journal.centre);
  const speciality = lookup(ALL_SPECIALITIES, journal.speciality);
  const doctors = journal.doctors.map(slug => {
    const profile = getCapturedDoctorProfileBySlug(slug);
    if (!profile) throw new Error(`Missing journal specialist: ${slug}`);
    const doctor = capturedProfileToDoctor(profile);
    return {
      name: doctor.name, image: doctor.img, speciality: profile.overview.mainSpecialties[0],
      hospital: doctor.hospital, experience: doctor.experience,
      profileHref: `/doctors/${slug}`, actionHref: doctorCardBookingHref(doctor),
    };
  });
  const procedures = journal.procedures.map(slug => lookup(TREATMENTS_PROCEDURES_DATA, slug));
  const conditions = [
    ...journal.conditions.map(slug => lookup(DISEASES_DATA, slug)),
    ...journal.symptoms.map(slug => lookup(SYMPTOMS_DATA, slug)),
  ];
  return { speciality: speciality.shortName, centre, doctors, procedures, conditions };
}

export function journalText(journal: Journal) {
  return [...journal.takeaways, journal.simple, ...journal.context, ...journal.approach, ...journal.advances,
    ...journal.selection, ...journal.outcomes, journal.expertise, journal.perspective, journal.advice,
    ...journal.faqs.flatMap(faq => [faq.question, faq.answer])];
}

function journalCredit(journal: Journal): CardCredit {
  return journal.author.editorial
    ? { detail: readingTime(journalText(journal)) }
    : { author: journal.author.name, authorAvatar: journal.author.avatar };
}

export function featuredJournal(journal: Journal): FeaturedStory {
  return {
    title: journal.title, category: "Clinical journal", description: journal.summary, ...journalCredit(journal),
    image: journalMedia(journal).card, href: `/insights/journals/${journal.slug}`, action: "Read journal",
  };
}

// Linked stories can inherit the same clinical card photo. Use another image
// from the same topic when it is available, keeping every article in the rail.
export function relatedCards(cards: FeaturedStory[]) {
  const images = new Set<string>();
  const originals = new Set(cards.map(card => card.image));
  return cards.map(card => {
    if (!images.has(card.image)) {
      images.add(card.image);
      return card;
    }
    const source = media.find(item => item.cardImage === card.image);
    const image = [source?.figureImage, source?.heroImage].find(src => src && !originals.has(src) && !images.has(src));
    if (!image) return card;
    images.add(image);
    return { ...card, image };
  });
}

export function journalCards() {
  return journals.map(journal => {
    const { speciality, doctors, procedures, centre, conditions } = journalRelations(journal);
    return {
      slug: journal.slug, title: journal.title, shortTitle: journal.shortTitle, summary: journal.summary,
      speciality, image: journalMedia(journal).card, organ: journal.organ,
      ...journalCredit(journal),
      published: journal.published, updated: journal.updated,
      facets: {
        centre: [centre.name], speciality: [speciality], procedure: procedures.map(item => item.shortTitle),
        condition: conditions.map(item => item.shortTitle),
        doctor: [journal.author.name, ...(journal.coAuthors ?? []).map(author => author.name), ...(journal.reviewer ? [journal.reviewer.name] : []), ...doctors.map(item => item.name)],
        year: [journal.published.slice(0, 4)],
      },
    };
  });
}

export type JournalCard = ReturnType<typeof journalCards>[number];

function patientVideo(title: string, videoId: string, image: string): JournalStory {
  return { title, category: "Patient story", href: `https://www.youtube.com/watch?v=${videoId}`, image };
}

const storiesByCentre: Record<string, JournalStory[]> = {
  orthopaedics: [
    { category: "Case study", title: "How surgical technology helped plan a total knee replacement", href: "https://www.narayanahealth.org/blog/transforming-lives-with-technology-total-knee-replacement-success-story", photoSource: "knee-replacement-surgery" },
    { category: "Patient story", title: "Usha’s experience of having both knees replaced", href: "https://www.youtube.com/watch?v=zaHxZ55Wxl4", photoSource: "orthopaedic-joint-preservation" },
    { category: "Patient story", title: "Rina Dutta Majumder’s knee treatment at RN Tagore Hospital", href: "https://www.youtube.com/watch?v=ZNwJigZJqg8", photoSource: "knee-osteoarthritis" },
    patientVideo("Recovery after two partial knee replacements", "VtgfVgcWvJk", "/images/news-media/knee-recovery.webp"),
    patientVideo("Ratan’s decision after four years of knee pain", "dlz9jw1a4Lk", "/images/news-media/knee-rehabilitation.webp"),
    patientVideo("Returning to daily activities after knee surgery in Jaipur", "hi7TlCZTgRE", "/images/specialities/cards/orthopaedics-card.webp"),
  ],
  cardiology: [
    { category: "Case study", title: "Valve replacement and leadless pacing in Jaipur", href: "https://www.narayanahealth.org/news-media/tavi-leadless-pacemaker-transform-heart-disease-treatment-narayana-hospital-jaipur", photoSource: "transcatheter-aortic-valve-implantation-tavi" },
    { category: "Patient story", title: "Living with ischaemic cardiomyopathy", href: "https://www.youtube.com/watch?v=jOD-4FzP42Y", photoSource: "coronary-artery-disease" },
    { category: "Patient story", title: "A heart transplant journey with the cardiac team", href: "https://www.youtube.com/watch?v=XBd2xuiyp3M", photoSource: "heart-transplant" },
    patientVideo("Choosing a heart valve procedure at 71", "6RdPo8m-kHk", "/images/diseases/cards/aortic-valve-stenosis-card.webp"),
    patientVideo("How Veena made her decision about bypass surgery", "iUnaX7-nP0M", "/images/treatments/cards/cardiac-consultation-card.webp"),
    patientVideo("Travelling from Fiji for coronary bypass surgery", "E1thzCHe5uo", "/images/procedures/cards/cabg-card-v2.webp"),
  ],
  "liver-transplant": [
    { category: "Case study", title: "A living donor liver transplant in Jaipur", href: "https://www.narayanahealth.org/news-media/first-liver-transplant", photoSource: "liver-transplant" },
    { category: "Patient stories", title: "Families share their transplant experiences in Bengaluru", href: "https://hospital.narayanahealth.org/bangalore-liver-transplant-enquire-online/", photoSource: "liver-cirrhosis" },
    patientVideo("A son’s decision to become a living liver donor", "InZs62DoUno", "/images/specialities/cards/liver-transplant-card.webp"),
    patientVideo("A family travels from Bangladesh for a liver transplant", "hEWKpTqASl8", "/images/clinical-library/nh-palette/warm/cards/liver.webp"),
    patientVideo("Waiting for a liver donor with Wilson’s disease", "feGdv_nFfZY", "/images/diagnostics/cards/liver-function-profile-lft-card.webp"),
    patientVideo("A father donates part of his liver to his son", "TUvXyJij0r8", "/images/procedures/cards/liver-transplant-card.webp"),
  ],
  oncology: [
    { category: "Patient story", title: "A patient’s experience of breast cancer treatment", href: "https://www.youtube.com/watch?v=d-y3cvD5wC8", photoSource: "breast-cancer" },
    { category: "Specialist video", title: "Understanding breast cancer with Dr. Nidhi Tandon", href: "https://www.youtube.com/watch?v=mChLoc7Iiw0", photoSource: "chemotherapy-medical-oncology" },
    patientVideo("Patience shares her experience of breast cancer care", "zN1OkobUXdA", "/images/specialities/cards/breast-oncology-and-oncoplastic-surgery-card.webp"),
    patientVideo("Gomti’s life after breast cancer treatment", "q9pepZ8S1eI", "/images/clinical-library/nh-palette/warm/cards/mammography.webp"),
    patientVideo("Nisha’s experience of treatment in Jaipur", "BIoUgwJ654w", "/images/specialities/cards/oncology-card.webp"),
  ],
  neurology: [
    { category: "Case study", title: "Dr. Kaushik Sundar on Sanjay Maji’s neurological care", href: "https://www.narayanahealth.org/center-of-excellence/neuro-sciences", photoSource: "ischemic-stroke" },
    { category: "Patient story", title: "Living with tremor and choosing deep brain stimulation", href: "https://www.youtube.com/watch?v=Le3MN7StVG8", photoSource: "deep-brain-stimulation" },
    patientVideo("When a teacher had a stroke in the classroom", "_W3HDduIvtY", "/images/specialities/cards/neurology-card.webp"),
    patientVideo("A mother describes her son’s first seizures", "zh7rn7AIzX0", "/images/treatments/cards/absence-seizures-children-card.webp"),
    patientVideo("Rehabilitation after a stroke in Kolkata", "iTA1Ftqryes", "/images/treatments/cards/stroke-neuro-rehabilitation-card.webp"),
    patientVideo("Experiencing a stroke at a young age", "ThRhf-JvXLA", "/images/news-media/neurology-review.webp"),
  ],
};

function storyImage(story: JournalStory) {
  if ("image" in story) return story.image;
  const photo = lookup(media, story.photoSource);
  return photo.figureImage ?? photo.heroImage ?? photo.image;
}

export function journalStories(journal: Journal): FeaturedStory[] {
  const stories = journal.stories ?? storiesByCentre[journal.centre] ?? [];
  const local = patientStories.filter(story => story.journal === journal.slug &&
    (story.status === "published" || journal.status === "sample")).map(story => ({
    title: story.title, href: `/insights/patient-stories/${story.slug}`, category: "Patient story",
    ...(story.status === "sample" ? { detail: story.procedure } : { author: story.author.name }),
    image: story.image, description: story.summary, action: "Read story",
  }));
  const external = stories.map(story => {
    return {
      title: story.title, href: story.href, category: story.category, author: "Narayana Health",
      image: storyImage(story),
      action: story.href.includes("youtube.com/") ? "Watch video" : story.category === "Case study" ? "Read case study" : "Read stories",
      external: true,
    };
  });
  return [...local, ...external];
}
