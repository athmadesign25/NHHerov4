export type SopBucketSlug =
  | "clinical-excellence"
  | "technology"
  | "industry-participation"
  | "corporate-leadership";

export interface SopBucketMeta {
  slug: SopBucketSlug;
  code: "A" | "B" | "C" | "D";
  label: string;
  shortDescription: string;
  description: string;
  unitFilterEnabled?: boolean;
}

export const SOP_BUCKETS: readonly SopBucketMeta[] = [
  {
    slug: "clinical-excellence",
    code: "A",
    label: "Clinical Excellence",
    shortDescription: "Landmark surgeries, medical breakthroughs, rare clinical milestones & unit-wise outcomes.",
    description:
      "Clinical achievements, landmark or rare surgeries, medical breakthroughs, outcome-based healthcare stories, and high-impact releases across Narayana Health hospitals.",
    unitFilterEnabled: true,
  },
  {
    slug: "technology",
    code: "B",
    label: "Technology",
    shortDescription: "Robotics & LINAC launches, Clinical AI, medical equipment & digital health innovations.",
    description:
      "Robotic surgery systems, LINAC launches, new medical equipment, Clinical AI integration, digital health innovations, and healthcare technology partnerships.",
  },
  {
    slug: "industry-participation",
    code: "C",
    label: "Industry Participation",
    shortDescription: "Medical summits, conclaves, conferences, panel discussions, awards & recognitions.",
    description:
      "Participation in industry conclaves, medical summits, conferences, external speaking engagements, awards, institutional recognitions, and regional health events.",
  },
  {
    slug: "corporate-leadership",
    code: "D",
    label: "Corporate & Leadership",
    shortDescription: "Leadership interviews, podcasts, hospital launches, earnings & strategic partnerships.",
    description:
      "Leadership media engagements, management interviews, podcasts, thought-leadership commentary, corporate announcements, new unit launches, earnings, and strategic partnerships.",
  },
] as const;

export function getSopBucketBySlug(slug: string): SopBucketMeta | undefined {
  return SOP_BUCKETS.find((bucket) => bucket.slug === slug);
}

export function isSopBucketSlug(value: string): value is SopBucketSlug {
  return SOP_BUCKETS.some((bucket) => bucket.slug === value);
}

/**
 * Classifies any newsroom or facility story into one of the four official
 * Corporate Communications SOP content buckets.
 */
export function resolveSopBucket(story: {
  sopBucket?: SopBucketSlug;
  kind?: string;
  title: string;
  summary?: string;
  source?: string;
}): SopBucketSlug {
  if (story.sopBucket) return story.sopBucket;

  const kind = (story.kind || "").toLowerCase();
  const text = `${story.title} ${story.summary || ""} ${story.source || ""}`.toLowerCase();

  // Bucket B: Technology (Robotics, LINAC, AI, Drones, Smart Hospital, Dissolvable Stents, Pulsed Field Ablation, Hearing Tech)
  if (
    /\b(robotic|linac|ai\b|artificial intelligence|drone|airbound|smart hospital|pulsed field|dissolvable stent|bioresorbable|technology|digital health|genomic|telemedicine|deep brain stimulation|mitraclip)\b/.test(
      text
    )
  ) {
    return "technology";
  }

  // Bucket C: Industry Participation (Awards, Honours, Conclaves, Summits, Conferences, Updates, Walkathons, Camps, Observances)
  if (
    kind.includes("award") ||
    kind.includes("achievement") ||
    kind.includes("event") ||
    kind.includes("observance") ||
    /\b(honour|honor|merit|award|conclave|summit|conference|update 202|walkathon|camp|world .* day|panel|cme|symposium)\b/.test(
      text
    )
  ) {
    return "industry-participation";
  }

  // Bucket D: Corporate & Leadership (Podcasts, Interviews, CFO/CEO/Chairman, New Clinic/Hospital Launches, Partnerships, Revenue/Earnings, Workforce)
  if (
    kind.includes("podcast") ||
    kind.includes("press release") ||
    /\b(cfo|ceo|leadership|revenue|q[1-4]|earnings|investor|corporate|begins seeing patients|opens in|launches|partner|partnership|hearclear|workforce|employee wellbeing|strategy|outlook|growth)\b/.test(
      text
    )
  ) {
    return "corporate-leadership";
  }

  // Bucket A: Clinical Excellence (Landmark surgeries, clinical milestones, specialist explainers, patient outcomes)
  return "clinical-excellence";
}

const SPECIALITY_RULES: readonly { label: string; pattern: RegExp }[] = [
  {
    label: "Cardiology & Cardiac Sciences",
    pattern: /\b(cardiac|cardiology|heart|atrial fibrillation|ablation|stent|bypass|valve|tavi|blood pressure|hypertension|ecg|arrhythmia|angioplasty|coronary)\b/i,
  },
  {
    label: "Oncology & Cancer Care",
    pattern: /\b(cancer|oncology|tumour|tumor|linac|chemotherapy|radiation|breast cancer|lung cancer|mammography|genomic)\b/i,
  },
  {
    label: "Orthopaedics & Joint Replacement",
    pattern: /\b(orthopaed|orthoped|knee|hip replacement|acl|joint|spine|posture|arthritis|bone)\b/i,
  },
  {
    label: "Neurology & Neurosurgery",
    pattern: /\b(neuro|brain|stroke|epilepsy|seizure|dementia|deep brain|parkinson|alzheimer)\b/i,
  },
  {
    label: "Gastroenterology & Hepatology",
    pattern: /\b(liver|gastro|gerd|digestive|bloating|cirrhosis|probiotic|gut|abdomen|hepat)\b/i,
  },
  {
    label: "Paediatrics & Neonatology",
    pattern: /\b(neonatal|preterm|twins|nicu|paediatric|pediatric|children|child|newborn|infant)\b/i,
  },
  {
    label: "Nephrology & Urology",
    pattern: /\b(dialysis|kidney|renal|nephro|urology)\b/i,
  },
  {
    label: "Haematology & BMT",
    pattern: /\b(haematology|hematology|sickle cell|bone marrow|leukaemia|leukemia|blood disorder)\b/i,
  },
  {
    label: "ENT & Hearing Care",
    pattern: /\b(hearing|audiology|ent\b|cochlear|ear|hearclear)\b/i,
  },
  {
    label: "Preventive & Community Health",
    pattern: /\b(hiv|aids|walkathon|screening camp|misinformation|sleep|winter weight|sugar|diabetes|rural|community health|wellbeing)\b/i,
  },
];

function normalizeSpecialityLabel(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  for (const rule of SPECIALITY_RULES) {
    if (rule.pattern.test(cleaned)) return rule.label;
  }
  return cleaned;
}

/**
 * Resolves clinical speciality labels for a news/media story using explicit
 * doctor/story metadata first, then lightweight keyword matching.
 */
export function resolveStorySpecialities(story: {
  specialities?: string[];
  title: string;
  summary?: string;
  source?: string;
  kind?: string;
}): string[] {
  const found = new Set<string>();
  for (const item of story.specialities ?? []) {
    const normalized = normalizeSpecialityLabel(item);
    if (normalized) found.add(normalized);
  }
  if (found.size > 0) return Array.from(found);

  const text = `${story.title} ${story.summary || ""} ${story.source || ""}`;
  for (const rule of SPECIALITY_RULES) {
    if (rule.pattern.test(text)) found.add(rule.label);
  }
  return Array.from(found);
}
