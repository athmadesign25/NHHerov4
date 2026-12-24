import { facilities } from "@/app/hospitals-clinics/facilities";
import videoCovers from "./videoCovers.json";
import { clinicianStories } from "./clinicianStories";
import profilesData from "@/data/facilityProfiles.json";
import type { FacilityProfile } from "@/components/facility/profileTypes";
import { youtubeId } from "@/features/search/doctorProfilePresentation";
import { isDedicatedAppRoute, resolveNewsSlug } from "./storySlug";
import { resolveSopBucket, resolveStorySpecialities, type SopBucketSlug } from "./sopBuckets";
import { getNewsEventAlbumBySlug } from "./eventAlbums";

export interface MediaCoverageLink {
  publication: string;
  title: string;
  href: string;
}

export interface MediaStory {
  title: string;
  kind: string;
  sopBucket?: SopBucketSlug;
  specialities?: string[];
  image: string;
  mobileHeroImage?: string;
  source: string;
  date?: string;
  summary?: string;
  href?: string;
  externalHref?: string;
  slug?: string;
  videoId?: string;
  photos?: { src: string; caption: string }[];
  coverageLinks?: MediaCoverageLink[];
}

export interface FacilityGallery {
  id: number;
  name: string;
  city: string;
  place: string;
  type: "hospital" | "clinic";
  href: string;
  image: string;
  stories: MediaStory[];
}

const network = "Narayana Health";
const nh = "https://www.narayanahealth.org";
const honourAlbum = getNewsEventAlbumBySlug("national-order-of-merit-ceremony");
const shivamoggaAlbum = getNewsEventAlbumBySlug("shivamogga-neonatal-milestone");
const smartHospitalAlbum = getNewsEventAlbumBySlug("nurse-led-smart-hospital-launch");
const raipurWalkathonAlbum = getNewsEventAlbumBySlug("raipur-heart-health-walkathon");

// Original NH ceremony photograph: https://x.com/NarayanaHealth/status/2118392525975429193
const honour = {
  title: "France honours Dr Devi Shetty with its National Order of Merit", kind: "Award", sopBucket: "industry-participation", source: network,
  mobileHeroImage: "/images/news-media/hero-mobile/order-of-merit-ceremony.webp",
  date: "2026-11-06", image: "/images/news-media/order-of-merit-ceremony.webp",
  photos: honourAlbum?.photos,
  href: nh + "/news-media/dr-devi-shetty-conferred-frances-national-order-of-merit",
} satisfies MediaStory;

