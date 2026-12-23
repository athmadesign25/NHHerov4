import { getDesign3BookingSlots } from "@/features/booking/design3Availability";
import { DESIGN16_BOOKING_DAYS, indiaDate } from "@/features/booking/appointmentTime";
import { resolveSearchCardBookingDoctor } from "@/features/search/design20Directory";
import { inferGender } from "@/lib/searchService";
import { analyzePulseIntent } from "./pulseClinicalEngine";
import type { PagePulseContext } from "./pageContext";
import {
  BANGALORE_AREAS,
  NH_ALL_CITIES,
  getSearchResults,
  parseLocationSelection,
  resolveHospitalArea,
  type DoctorCardData,
  type SearchResultsData,
  type TreatmentItemData,
} from "./searchData";

export interface PulseFollowupResponse {
  /** Warm empathetic understanding line tailored to what the patient asked or feels. */
  introText: string;
  /** Hyper-personalized clinical guidance grounded in live API doctors, areas, slots & tests. */
  narrative: string;
  /** 1–2 live matched doctors rendered with full SearchDoctorCard (mode tags, area, in-place V2 booking). */
  doctors: DoctorCardData[];
  /** Live API matched treatments / procedures when relevant to the follow-up. */
  treatments: TreatmentItemData[];
  /** Live API matched related specialties when relevant to the follow-up. */
  relatedSpecialties: string[];
  /** Optional consultation mode hint when the user asked specifically for video or hospital visits. */
  preferredVisitMode?: "video" | "hospital";
  /** Location context used for the live lookup (e.g. "Bangalore · HSR Layout"). */
  resolvedLocation: string;
  /** Next-step follow-up chips dynamically tailored to the live results. */
  followupChips: string[];
}

export interface PulseFollowupParams {
  prompt: string;
  activeQuery: string;
  selectedLocation: string;
  currentResults: SearchResultsData;
  previousPrompts?: string[];
  /** Present when Pulse is opened from a clinical detail/content page FAB. */
  pageContext?: PagePulseContext;
}

