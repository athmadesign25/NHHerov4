export type PagePulseKind =
  | "procedure"
  | "disease"
  | "symptom"
  | "diagnostic"
  | "hospital"
  | "speciality"
  | "article"
  | "story"
  | "leadership"
  | "doctor"
  | "general";

export interface PagePulseContext {
  title: string;
  pathname: string;
  kind: PagePulseKind;
  /** Clean query sent to the live search API to fetch matching doctors & care for this page. */
  searchTopic: string;
  /** Short intro/meta description extracted from the page. */
  description: string;
  /** Key H2/H3 section headings present on the page. */
  sectionHeadings: string[];
  /** Meaningful content paragraphs extracted from `<main>` for accurate page summaries. */
  keyExcerpts: string[];
  /** Tailored quick chips shown directly above Ask Pulse when opened from this page. */
  quickChips: string[];
}

function classifyPageKind(pathname: string): PagePulseKind {
  if (pathname.startsWith("/procedures") || pathname.startsWith("/treatments")) return "procedure";
  if (pathname.startsWith("/diseases") || pathname.startsWith("/disease")) return "disease";
  if (pathname.startsWith("/symptoms")) return "symptom";
  if (pathname.startsWith("/diagnostics") || pathname.startsWith("/lab-tests")) return "diagnostic";
  if (pathname.startsWith("/hospitals") || pathname.startsWith("/clinics")) return "hospital";
  if (pathname.startsWith("/specialities")) return "speciality";
  if (pathname.startsWith("/insights/patient-stories")) return "story";
  if (pathname.startsWith("/blog") || pathname.startsWith("/articles") || pathname.startsWith("/news-media") || pathname.startsWith("/insights")) {
    return "article";
  }
  if (pathname.startsWith("/leadership")) return "leadership";
  if (pathname.startsWith("/doctors")) return "doctor";
  return "general";
}

function cleanText(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

function deriveSearchTopic(title: string, kind: PagePulseKind, description: string): string {
  const combined = `${title} ${description}`.toLowerCase();

  // Map rich clinical pages to crisp directory-friendly search queries when titles are editorial/narrative
  if (kind === "story" || kind === "article" || kind === "leadership") {
    if (/heart|cardiac|cardio|valve|bypass|angio|chest pain|tavi|aortic/.test(combined)) return "cardiology";
    if (/knee|joint|ortho|spine|bone|arthro|shoulder|hip/.test(combined)) return "orthopaedics";
    if (/headache|migraine|stroke|neuro|brain|seizure|epilepsy/.test(combined)) return "neurology";
    if (/cancer|oncol|tumor|tumour|chemo|radiation|biopsy/.test(combined)) return "oncology";
    if (/diabetes|thyroid|sugar|endocrine|metabolic/.test(combined)) return "endocrinology";
    if (/kidney|renal|dialysis|nephro|urolog/.test(combined)) return "nephrology";
    if (/liver|gastro|stomach|digest|acidity/.test(combined)) return "gastroenterology";
    if (/child|baby|paed|pediat|neonat/.test(combined)) return "paediatrics";
    if (/pregnan|gynaec|gynec|maternity|obstet/.test(combined)) return "gynaecology";
    if (/lung|asthma|pulmon|breath|cough/.test(combined)) return "pulmonology";
  }

  // Strip parenthetical codes / generic suffixes for cleaner search queries
  const cleaned = title
    .replace(/\s*[|–—-]\s*Narayana Health.*$/i, "")
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\b(overview|guide|symptoms and causes|treatment|surgery|procedure)\b/gi, (m) =>
      kind === "procedure" && /surgery|procedure/i.test(m) ? m : ""
    )
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length >= 3 && cleaned.length <= 64) {
    return cleaned;
  }
  return cleaned.split(/\s+/).slice(0, 5).join(" ") || "cardiology";
}