export const chairmanHonourStory: MediaStory = honour;
const editorial: (MediaStory & { facilityId?: number })[] = [
  {
    title: "Preterm twins return home after neonatal care in Shivamogga", kind: "Press coverage", sopBucket: "clinical-excellence",
    source: "Sahyadri Narayana Multispeciality Hospital · KLive News", facilityId: 402, date: "2026-12-02",
    image: "/images/news-media/shivamogga-neonatal-team.webp",
    photos: shivamoggaAlbum?.photos,
    href: "https://klive.news/2026/12/02/80263/"
  },
  {
    title: "Narayana Health City introduces Pulsed Field Ablation for atrial fibrillation", kind: "Technology", sopBucket: "technology",
    source: "Narayana Institute of Cardiac Sciences, Bengaluru", facilityId: 39, date: "2026-11-24",
    slug: "narayana-health-city-indias-first-pulsed-field-ablation-atrial-fibrillation",
    image: "/images/clinical-library/nh-palette/warm/cards/heart.webp",
    summary: "Non-thermal catheter therapy brings heightened tissue selectivity and shorter recovery for atrial fibrillation patients.",
    href: nh + "/news-media/narayana-health-city-indias-first-pulsed-field-ablation-atrial-fibrillation"
  },
  {
    title: "Airbound and Narayana Health complete 700+ medical drone flights", kind: "Technology", sopBucket: "technology",
    source: network, date: "2026-11-18",
    slug: "airbound-and-narayana-health-complete-700-drone-flights",
    image: "/images/clinical-library/nh-palette/warm/cards/diagnostics.webp",
    summary: "Autonomous aerial logistics connect clinics and reference laboratories across Bengaluru with cold-chain integrity.",
    href: nh + "/news-media/airbound-and-narayana-health-complete-700-drone-flights"
  },
  {
    title: "Narayana Health launches India’s first nurse-led smart hospital in Bengaluru", kind: "Technology", sopBucket: "technology",
    source: "Narayana Health City, Bengaluru", facilityId: 38, date: "2026-11-12",
    slug: "narayana-health-first-nurse-led-smart-hospital-bengaluru",
    image: "/images/clinical-library/nh-palette/warm/cards/robotics.webp",
    summary: "Wireless bedside telemetry, clinical AI early-warning alerts, and Athma EMR workflows support proactive nursing care.",
    photos: smartHospitalAlbum?.photos,
    href: nh + "/news-media/narayana-health-first-nurse-led-smart-hospital-bengaluru"
  },
  {
    title: "Group CFO Sandhya J on growth outlook, capacity expansion and clinical AI", kind: "Leadership interview", sopBucket: "corporate-leadership",
    source: "Narayana Health · Corporate Leadership", date: "2026-11-04",
    slug: "narayana-health-cfo-sandhya-j-growth-outlook-ai-expansion-plans",
    image: "/images/news-media/podcast-microphone.webp",
    summary: "Leadership insights on hospital investments, outpatient clinic expansion, and scaling digital health sustainably.",
    href: nh + "/news-media/narayana-health-cfo-sandhya-j-growth-outlook-ai-expansion-plans"
  },
  {
    title: "How to spot health misinformation online", kind: "Blog", source: network, date: "2026-12-02",
    image: "/images/news-media/phone-editorial.webp", href: nh + "/blog/health-misinformation"
  },
  {
    title: "Probiotic foods in the Indian kitchen", kind: "Blog", source: network, date: "2026-12-02",
    image: "/images/news-media/ferments-editorial.webp", href: nh + "/blog/probiotic-foods"
  },
  {
    title: "Measuring blood pressure at home", kind: "Blog", source: network, date: "2026-12-01",
    image: "/images/news-media/pressure-editorial.webp", href: nh + "/blog/how-to-measure-blood-pressure-at-home"
  },
  {
    title: "Recognising HIV symptoms and seeking testing", kind: "Blog", source: network, date: "2026-11-28",
    image: "/images/clinical-library/nh-palette/warm/blood-sample.webp", href: nh + "/blog/symptoms-of-hiv"
  },
  {
    title: "Dr Sunil Bhat on sickle cell disease in children", kind: "Blog", source: "Mazumdar Shaw Medical Centre, Bangalore",
    date: "2026-11-27", facilityId: 38, image: "/images/news-media/child-haematology.webp",
    href: nh + "/blog/sickle-cell-disease-treatment-in-children-bone-marrow-transplant"
  },
  ...(raipurWalkathonAlbum
    ? [
        {
          title: raipurWalkathonAlbum.title,
          kind: "Community event",
          sopBucket: raipurWalkathonAlbum.sopBucket,
          source: raipurWalkathonAlbum.source,
          date: raipurWalkathonAlbum.date,
          facilityId: raipurWalkathonAlbum.facilityId,
          image: raipurWalkathonAlbum.coverImage,
          summary: raipurWalkathonAlbum.summary,
          photos: raipurWalkathonAlbum.photos,
          slug: raipurWalkathonAlbum.slug,
          href: `/news-media/${raipurWalkathonAlbum.slug}`,
        },
      ]
    : []),
  {
    title: "Nagarabhavi clinic begins seeing patients", kind: "News", facilityId: 1999,
    source: "Narayana Health · October investor update", date: "2026-10-30", image: "/images/clinical-library/nh-palette/warm/cards/community.webp",
    summary: "Narayana Health reported that its Nagarabhavi clinic began operations in the final week of September.",
    href: "https://nsearchives.nseindia.com/corporate/Narayana_30102026185651_SENHLInvestorPresentationOct_302026NHL.pdf#page=5"
  },
  {
    title: "KS-Narayana Hospital opens in Banashankari", kind: "News", facilityId: 1974,
    source: "Narayana Health · Corporate announcement", date: "2026-10-05", image: "/images/clinical-library/nh-palette/warm/cards/procedures.webp",
    summary: "Narayana Health announced the start of operations at its Banashankari hospital in Bengaluru.",
    href: "https://nsearchives.nseindia.com/corporate/Narayana_05102026174434_SENHLCommercialOperation.pdf"
  },
  {
    title: "Heart screening camp at Electronic City", kind: "Community event", facilityId: 1134,
    source: "Ajay Hulamani · Camp report", date: "2026-03-15", image: "/images/news-media/cardiology-discussion.webp",
    summary: "The clinic’s March camp brought ECG screening and cardiology consultations to 38 participants.",
    href: "https://www.linkedin.com/posts/ajay-hulamani-18999021_narayanahealth-hearthealth-cardiaccare-activity-7438924202608480256-ua44"
  },
  {
    title: "HSR Layout clinic introduces hearing assessments", kind: "Press release", facilityId: 1413,
    source: "HearClear · IssueWire", date: "2025-08-25", image: "/images/news-media/hearing-care.webp",
    summary: "HearClear’s partnership with Narayana began at the HSR Layout clinic with hearing assessments, diagnostics and hearing-aid fittings.",
    href: "https://www.issuewire.com/hearclear-partners-with-narayana-health-to-launch-integrated-hearing-care-services-1841429068024628"
  },
  {
    title: "Inside the dialysis programme at HSR Layout", kind: "Video", facilityId: 1413, videoId: "oEdjnm2eofE",
    source: "Narayana One Health", date: "2025-04-22", image: "/images/news-media/dialysis-care.webp",
    summary: "The clinic’s team introduces its dialysis centre and explains how it plans care around each patient.",
    href: "https://www.youtube.com/watch?v=oEdjnm2eofE"
  },
  {
    title: "Living with loss after cancer", kind: "Podcast", facilityId: 38, source: "Burning Questions · Solis Health",
    date: "2023-03-15", image: "/images/news-media/caregiver-conversation.webp",
    summary: "Bhairavi Madhusudhan Shibulal speaks with caregivers and clinicians, including Dr Paul Salins of Mazumdar Shaw Medical Centre, about grief after cancer.",
    href: "https://8963629b-68e9-4ec2-94ae-5b70a86b0cfc.libsyn.com/living-with-loss-after-cancer"
  },
  honour,
];