function detectMentionedLocation(prompt: string, fallbackLocation: string): { location: string; areaMentioned?: string; changed: boolean } {
  const lower = prompt.toLowerCase();

  // Check Bangalore neighbourhoods first
  for (const area of BANGALORE_AREAS) {
    const token = area.toLowerCase();
    const shortToken = token.replace(/\s+(layout|road|town)$/i, "");
    if (lower.includes(token) || (shortToken.length >= 3 && new RegExp(`\\b${shortToken}\\b`, "i").test(lower))) {
      return { location: `Bangalore · ${area}`, areaMentioned: area, changed: true };
    }
  }
  if (/\bhealth city\b|\bnics\b|\bmazumdar\b/i.test(lower)) {
    return { location: "Bangalore · Bommasandra", areaMentioned: "Bommasandra", changed: true };
  }

  // Check other supported cities
  for (const city of NH_ALL_CITIES) {
    if (city.toLowerCase() === "bangalore") continue;
    if (new RegExp(`\\b${city.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(lower)) {
      return { location: city, changed: true };
    }
  }
  if (/\bbengaluru\b|\bbangalore\b/i.test(lower)) {
    return { location: "Bangalore", changed: false };
  }

  return { location: fallbackLocation, changed: false };
}

function extractClinicalSearchTerm(prompt: string, activeQuery: string): { searchTerm: string; isNewTopic: boolean } {
  const lower = prompt.toLowerCase().trim();

  // Purely conversational refinements stay anchored to the current active search query
  const isPureRefinement =
    /\b(compare|first two|difference|versus|\bvs\b|help me choose|which doctor|who should i|recommend|not sure|confused|tomorrow|today|earliest|soonest|available|slot|timing|schedule|video|online|tele|hospital visit|in-person|clinic|cost|fee|price|insurance|cashless|female|lady|woman|senior|experienced|nearby|near me|closest)\b/i.test(
      lower
    );

  // Explicit clinical topics / symptoms / specialties that should ALWAYS query the live API
  const clinicalTopicPatterns: Array<{ pattern: RegExp; query: string }> = [
    { pattern: /\b(headache|migraine|head pain|vertigo|dizz)\b/i, query: "headache neurology" },
    { pattern: /\b(chest pain|heart|cardio|cardiac|palpitation|bypass|ecg|echo|angio|bp|blood pressure)\b/i, query: "cardiology" },
    { pattern: /\b(knee|joint|arthritis|ortho|bone|fracture|ligament|shoulder|hip)\b/i, query: "orthopaedics" },
    { pattern: /\b(back pain|spine|slip disc|sciatica|neck pain)\b/i, query: "spine orthopaedics" },
    { pattern: /\b(cancer|oncol|tumor|tumour|chemo|radiation|biopsy|lump)\b/i, query: "oncology" },
    { pattern: /\b(stomach|acidity|gastric|abdom|digest|liver|gastro|ulcer|constipat)\b/i, query: "gastroenterology" },
    { pattern: /\b(diabetes|sugar|thyroid|endo|hormone|pcos|metabolic)\b/i, query: "endocrinology" },
    { pattern: /\b(kidney|renal|stone|urine|urolog|nephro|dialysis)\b/i, query: "nephrology" },
    { pattern: /\b(cough|asthma|lung|pulmon|wheez|breath|bronch)\b/i, query: "pulmonology" },
    { pattern: /\b(pregnan|gynaec|gynec|period|maternity|obstet|fertility)\b/i, query: "gynaecology" },
    { pattern: /\b(child|baby|infant|pediatric|paediatric|kid|vaccination)\b/i, query: "paediatrics" },
    { pattern: /\b(skin|rash|itch|acne|hair fall|dermat|eczema|allergy)\b/i, query: "dermatology" },
    { pattern: /\b(ear|nose|throat|sinus|tonsil|hearing|ent)\b/i, query: "ent" },
    { pattern: /\b(eye|vision|cataract|ophthal|blurry)\b/i, query: "ophthalmology" },
    { pattern: /\b(fever|cold|flu|viral|fatigue|infection|general medicine)\b/i, query: "general medicine" },
    { pattern: /\b(stroke|seizure|epilepsy|numbness|neuro|brain|parkinson)\b/i, query: "neurology" },
  ];

  const matchedTopic = clinicalTopicPatterns.find((entry) => entry.pattern.test(lower));
  if (matchedTopic) {
    const activeLower = activeQuery.toLowerCase();
    const sameAsCurrent =
      activeLower.includes(matchedTopic.query.split(" ")[0]) ||
      (matchedTopic.query === "cardiology" && /cardiac|cardio|heart|chest/i.test(activeLower)) ||
      (matchedTopic.query === "orthopaedics" && /ortho|knee|joint|bone/i.test(activeLower)) ||
      (matchedTopic.query === "headache neurology" && /headache|migraine|neuro/i.test(activeLower));
    return { searchTerm: matchedTopic.query, isNewTopic: !sameAsCurrent };
  }

  // Named doctor query ("tell me about Dr. ...")
  const docNameMatch = prompt.match(/\bdr\.?\s+[a-z][a-z.\s]{2,32}/i);
  if (docNameMatch) {
    return { searchTerm: docNameMatch[0].trim(), isNewTopic: true };
  }

  if (isPureRefinement) {
    return { searchTerm: activeQuery || "cardiology", isNewTopic: false };
  }

  // Strip filler phrasing so free-text symptoms hit the search API cleanly
  const cleaned = prompt
    .replace(/^(i have|i am having|i'm having|suffering from|feeling|tell me about|show me|find me|looking for|need a|need|can i|what about|do you have)\s+/i, "")
    .replace(/[?!.]+$/, "")
    .trim();

  if (cleaned.length >= 3 && cleaned.toLowerCase() !== activeQuery.toLowerCase()) {
    return { searchTerm: cleaned, isNewTopic: true };
  }

  return { searchTerm: activeQuery || cleaned || "cardiology", isNewTopic: false };
}

function describeDoctorArea(doctor: DoctorCardData): string {
  const area = resolveHospitalArea(doctor.hospital, doctor.city);
  return area ? `${area} (${doctor.hospital.replace(/,\s*(Bangalore|Bengaluru)\b/gi, "").trim()})` : doctor.hospital;
}

function describeMode(doctor: DoctorCardData): string {
  if (doctor.consultationType === "video" || doctor.isVideoConsult) return "video consultations";
  if (doctor.consultationType === "in-person") return "in-person hospital visits";
  return "both hospital visits and video consultations";
}

function nextRealSlotSummary(doctor: DoctorCardData, targetDayOffset: 0 | 1, mode: "hospital" | "video"): string | null {
  try {
    const bookingDoc = resolveSearchCardBookingDoctor(doctor);
    const dateStr = indiaDate(Date.now(), targetDayOffset);
    const hospital = bookingDoc.locations?.[0]?.name ?? bookingDoc.hospital;
    const slots = getDesign3BookingSlots(
      bookingDoc.id,
      dateStr,
      mode,
      hospital,
      new Date(),
      DESIGN16_BOOKING_DAYS,
      "d20"
    );
    const open = slots.filter((s) => s.available);
    if (open.length > 0) {
      return `${open[0].time} (${open.length} slots open)`;
    }
    // Check next day if today's slots have already passed
    const fallbackDate = indiaDate(Date.now(), targetDayOffset + 1);
    const nextSlots = getDesign3BookingSlots(
      bookingDoc.id,
      fallbackDate,
      mode,
      hospital,
      new Date(),
      DESIGN16_BOOKING_DAYS,
      "d20"
    ).filter((s) => s.available);
    if (nextSlots.length > 0) {
      return `next available ${nextSlots[0].time}`;
    }
  } catch {
    // Graceful fallback if schedule lookup isn't applicable
  }
  return null;
}

function buildDynamicFollowupChips(params: {
  doctors: DoctorCardData[];
  treatments: TreatmentItemData[];
  relatedSpecialties: string[];
  placeLabel: string;
  usedIntent: string;
}): string[] {
  const chips: string[] = [];
  if (params.usedIntent !== "availability") {
    chips.push("Who's available tomorrow?");
  }
  if (params.usedIntent !== "video") {
    chips.push("Show video consultation doctors");
  }
  if (params.usedIntent !== "compare" && params.doctors.length >= 2) {
    chips.push(`Compare ${params.doctors[0].name.split(" ").slice(0, 2).join(" ")} & ${params.doctors[1].name.split(" ").slice(0, 2).join(" ")}`);
  }
  if (params.usedIntent !== "tests" && params.treatments.length > 0) {
    chips.push(`What tests or procedures are needed?`);
  }
  if (params.usedIntent !== "location" && /bangalore/i.test(params.placeLabel) && !/hsr/i.test(params.placeLabel)) {
    chips.push("Closest doctors to HSR Layout");
  } else if (params.usedIntent !== "help") {
    chips.push("Help me choose the right specialist");
  }
  return Array.from(new Set(chips)).slice(0, 3);
}

/**
 * Live-API-backed Pulse AI follow-up resolver.
 * Always responds in 3 clear layers:
 *   1. Empathetic human acknowledgement (introText)
 *   2. Personalized guidance grounded in live API doctors, areas, slots & treatments (narrative)
 *   3. Hyper-personalized doctor cards + live treatments/specialties + smart next chips
 */
export async function resolveLivePulseFollowup({
  prompt,
  activeQuery,
  selectedLocation,
  currentResults,
  previousPrompts = [],
  pageContext,
}: PulseFollowupParams): Promise<PulseFollowupResponse> {
  const cleanPrompt = prompt.trim();
  const lower = cleanPrompt.toLowerCase();

  const { location: targetLocation, areaMentioned, changed: locationChanged } =
    detectMentionedLocation(cleanPrompt, selectedLocation);
  const { city, area } = parseLocationSelection(targetLocation);
  const placeLabel = area ? `${area}, ${city}` : city;

  const wantsPageSummary = Boolean(
    pageContext &&
      /\b(summarize|summary|summarise|tldr|tl;dr|key points|overview|this page|this article|this test|this hospital|explain simply|what is this|brief me|takeaways)\b/i.test(
        lower
      )
  );
  const wantsPagePrepOrRecovery = Boolean(
    pageContext &&
      /\b(preparation|prepare|recovery|aftercare|what to expect|when is this urgent|warning signs|risks|side effects)\b/i.test(
        lower
      )
  );
  const wantsPageDoctors = Boolean(
    pageContext &&
      /\b(find doctors|find top specialists|find related doctors|doctors for this|doctors here|who treats this|specialists for this|specialist for this)\b/i.test(
        lower
      )
  );

  const { searchTerm, isNewTopic } =
    wantsPageSummary || wantsPagePrepOrRecovery || wantsPageDoctors
      ? { searchTerm: pageContext?.searchTopic || activeQuery || "cardiology", isNewTopic: false }
      : extractClinicalSearchTerm(cleanPrompt, activeQuery);

  const wantsVideo = /\b(video|online|tele|remote|virtual|from home)\b/i.test(lower);
  const wantsInPerson = /\b(in[- ]?person|hospital visit|clinic visit|opd|walk[- ]?in)\b/i.test(lower);
  const wantsCompare = /\b(compare|difference|versus|\bvs\b|first two|both doctors)\b/i.test(lower);
  const wantsAvailability = /\b(tomorrow|today|available|earliest|soonest|next slot|timing|schedule|open slot)\b/i.test(lower);
  const wantsHelpChoosing = /\b(help me choose|which doctor|who should i|recommend|not sure|confused|best doctor|suggest|guide me)\b/i.test(lower);
  const wantsTests = /\b(test|tests|scan|mri|ecg|echo|x-?ray|blood|checkup|lab|diagnos|investigat|procedure|treatment)\b/i.test(lower);
  const wantsCost = /\b(cost|fee|price|charge|insurance|cashless|tpa|package|afford)\b/i.test(lower);
  const wantsFemale = /\b(female|lady|woman)\s*(doctor|specialist|consultant|cardiologist|neurologist|surgeon)?\b/i.test(lower);
  const wantsPediatric = /\b(child|kid|baby|infant|paed|pediatric|son|daughter)\b/i.test(lower);
  const isGreeting = /^(hi|hello|hey|namaste|good morning|good evening|help)\b[!.?]*$/i.test(lower);

  // ── 1. Fetch live API results whenever topic/location changes or we need fresh care data ──
  let liveResults: SearchResultsData = currentResults;
  const shouldFetchLive =
    isNewTopic ||
    locationChanged ||
    currentResults.doctors.length === 0 ||
    (wantsTests && currentResults.treatments.length === 0);

  if (shouldFetchLive && !isGreeting) {
    try {
      const fetched = await getSearchResults(searchTerm, targetLocation);
      if (fetched.doctors.length > 0 || fetched.treatments.length > 0 || fetched.relatedSpecialties.length > 0) {
        liveResults = fetched;
      }
    } catch {
      // Keep currentResults gracefully if network fails
    }
  }

  let pool = liveResults.doctors.length > 0 ? liveResults.doctors : currentResults.doctors;
  const liveTreatments = (liveResults.treatments.length > 0 ? liveResults.treatments : currentResults.treatments).slice(0, 3);
  const liveSpecialties = (liveResults.relatedSpecialties.length > 0 ? liveResults.relatedSpecialties : currentResults.relatedSpecialties).slice(0, 4);

  // Apply preference filters cleanly without ever stranding the user with 0 cards
  if (wantsFemale) {
    const femaleMatches = pool.filter((d) => inferGender(d.name) === "female");
    if (femaleMatches.length > 0) pool = femaleMatches;
  }
  if (wantsPediatric) {
    const pediaMatches = pool.filter((d) => /paed|pediat|child/i.test(d.speciality));
    if (pediaMatches.length > 0) pool = pediaMatches;
  }
  if (wantsVideo) {
    const videoMatches = pool.filter((d) => d.consultationType === "video" || d.consultationType === "both" || d.isVideoConsult);
    if (videoMatches.length > 0) pool = videoMatches;
  } else if (wantsInPerson) {
    const inPersonMatches = pool.filter((d) => d.consultationType !== "video" && !d.isVideoConsult);
    if (inPersonMatches.length > 0) pool = inPersonMatches;
  }

  // Match explicit doctor name if user asked about a specific consultant
  const namedDoctor = pool.find((d) => {
    const cleanName = d.name.toLowerCase().replace(/^dr\.?\s*/i, "");
    const parts = cleanName.split(/\s+/).filter((p) => p.length >= 4);
    return parts.some((p) => lower.includes(p));
  });

  // ── 1A. Page Summary (opened from a detail page FAB) ──
  if (wantsPageSummary && pageContext) {
    const leadSnippet = pageContext.keyExcerpts[0] || pageContext.description;
    const secondSnippet = pageContext.keyExcerpts[1];
    const sectionsNote =
      pageContext.sectionHeadings.length > 0
        ? ` Key areas covered on this page include ${pageContext.sectionHeadings.slice(0, 4).join(", ")}.`
        : "";
    const topDoc = pool[0];
    const doctorCue = topDoc
      ? ` If you’d like personalised medical advice on ${pageContext.title}, you can consult ${topDoc.name} (${topDoc.speciality}) at ${describeDoctorArea(topDoc)} right below.`
      : "";

    const summaryBody = leadSnippet
      ? `${leadSnippet}${secondSnippet && leadSnippet.length < 180 ? ` ${secondSnippet}` : ""}${sectionsNote}${doctorCue}`
      : `This page walks you through ${pageContext.title} at Narayana Health.${sectionsNote}${doctorCue}`;

    return {
      introText: `Here’s a clear, plain-English summary of ${pageContext.title} so you can get the essentials right away.`,
      narrative: summaryBody,
      doctors: topDoc ? [topDoc] : [],
      treatments: liveTreatments.slice(0, 2),
      relatedSpecialties: liveSpecialties.slice(0, 3),
      resolvedLocation: targetLocation,
      followupChips: [
        "Find doctors for this",
        "Who's available tomorrow?",
        "Show video consultation doctors",
      ],
    };
  }

  // ── 1B. Page Preparation / Recovery / Urgent Guidance ──
  if (wantsPagePrepOrRecovery && pageContext) {
    const matchingExcerpt = pageContext.keyExcerpts.find((p) =>
      /prepar|fast|recover|after|risk|emergenc|urgent|symptom|warning|consult/i.test(p)
    );
    const isUrgentQ = /urgent|emergenc|warning/i.test(lower);
    const topDoc = pool[0];
    const guidance = matchingExcerpt
      ? `${matchingExcerpt}${topDoc ? ` For a tailored plan based on your health history, ${topDoc.name} at ${describeDoctorArea(topDoc)} can review your reports before you proceed.` : ""}`
      : isUrgentQ
        ? `Seek immediate emergency care (dial 1062 or visit our 24/7 Emergency department) if symptoms around ${pageContext.title} come on suddenly, worsen rapidly, or involve chest pain, severe breathlessness, fainting, or sudden weakness. For non-emergency evaluation, ${topDoc ? `${topDoc.name} at ${describeDoctorArea(topDoc)}` : `our specialists in ${placeLabel}`} can assess you promptly.`
        : `Before any visit or procedure for ${pageContext.title}, keep recent prescriptions, lab reports, and imaging handy. Our care team will confirm exact fasting, medication adjustments, and recovery milestones during your consultation${topDoc ? ` — you can book with ${topDoc.name} below` : ""}.`;

    return {
      introText: isUrgentQ
        ? `It’s always smart to check warning signs early for ${pageContext.title}.`
        : `Knowing what to expect ahead of time makes ${pageContext.title} feel much easier.`,
      narrative: guidance,
      doctors: topDoc ? [topDoc] : [],
      treatments: liveTreatments.slice(0, 2),
      relatedSpecialties: [],
      resolvedLocation: targetLocation,
      followupChips: [
        "Find doctors for this",
        "Summarize this page",
        "Who's available tomorrow?",
      ],
    };
  }

  // ── 1C. Find Doctors Out of This Page ──
  if (wantsPageDoctors && pageContext && pool.length > 0) {
    // If on a specific hospital detail page, prioritize doctors practicing at that unit
    const pageUnitLower = pageContext.title.toLowerCase();
    const unitMatched =
      pageContext.kind === "hospital"
        ? pool.filter(
            (d) =>
              d.hospital.toLowerCase().includes(pageUnitLower) ||
              pageUnitLower.includes(d.hospital.toLowerCase().replace(/,\s*bangalore/i, "").trim())
          )
        : [];
    const selectedPool = unitMatched.length > 0 ? unitMatched : pool;
    const picked = selectedPool.slice(0, 2);
    const slotNote = nextRealSlotSummary(picked[0], 1, wantsVideo ? "video" : "hospital");

    return {
      introText: `Here are the top Narayana Health specialists matched directly to ${pageContext.title} near ${placeLabel}.`,
      narrative:
        picked.length >= 2
          ? `We recommend ${picked[0].name} (${picked[0].speciality}) at ${describeDoctorArea(picked[0])}${slotNote ? ` — slots open tomorrow from ${slotNote}` : ""} or ${picked[1].name} (${picked[1].speciality}) at ${describeDoctorArea(picked[1])}. Tap Book on either card below to choose your specialty, clinic, and time without leaving this page.`
          : `We recommend ${picked[0].name} (${picked[0].speciality}) at ${describeDoctorArea(picked[0])}${slotNote ? `, with slots open tomorrow from ${slotNote}` : ""}. Tap Book below to schedule right here without leaving this page.`,
      doctors: picked,
      treatments: liveTreatments.slice(0, 2),
      relatedSpecialties: [],
      resolvedLocation: targetLocation,
      followupChips: [
        "Summarize this page",
        "Compare the first two",
        "Show video consultation doctors",
      ],
    };
  }

  // ── 2. Greeting ──
  if (isGreeting) {
    const topDoc = pool[0];
    return {
      introText: "Hi there — I’m Pulse, your Narayana Health care guide.",
      narrative: `I can help you narrow down specialists in ${placeLabel}, compare doctors, check tomorrow’s real slots, or suggest the right department for any symptoms you’re experiencing. What feels most helpful right now?`,
      doctors: topDoc ? [topDoc] : [],
      treatments: [],
      relatedSpecialties: liveSpecialties,
      resolvedLocation: targetLocation,
      followupChips: buildDynamicFollowupChips({
        doctors: pool,
        treatments: liveTreatments,
        relatedSpecialties: liveSpecialties,
        placeLabel,
        usedIntent: "greeting",
      }),
    };
  }

  // ── 3. Compare the first two (or named) doctors ──
  if (wantsCompare && pool.length >= 2) {
    const [first, second] = pool;
    const firstArea = describeDoctorArea(first);
    const secondArea = describeDoctorArea(second);
    return {
      introText: "Comparing specialists side by side makes this decision much easier.",
      narrative: `${first.name} (${first.speciality}${first.experience ? `, ${first.experience}` : ""}) practices at ${firstArea} and offers ${describeMode(first)} — ideal if you want senior tertiary-care leadership. ${second.name} (${second.speciality}${second.experience ? `, ${second.experience}` : ""}) practices at ${secondArea} with ${describeMode(second)}, making them a strong choice for timely follow-ups and flexible clinic access. You can book directly with either doctor below.`,
      doctors: [first, second],
      treatments: [],
      relatedSpecialties: [],
      resolvedLocation: targetLocation,
      followupChips: buildDynamicFollowupChips({
        doctors: pool,
        treatments: liveTreatments,
        relatedSpecialties: liveSpecialties,
        placeLabel,
        usedIntent: "compare",
      }),
    };
  }

  // ── 4. Availability ("Who's available tomorrow / today / earliest slot?") ──
  if (wantsAvailability && pool.length > 0) {
    const askTomorrow = /tomorrow/i.test(lower);
    const dayOffset: 0 | 1 = askTomorrow ? 1 : 0;
    const dayWord = askTomorrow ? "tomorrow" : "today";
    const mode: "hospital" | "video" = wantsVideo ? "video" : "hospital";
    const topTwo = pool.slice(0, 2);

    const slotNotes = topTwo.map((doc) => {
      const slotText = nextRealSlotSummary(doc, dayOffset, mode);
      const areaLabel = resolveHospitalArea(doc.hospital, doc.city) || doc.city || placeLabel;
      return slotText
        ? `${doc.name} (${areaLabel}) from ${slotText}`
        : `${doc.name} (${areaLabel}) with open ${mode === "video" ? "video" : "OPD"} slots`;
    });

    return {
      introText: `I checked live ${dayWord} availability near ${placeLabel} so you don’t have to hunt for a slot.`,
      narrative: `Here are the earliest open options: ${slotNotes.join(", and ")}. Tap Book on either card below to pick your exact time right here without leaving your search.`,
      doctors: topTwo,
      treatments: [],
      relatedSpecialties: [],
      preferredVisitMode: wantsVideo ? "video" : undefined,
      resolvedLocation: targetLocation,
      followupChips: buildDynamicFollowupChips({
        doctors: pool,
        treatments: liveTreatments,
        relatedSpecialties: liveSpecialties,
        placeLabel,
        usedIntent: "availability",
      }),
    };
  }

  // ── 5. Help me choose ──
  if (wantsHelpChoosing && pool.length > 0) {
    const leadDoc = pool[0];
    const altDoc = pool.find((d) => d.id !== leadDoc.id && resolveHospitalArea(d.hospital, d.city) !== resolveHospitalArea(leadDoc.hospital, leadDoc.city)) ?? pool[1];
    const picked = altDoc ? [leadDoc, altDoc] : [leadDoc];
    return {
      introText: "It’s completely normal to feel unsure where to start — let’s narrow this down for you.",
      narrative: altDoc
        ? `For comprehensive evaluation or a second opinion on "${activeQuery || searchTerm}", start with ${leadDoc.name} (${leadDoc.speciality}) at ${describeDoctorArea(leadDoc)}. If convenience or clinic proximity matters more, ${altDoc.name} at ${describeDoctorArea(altDoc)} offers ${describeMode(altDoc)}. Tell me your preferred Bangalore area or if you’d like a quick video call first.`
        : `Based on your search for "${activeQuery || searchTerm}" in ${placeLabel}, ${leadDoc.name} (${leadDoc.speciality}) at ${describeDoctorArea(leadDoc)} is our strongest match with ${describeMode(leadDoc)}.`,
      doctors: picked,
      treatments: liveTreatments.slice(0, 2),
      relatedSpecialties: [],
      resolvedLocation: targetLocation,
      followupChips: buildDynamicFollowupChips({
        doctors: pool,
        treatments: liveTreatments,
        relatedSpecialties: liveSpecialties,
        placeLabel,
        usedIntent: "help",
      }),
    };
  }

  // ── 6. Specific Doctor Follow-up ──
  if (namedDoctor) {
    const tomorrowSlot = nextRealSlotSummary(namedDoctor, 1, wantsVideo ? "video" : "hospital");
    return {
      introText: `Here’s a closer look at ${namedDoctor.name} to help you decide with confidence.`,
      narrative: `${namedDoctor.name} is a ${namedDoctor.speciality}${namedDoctor.experience ? ` with ${namedDoctor.experience}` : ""}, practicing at ${describeDoctorArea(namedDoctor)}. They support ${describeMode(namedDoctor)}${tomorrowSlot ? `, with slots available tomorrow starting ${tomorrowSlot}` : ""}. You can book directly from their card below.`,
      doctors: [namedDoctor],
      treatments: liveTreatments.slice(0, 2),
      relatedSpecialties: [],
      preferredVisitMode: wantsVideo ? "video" : undefined,
      resolvedLocation: targetLocation,
      followupChips: [
        `Compare with another specialist`,
        `Check today's slots`,
        `What tests should I bring?`,
      ],
    };
  }

  // ── 7. Video or In-Person Mode Preference ──
  if ((wantsVideo || wantsInPerson) && !isNewTopic && pool.length > 0) {
    const picked = pool.slice(0, 2);
    const names = picked.map((d) => `${d.name} (${resolveHospitalArea(d.hospital, d.city) || d.city})`).join(" and ");
    return {
      introText: wantsVideo
        ? "Consulting from home is a comfortable first step — here are your best video-ready options."
        : `Got it — seeing a specialist in person gives real peace of mind. Here are top hospital-visit matches near ${placeLabel}.`,
      narrative: wantsVideo
        ? `Based on live availability for "${activeQuery || searchTerm}", ${names} offer online video consultations where they can review your symptoms, reports, and next steps directly.`
        : `For an in-person evaluation near ${placeLabel}, we recommend ${names}. You can choose your preferred hospital or clinic right inside the booking pop-up below.`,
      doctors: picked,
      treatments: [],
      relatedSpecialties: [],
      preferredVisitMode: wantsVideo ? "video" : "hospital",
      resolvedLocation: targetLocation,
      followupChips: buildDynamicFollowupChips({
        doctors: pool,
        treatments: liveTreatments,
        relatedSpecialties: liveSpecialties,
        placeLabel,
        usedIntent: "video",
      }),
    };
  }

  // ── 8. Location / Bangalore Area Refinement ──
  if (locationChanged && !isNewTopic && pool.length > 0) {
    const picked = pool.slice(0, 2);
    const exactAreaMatches = areaMentioned
      ? picked.filter((d) => resolveHospitalArea(d.hospital, d.city).toLowerCase() === areaMentioned.toLowerCase())
      : picked;
    const areaNote = areaMentioned && exactAreaMatches.length > 0
      ? `Right around ${areaMentioned}, ${exactAreaMatches.map((d) => d.name).join(" and ")} are available for "${activeQuery || searchTerm}".`
      : `Near ${placeLabel}, we’ve prioritized the closest Narayana Health specialists for "${activeQuery || searchTerm}", starting with ${picked[0].name} at ${describeDoctorArea(picked[0])}.`;

    return {
      introText: `Travel time matters when you’re not feeling your best — here’s the closest care near ${placeLabel}.`,
      narrative: `${areaNote} You can also switch between nearby clinics or a video consult inside Book below.`,
      doctors: picked,
      treatments: [],
      relatedSpecialties: [],
      resolvedLocation: targetLocation,
      followupChips: buildDynamicFollowupChips({
        doctors: pool,
        treatments: liveTreatments,
        relatedSpecialties: liveSpecialties,
        placeLabel,
        usedIntent: "location",
      }),
    };
  }

  // ── 9. Diagnostic Tests / Treatments / Procedures ──
  if (wantsTests) {
    const picked = pool.slice(0, 1);
    const testNames = liveTreatments.map((t) => t.title);
    const testSummary = testNames.length > 0
      ? `commonly recommended evaluations include ${testNames.join(", ")}`
      : `our specialists typically start with a targeted clinical evaluation and same-day diagnostic imaging or lab work`;

    return {
      introText: "Knowing which tests to expect ahead of time helps you feel prepared.",
      narrative: `For "${isNewTopic ? searchTerm : activeQuery || searchTerm}", ${testSummary}. ${picked[0] ? `${picked[0].name} at ${describeDoctorArea(picked[0])} can confirm exactly which investigations you need before you book any scan.` : ""}`,
      doctors: picked,
      treatments: liveTreatments,
      relatedSpecialties: liveSpecialties.slice(0, 3),
      resolvedLocation: targetLocation,
      followupChips: buildDynamicFollowupChips({
        doctors: pool,
        treatments: liveTreatments,
        relatedSpecialties: liveSpecialties,
        placeLabel,
        usedIntent: "tests",
      }),
    };
  }

  // ── 10. Consultation Fees / Insurance / Packages ──
  if (wantsCost) {
    const picked = pool.slice(0, 1);
    return {
      introText: "Transparent pricing shouldn’t be a surprise — here’s what to expect.",
      narrative: `Standard specialist consultations at Narayana Health in ${placeLabel} typically start around ₹1,500, and cashless hospitalisation is supported across 35+ major insurance providers and TPAs. ${picked[0] ? `You can preview exact slot fees for ${picked[0].name} right inside the booking window below before confirming.` : ""}`,
      doctors: picked,
      treatments: liveTreatments.slice(0, 2),
      relatedSpecialties: [],
      resolvedLocation: targetLocation,
      followupChips: [
        "Who's available tomorrow?",
        "Show video consultation doctors",
        "What tests or procedures are needed?",
      ],
    };
  }

  // ── 11. New Symptom / Condition / Specialty / Open Clinical Query (Live API Personalized!) ──
  const triage = analyzePulseIntent(cleanPrompt, previousPrompts, targetLocation);
  const topDocs = pool.slice(0, 2);
  const topSpecLabel =
    liveSpecialties.slice(0, 2).join(" and ") ||
    (triage.specialty && triage.specialty !== "General" ? triage.specialty : topDocs[0]?.speciality) ||
    "Internal Medicine";

  const isHeadache = /headache|migraine|vertigo|dizz/i.test(lower);
  const isSymptomTone = /pain|ache|headache|migraine|fever|cough|swell|itch|rash|bleed|burn|numb|dizz|vertigo|tired|fatigue|nausea|vomit|breath|i have|suffering|feeling/i.test(lower);

  const introText = isHeadache
    ? "Sorry you’re dealing with a headache — it can really take a toll on your day."
    : isSymptomTone
      ? `I hear you — dealing with "${cleanPrompt}" can be genuinely uncomfortable, and we’re here to help.`
      : `Here’s what I found from our live Narayana Health directory in ${placeLabel} for "${cleanPrompt}".`;

  const doctorHighlight =
    topDocs.length >= 2
      ? `We’d suggest starting with ${topDocs[0].name} (${topDocs[0].speciality}) at ${describeDoctorArea(topDocs[0])} or ${topDocs[1].name} at ${describeDoctorArea(topDocs[1])}`
      : topDocs[0]
        ? `We’d suggest consulting ${topDocs[0].name} (${topDocs[0].speciality}) at ${describeDoctorArea(topDocs[0])}`
        : `Our ${topSpecLabel} care team in ${placeLabel} is ready to guide you`;

  const treatmentNote =
    liveTreatments.length > 0
      ? ` Relevant care options include ${liveTreatments.slice(0, 2).map((t) => t.title).join(" and ")}.`
      : "";

  const narrative = `For this, our ${topSpecLabel} specialists are the best place to start. ${doctorHighlight}.${treatmentNote}`;

  return {
    introText,
    narrative,
    doctors: topDocs,
    treatments: liveTreatments,
    relatedSpecialties: liveSpecialties.slice(0, 3),
    preferredVisitMode: wantsVideo ? "video" : wantsInPerson ? "hospital" : undefined,
    resolvedLocation: targetLocation,
    followupChips: buildDynamicFollowupChips({
      doctors: pool,
      treatments: liveTreatments,
      relatedSpecialties: liveSpecialties,
      placeLabel,
      usedIntent: "clinical",
    }),
  };
}