function buildPageQuickChips(kind: PagePulseKind): string[] {
  switch (kind) {
    case "procedure":
      return ["Summarize this page", "Find doctors for this", "Preparation & recovery"];
    case "disease":
      return ["Summarize this page", "Find doctors for this", "What tests are needed?"];
    case "symptom":
      return ["Summarize this page", "Find doctors for this", "When is this urgent?"];
    case "diagnostic":
      return ["Summarize this test", "Find doctors for this", "How should I prepare?"];
    case "hospital":
      return ["Summarize this hospital", "Find doctors here", "Who's available tomorrow?"];
    case "speciality":
      return ["Summarize this page", "Find top specialists", "Who's available tomorrow?"];
    case "article":
    case "story":
      return ["Summarize this article", "Find related doctors", "What tests are needed?"];
    default:
      return ["Summarize this page", "Find doctors for this", "Who's available tomorrow?"];
  }
}

/**
 * Extracts real clinical context (heading, section titles, key paragraphs) from the active
 * detail page DOM so Pulse can genuinely summarize the page and match live specialists.
 */
export function extractCurrentPageContext(params: {
  pathname: string;
  conditionTitle?: string;
  pulseQuery?: string;
}): PagePulseContext {
  const kind = classifyPageKind(params.pathname);

  if (typeof document === "undefined") {
    const fallbackTitle = cleanText(params.conditionTitle) || "Narayana Health Care";
    return {
      title: fallbackTitle,
      pathname: params.pathname,
      kind,
      searchTopic: deriveSearchTopic(fallbackTitle, kind, ""),
      description: "",
      sectionHeadings: [],
      keyExcerpts: [],
      quickChips: buildPageQuickChips(kind),
    };
  }

  const root = document.querySelector("main") ?? document.body;
  const h1Text = cleanText(root.querySelector("h1")?.textContent);
  const genericTitles = new Set([
    "narayana health care",
    "procedures & care",
    "condition care",
    "symptom evaluation",
    "diagnostic tests",
    "health guides",
    "clinical specialities",
    "narayana health hospitals",
    "doctor consultation",
  ]);

  const rawCondition = cleanText(params.conditionTitle);
  const title =
    h1Text && (genericTitles.has(rawCondition.toLowerCase()) || !rawCondition)
      ? h1Text
      : rawCondition || h1Text || "Narayana Health Care";

  const metaDesc = cleanText(
    document.querySelector('meta[name="description"]')?.getAttribute("content")
  );

  // Extract meaningful section headings from the page body (skipping nav/footer/modals)
  const headingNodes = Array.from(root.querySelectorAll("h2"));
  const seenHeadings = new Set<string>();
  const sectionHeadings: string[] = [];
  for (const el of headingNodes) {
    if (el.closest("nav, footer, [role='dialog'], [aria-hidden='true']")) continue;
    const text = cleanText(el.textContent);
    if (text.length < 3 || text.length > 72) continue;
    const key = text.toLowerCase();
    if (seenHeadings.has(key)) continue;
    if (/^(related|more |our other|share|subscribe|newsletter|on this page|explore)/i.test(key)) continue;
    seenHeadings.add(key);
    sectionHeadings.push(text);
    if (sectionHeadings.length >= 6) break;
  }

  // Extract meaningful body paragraphs for grounded plain-English page summarization
  const paraNodes = Array.from(root.querySelectorAll("p"));
  const keyExcerpts: string[] = [];
  const seenExcerpts = new Set<string>();
  for (const el of paraNodes) {
    if (el.closest("nav, footer, [role='dialog'], [aria-hidden='true']")) continue;
    const text = cleanText(el.textContent);
    if (text.length < 48 || text.length > 420) continue;
    if (/illustrative|cookie|copyright|all rights reserved|consent|clinically reviewed by/i.test(text)) continue;
    const prefix = text.slice(0, 48).toLowerCase();
    if (seenExcerpts.has(prefix)) continue;
    seenExcerpts.add(prefix);
    keyExcerpts.push(text);
    if (keyExcerpts.length >= 4) break;
  }

  const description = keyExcerpts[0] || metaDesc;
  const searchTopic = deriveSearchTopic(title, kind, description);

  return {
    title,
    pathname: params.pathname,
    kind,
    searchTopic,
    description,
    sectionHeadings,
    keyExcerpts,
    quickChips: buildPageQuickChips(kind),
  };
}