const calendar = [
  { day: "02-04", title: "World Cancer Day", image: "/images/clinical-library/nh-palette/infusion.webp", mobileHeroImage: "/images/news-media/hero-mobile/infusion.webp", href: "/specialities/oncology" },
  { day: "04-07", title: "World Health Day", image: "/images/csr/csr-health-camps.jpg", mobileHeroImage: "/images/news-media/hero-mobile/csr-health-camps.webp", href: "/csr" },
  { day: "12-01", title: "World AIDS Day", image: "/images/news-media/world-aids-day.webp", mobileHeroImage: "/images/news-media/hero-mobile/world-aids-day.webp", href: nh + "/blog/difference-between-hiv-and-aids" },
];

const profiles: Record<string, FacilityProfile> = profilesData;
const byDate = (a: MediaStory, b: MediaStory) => (b.date || "").localeCompare(a.date || "");

function storyKey(story: MediaStory) {
  return story.videoId || story.href || story.source + story.title;
}

export interface LibraryEntry {
  key: string;
  story: MediaStory;
  location?: string;
}

function uniqueStories(stories: MediaStory[]) {
  const seen = new Set<string>();
  return stories.filter(story => {
    const key = storyKey(story);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const videoArtwork: Record<string, string> = videoCovers;
const indiaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

function bindNewsRoute<T extends MediaStory>(story: T): T & { href: string; sopBucket: SopBucketSlug; specialities: string[] } {
  const sopBucket = resolveSopBucket(story);
  const specialities = resolveStorySpecialities(story);
  if (story.videoId || isDedicatedAppRoute(story.href)) {
    return { ...story, sopBucket, specialities, href: story.href ?? `/news-media/${resolveNewsSlug(story.href, story.title)}` };
  }
  const slug = story.slug || resolveNewsSlug(story.href, story.title);
  const externalHref =
    story.href && /^https?:\/\//i.test(story.href) && !story.href.startsWith(nh)
      ? story.href
      : story.externalHref;
  return {
    ...story,
    sopBucket,
    specialities,
    slug,
    href: `/news-media/${slug}`,
    externalHref,
  };
}

export function facilityGallery(unit: typeof facilities[number], today = indiaDay.format(new Date())): FacilityGallery {
  const profile = profiles[unit.id];
  const source = unit.name;
  const publications = [...(profile?.news || []), ...(profile?.activities || []), ...(profile?.stories || [])];
  const local: MediaStory[] = [
    ...editorial.filter(story => story.facilityId === unit.id),
    ...publications.map(item => ({
      ...item, source, videoId: youtubeId(item.href) || undefined,
    })),
  ];
  // Lead with the facility's reporting, then its clinicians’ published work.
  const stories = [...local.sort(byDate), ...clinicianStories(unit.id, unit.name).sort(byDate)]
    .filter(story => !story.date || story.date <= today);
  return {
    id: unit.id, name: unit.name, city: unit.city, place: unit.place, type: unit.type, href: unit.profilePath,
    image: `/images/hospitals/directory-cards/${unit.id}.webp`, stories: uniqueStories(stories).map(story => {
      const cover = story.videoId && videoArtwork[story.videoId];
      return bindNewsRoute(cover ? { ...story, image: cover } : story);
    }),
  };
}

function isBlogStory(story: MediaStory) {
  return story.kind.trim().toLowerCase() === "blog";
}

export function newsroom(now: Date) {
  // A publication belongs to a calendar day in India, irrespective of the server timezone.
  const today = indiaDay.format(now);
  const start = new Date(today + "T00:00:00Z");
  start.setUTCDate(start.getUTCDate() - 6);
  const firstDay = start.toISOString().slice(0, 10);
  const galleries = facilities
    .map(unit => {
      const unitGallery = facilityGallery(unit, today);
      return {
        ...unitGallery,
        stories: unitGallery.stories.filter(story => !isBlogStory(story)),
      };
    })
    .sort((a, b) => Number(Boolean(b.stories.length)) - Number(Boolean(a.stories.length)) || a.name.localeCompare(b.name));
  const dates = [start.getUTCFullYear(), Number(today.slice(0, 4))];
  const observances = [...new Set(dates)].flatMap(year => calendar.map(item => ({
    ...item, date: year + "-" + item.day, kind: "Health observance", source: "Health calendar",
  }))).filter(item => item.date >= firstDay && item.date <= today).map(bindNewsRoute);
  const locations = new Map<string, Set<string>>();
  const facilityStories = galleries.flatMap(unit => unit.stories.map(story => {
    const key = storyKey(story);
    const names = locations.get(key) ?? new Set<string>();
    names.add(unit.name);
    locations.set(key, names);
    return story;
  }));
  const editorialNews = editorial.filter(story => !isBlogStory(story)).map(bindNewsRoute);
  const dated = [...editorialNews, ...facilityStories]
    .filter(story => story.date && story.date <= today).sort(byDate);
  const archive = uniqueStories(dated);
  const week = [...observances, ...archive.filter(story => story.date && story.date >= firstDay)].sort(byDate);
  const features = [...(honour.date <= today ? [honour] : []), {
    title: "Bringing health checks closer to rural communities", kind: "Community health", source: network,
    mobileHeroImage: "/images/news-media/hero-mobile/csr-health-camps.webp",
    image: "/images/csr/csr-health-camps.jpg", href: "/csr/health-wellness",
  }].map(bindNewsRoute);
  const lead = observances.find(story => story.date === today) ?? features[0];
  const slides = [lead, ...[...features, ...observances].filter(story => story.href !== lead.href)];
  // Prefer the facility edition so its artwork and playback details carry into the library.
  const library: LibraryEntry[] = uniqueStories([...facilityStories, ...editorialNews, ...observances, ...features])
    .filter(story => !isBlogStory(story) && (!story.date || story.date <= today))
    .sort(byDate)
    .map(story => {
      const key = storyKey(story);
      return { key, story, location: Array.from(locations.get(key) ?? []).join(" · ") || undefined };
    });
  return {
    today, firstDay, slides, week, library,
    recent: archive.slice(0, 6), galleries
  };
}
