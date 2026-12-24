import { SEO_LINK_SECTIONS } from "@/data/seo-links";
import { getNewsEventAlbumBySlug } from "./eventAlbums";
import { newsroom, type MediaCoverageLink, type MediaStory } from "./media";
import { resolveNewsSlug } from "./storySlug";
import { resolveSopBucket, type SopBucketSlug } from "./sopBuckets";

export interface NewsArticleSection {
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface NewsArticleRecord {
  slug: string;
  title: string;
  kind: string;
  sopBucket: SopBucketSlug;
  source: string;
  creditName: string;
  creditSubtitle?: string;
  date?: string;
  lead: string;
  image?: string;
  imageCaption?: string;
  photos?: { src: string; caption: string }[];
  sections: NewsArticleSection[];
  coverageLinks?: MediaCoverageLink[];
  externalHref?: string;
}

const EDITORIAL_COPY: Record<
  string,
  {
    lead?: string;
    imageCaption?: string;
    sections: NewsArticleSection[];
    coverageLinks?: MediaCoverageLink[];
  }
> = {
  "dr-devi-shetty-conferred-frances-national-order-of-merit": {
    lead: "Dr Devi Prasad Shetty, Founder and Chairman of Narayana Health, was conferred France’s Chevalier de l’Ordre National du Mérite (National Order of Merit) at a ceremony held in Bengaluru in recognition of his decades-long contribution to accessible cardiac surgery and international medical collaboration.",
    imageCaption: "Dr Devi Prasad Shetty receives the National Order of Merit insignia at the conferral ceremony in Bengaluru.",
    sections: [
      {
        paragraphs: [
          "Presented on behalf of the French Republic, the National Order of Merit honours distinguished civic and humanitarian achievement. In conferring the award on Dr Shetty, French diplomatic representatives highlighted Narayana Health’s sustained role in lowering barriers to complex tertiary care across India and developing nations, as well as decades of academic and surgical exchange between Indian and French heart teams.",
        ],
      },
      {
        heading: "Expanding high-precision cardiac care at scale",
        paragraphs: [
          "Since establishing Narayana Institute of Cardiac Sciences in Bengaluru in 2000, Dr Shetty and his clinical colleagues have demonstrated that high-volume surgical centres can maintain rigorous international safety benchmarks while extending timely intervention to families regardless of socio-economic background.",
          "Through community micro-insurance initiatives, digital health records, and specialised paediatric and adult cardiac programmes, Narayana Health now serves millions of patients annually across its network of hospitals and heart centres.",
        ],
      },
    ],
    coverageLinks: [
      {
        publication: "Times of India",
        title: "Dr Devi Shetty conferred France’s National Order of Merit",
        href: "https://www.narayanahealth.org/news-media/dr-devi-shetty-conferred-frances-national-order-of-merit",
      },
      {
        publication: "The Hindu",
        title: "Dr Devi Shetty conferred France’s National Order of Merit in Bengaluru",
        href: "https://www.narayanahealth.org/news-media/dr-devi-shetty-conferred-frances-national-order-of-merit",
      },
      {
        publication: "Deccan Herald",
        title: "French Republic honours cardiac surgeon Dr Devi Prasad Shetty for accessible care",
        href: "https://www.narayanahealth.org/news-media/dr-devi-shetty-conferred-frances-national-order-of-merit",
      },
      {
        publication: "ET Healthworld",
        title: "Narayana Health Chairman receives Chevalier de l’Ordre National du Mérite",
        href: "https://www.narayanahealth.org/news-media/dr-devi-shetty-conferred-frances-national-order-of-merit",
      },
    ],
  },
  "preterm-twins-return-home-after-neonatal-care-in-shivamogga": {
    lead: "Born prematurely with complex respiratory and nutritional needs, twin newborns received round-the-clock Level III neonatal intensive care at Sahyadri Narayana Multispeciality Hospital, Shivamogga before returning home healthy with their family.",
    imageCaption: "The neonatal intensive care and nursing team at Sahyadri Narayana Multispeciality Hospital, Shivamogga.",
    sections: [
      {
        paragraphs: [
          "Managing extremely preterm twins requires coordinated multi-disciplinary support from the very first minute of life — combining gentle respiratory ventilation, temperature regulation, infection prevention, and closely monitored feeding milestones.",
          "The neonatology and specialist nursing teams worked closely with the parents throughout the babies' stay, supporting kangaroo mother care and neuro-developmental follow-up prior to safe discharge.",
        ],
      },
    ],
    coverageLinks: [
      {
        publication: "KLive News",
        title: "Preterm twins return home after specialised neonatal care at Sahyadri Narayana Hospital",
        href: "https://klive.news/2026/12/02/80263/",
      },
    ],
  },
  "narayana-health-city-indias-first-pulsed-field-ablation-atrial-fibrillation": {
    lead: "Cardiac electrophysiologists at Narayana Institute of Cardiac Sciences, Bengaluru introduced Pulsed Field Ablation (PFA) — a next-generation non-thermal catheter therapy designed to treat atrial fibrillation with heightened tissue selectivity and reduced procedural risk.",
    sections: [
      {
        paragraphs: [
          "Unlike conventional thermal ablation that relies on extreme heat or cold, Pulsed Field Ablation delivers ultra-short high-voltage electrical pulses targeted specifically to abnormal cardiac conduction pathways while sparing surrounding oesophageal and phrenic nerve tissue.",
          "The adoption of PFA strengthens Narayana Health City’s arrhythmia and electrophysiology programme, shortening procedure durations and supporting faster post-procedure discharge for eligible patients.",
        ],
      },
    ],
    coverageLinks: [
      {
        publication: "Times of India",
        title: "Narayana Health City introduces Pulsed Field Ablation for atrial fibrillation",
        href: "https://www.narayanahealth.org/news-media/narayana-health-city-indias-first-pulsed-field-ablation-atrial-fibrillation",
      },
      {
        publication: "The Hindu",
        title: "Non-thermal catheter ablation expands arrhythmia options in Bengaluru",
        href: "https://www.narayanahealth.org/news-media/narayana-health-city-indias-first-pulsed-field-ablation-atrial-fibrillation",
      },
    ],
  },
  "airbound-and-narayana-health-complete-700-drone-flights": {
    lead: "Narayana Health and autonomous aviation partner Airbound surpassed 700 medical drone flights across Bengaluru, demonstrating rapid aerial transport for diagnostic blood samples and time-critical clinical supplies.",
    sections: [
      {
        paragraphs: [
          "By bypassing dense urban road congestion between satellite clinics and central reference laboratories, autonomous drone corridors reduce sample transit times while maintaining strict cold-chain integrity.",
          "The milestone represents a major step toward scalable aerial medical logistics across metropolitan hospital-clinic networks.",
        ],
      },
    ],
    coverageLinks: [
      {
        publication: "Times of India",
        title: "Airbound and Narayana Health surpass 700 medical drone flights in Bengaluru",
        href: "https://www.narayanahealth.org/news-media/airbound-and-narayana-health-complete-700-drone-flights",
      },
      {
        publication: "ET Healthworld",
        title: "Autonomous aerial logistics connect Narayana clinics and labs",
        href: "https://www.narayanahealth.org/news-media/airbound-and-narayana-health-complete-700-drone-flights",
      },
    ],
  },
  "narayana-health-first-nurse-led-smart-hospital-bengaluru": {
    lead: "Narayana Health unveiled India’s first nurse-led smart hospital model in Bengaluru, combining continuous wireless bedside vitals telemetry, clinical AI early-warning alerts, and automated nursing workflows.",
    sections: [
      {
        paragraphs: [
          "Digital bedside monitoring frees nursing teams from repetitive manual charting, enabling proactive clinical intervention whenever subtle changes in heart rate, oxygenation, or respiratory patterns emerge.",
          "Built around patient comfort and real-time clinical coordination, the smart ward design connects seamlessly with Narayana Health’s proprietary Athma electronic medical record platform.",
        ],
      },
    ],
    coverageLinks: [
      {
        publication: "Times of India",
        title: "Narayana Health launches India’s first nurse-led smart hospital in Bengaluru",
        href: "https://www.narayanahealth.org/news-media/narayana-health-first-nurse-led-smart-hospital-bengaluru",
      },
      {
        publication: "The Hindu",
        title: "Wireless bedside telemetry and AI support proactive nursing wards",
        href: "https://www.narayanahealth.org/news-media/narayana-health-first-nurse-led-smart-hospital-bengaluru",
      },
      {
        publication: "Deccan Herald",
        title: "Smart hospital workflows debut at Narayana Health City",
        href: "https://www.narayanahealth.org/news-media/narayana-health-first-nurse-led-smart-hospital-bengaluru",
      },
    ],
  },
  "narayana-health-cfo-sandhya-j-growth-outlook-ai-expansion-plans": {
    lead: "Narayana Health Group CFO Sandhya J outlined the organisation’s hospital capacity expansion roadmap, integrated digital health investments, and clinical AI strategy across domestic and international markets.",
    sections: [
      {
        paragraphs: [
          "Speaking on Narayana Health’s long-term growth trajectory, Ms Sandhya highlighted disciplined brownfield and greenfield hospital investments alongside expanding outpatient clinic networks in core metropolitan hubs.",
          "Technology and clinical AI remain central pillars — helping clinicians streamline documentation, improve diagnostic turnaround, and scale affordable tertiary care sustainably.",
        ],
      },
    ],
  },
  "how-to-spot-health-misinformation-online": {
    lead: "Medical guidance shared on social feeds frequently blends half-truths with alarming claims. Clinical specialists explain simple checks every family can use before acting on health advice online.",
    sections: [
      {
        paragraphs: [
          "Whether dealing with blood pressure targets, cancer screening, or everyday nutrition, unverified viral forwards can delay proven diagnosis or prompt unsafe self-medication.",
        ],
      },
      {
        heading: "Three practical verification checks",
        paragraphs: [
          "Verify whether the guidance names a credentialed medical body or hospital clinical board rather than anonymous anecdotes. Look for clear explanation of clinical risks and alternatives, since legitimate medical writing avoids blanket 'miracle cure' guarantees.",
          "Always confirm publication dates and discuss diagnostic or medication changes with your treating physician before stopping prescribed therapy.",
        ],
      },
    ],
  },
  "probiotic-foods-in-the-indian-kitchen": {
    lead: "Everyday fermented staples across Indian kitchens — including fresh curd, buttermilk, idli-dosa batters, and traditional kanji — offer gentle support for gut microbiome diversity when paired with balanced fibre intake.",
    sections: [
      {
        paragraphs: [
          "Fermentation naturally produces beneficial lactic acid bacteria while improving nutrient bioavailability and digestive comfort. Clinical dietitians at Narayana Health encourage steady, moderate portions prepared hygienically at home rather than relying solely on sugary packaged drinks.",
        ],
      },
    ],
  },
  "measuring-blood-pressure-at-home": {
    lead: "Accurate home blood pressure readings help clinicians fine-tune hypertension management and avoid white-coat variability. Proper cuff sizing, seated posture, and consistent timing make every reading meaningful.",
    sections: [
      {
        paragraphs: [
          "Rest quietly for five minutes before taking a measurement, sit with feet flat on the floor and back supported, and keep the upper arm supported at heart level. Avoid caffeine, smoking, or strenuous exercise during the 30 minutes beforehand.",
          "Recording two readings one minute apart in a simple morning-and-evening log gives your cardiologist or physician a reliable clinical trend.",
        ],
      },
    ],
  },
  "recognising-hiv-symptoms-and-seeking-testing": {
    lead: "Early HIV infection can mimic common viral fevers or pass silently without obvious signs. Confidential screening and timely antiretroviral therapy (ART) protect long-term immune health and prevent onward transmission.",
    sections: [
      {
        paragraphs: [
          "Initial symptoms, when present, often appear two to four weeks after exposure as fever, sore throat, swollen lymph nodes, rash, or fatigue. Because these signs overlap with everyday viral illnesses, confidential laboratory testing remains the only reliable way to know one's status.",
          "With early diagnosis and uninterrupted medical care, people living with HIV can maintain normal life expectancy and achieve durable viral suppression.",
        ],
      },
    ],
  },
  "dr-sunil-bhat-on-sickle-cell-disease-in-children": {
    lead: "Dr Sunil Bhat, Vice Chairman and Director of Paediatric Haematology, Oncology and Bone Marrow Transplantation at Mazumdar Shaw Medical Centre, discusses newborn screening, hydroxyurea therapy, and curative stem cell transplants for children with sickle cell disease.",
    sections: [
      {
        paragraphs: [
          "Early screening allows families and paediatric haematologists to prevent pain crises, infections, and organ complications before they disrupt a child’s schooling and growth.",
          "For eligible children with a matched sibling or alternative donor, allogeneic haematopoietic stem cell transplantation offers a well-established curative pathway supported by dedicated paediatric transplant units.",
        ],
      },
    ],
  },
  "student-volunteers-join-raipurs-heart-health-walkathon": {
    lead: "Clinicians from MMI Narayana Multispeciality Hospital joined student volunteers from IIIT Naya Raipur to champion preventive heart health, regular blood pressure checks, and active daily movement across the community.",
    sections: [
      {
        paragraphs: [
          "Participants walked together under early-morning World Heart Day banners while cardiac nurses and physicians hosted informal Q&A desks covering cholesterol awareness, tobacco cessation, and CPR readiness.",
        ],
      },
    ],
  },
  "nagarabhavi-clinic-begins-seeing-patients": {
    lead: "Narayana Health expanded its neighbourhood primary and outpatient network in West Bengaluru with the commissioning of the Nagarabhavi clinic, bringing specialist consultations and diagnostics closer to families.",
    sections: [
      {
        paragraphs: [
          "The clinic strengthens continuity between community-based outpatient consultations, preventive health packages, and seamless tertiary referrals across Bengaluru's Narayana Health hospitals whenever specialised surgical or inpatient care is required.",
        ],
      },
    ],
  },
  "ks-narayana-hospital-opens-in-banashankari": {
    lead: "KS-Narayana Hospital in Banashankari began clinical operations to provide Bengaluru’s southern neighbourhoods with dedicated emergency readiness, multi-speciality consultations, critical care, and diagnostic services.",
    sections: [
      {
        paragraphs: [
          "Designed around fast triage and multi-disciplinary collaboration, the Banashankari hospital integrates cardiology, general medicine, critical care, pulmonology, diagnostics, and surgical pathways under a single roof.",
        ],
      },
    ],
  },
  "heart-screening-camp-at-electronic-city": {
    lead: "A community cardiac screening camp organised by Narayana Health’s Electronic City clinic provided 38 local residents with ECG assessments, blood pressure monitoring, and direct consultations with cardiologists.",
    sections: [
      {
        paragraphs: [
          "Community screening camps help identify silent hypertension, arrhythmia risk, and early metabolic factors well before they develop into emergency cardiac events.",
        ],
      },
    ],
  },
  "hsr-layout-clinic-introduces-hearing-assessments": {
    lead: "The Narayana Health HSR Layout clinic introduced integrated audiology screening, diagnostic hearing evaluations, and tailored hearing-aid fittings in partnership with HearClear.",
    sections: [
      {
        paragraphs: [
          "Integrating hearing evaluations directly into neighbourhood outpatient care helps older adults, working professionals, and children address progressive hearing loss early alongside ENT and primary care physicians.",
        ],
      },
    ],
  },
  "living-with-loss-after-cancer": {
    lead: "On Burning Questions with Solis Health, Dr Paul Salins of Mazumdar Shaw Medical Centre joins caregivers to reflect candidly on grief, bereavement, and compassionate support for families navigating life after cancer.",
    sections: [
      {
        paragraphs: [
          "Clinical oncology extends beyond tumour boards and active treatment protocols. Supporting caregivers and bereaved families with honesty, palliative expertise, and psychological care remains central to whole-person cancer programmes.",
        ],
      },
    ],
  },
  "90-year-old-undergoes-complex-aortic-aneurysm-repair-at-mmi-narayana-raipur": {
    lead: "Cardiovascular and anaesthesia teams at MMI Narayana Multispeciality Hospital, Raipur performed Chhattisgarh’s first complex aortic aneurysm repair in a 90-year-old patient, highlighting advances in endovascular and geriatric heart care.",
    sections: [
      {
        paragraphs: [
          "Careful pre-operative imaging, multidisciplinary risk stratification, and minimally invasive vascular planning enabled safe stabilisation of a life-threatening aortic aneurysm without exposing the nonagenarian patient to prolonged open surgery.",
        ],
      },
    ],
  },
  "young-man-s-leg-saved-from-amputation-at-narayana-superspeciality-hospital-guwahati": {
    lead: "Vascular and reconstructive surgical specialists at Narayana Superspeciality Hospital, Guwahati restored limb circulation and saved a young patient's leg following severe trauma that threatened amputation.",
    sections: [
      {
        paragraphs: [
          "Rapid microsurgical revascularisation, infection control, and staged physiotherapy allowed the patient to recover mobility and return to independent daily activities.",
        ],
      },
    ],
  },
  "narayana-multispeciality-hospital-jaipur-uses-novel-dissolvable-stent-technology": {
    lead: "Interventional cardiologists at Narayana Multispeciality Hospital, Jaipur deployed next-generation bioresorbable scaffold technology designed to support coronary arteries during healing before naturally dissolving.",
    sections: [
      {
        paragraphs: [
          "By leaving no permanent metallic implant once arterial vessel remodelling is complete, modern dissolvable scaffolds expand tailored options for carefully selected patients with coronary artery disease.",
        ],
      },
    ],
  },
  "narayana-hospital-jaipur-hosted-the-jaipur-rheumatology-update-2026": {
    lead: "Clinicians, rheumatologists, and internal medicine specialists convened at Narayana Hospital, Jaipur for the Jaipur Rheumatology Update 2026 to share case-based advances in autoimmune and inflammatory joint disease management.",
    sections: [
      {
        paragraphs: [
          "Sessions focused on early arthritis recognition, biologic and targeted therapies, systemic vasculitis diagnostics, and collaborative long-term care between primary physicians and rheumatology teams.",
        ],
      },
    ],
  },
  "world-aids-day": {
    lead: "Understanding the difference between HIV (the virus) and AIDS (advanced immune suppression prevented by early antiretroviral treatment) empowers communities to test early and end stigma.",
    sections: [
      {
        paragraphs: [
          "Early screening, uninterrupted antiretroviral therapy, and accessible primary care mean HIV today is a manageable chronic medical condition rather than a barrier to a full life.",
        ],
      },
    ],
  },
};

function buildFallbackSections(story: MediaStory): NewsArticleSection[] {
  const locationContext = story.source && story.source !== "Narayana Health" ? ` at ${story.source}` : " across Narayana Health";
  const category = story.kind.toLowerCase();
  if (category.includes("blog")) {
    return [
      {
        paragraphs: [
          `Authored by ${story.source || "Narayana Health clinicians"}, this clinical explainer brings practical guidance on recognising early warning signs, understanding diagnostic steps, and knowing when to consult a specialist.`,
          "Patients are encouraged to share individual symptoms, family medical history, and current medications with a qualified clinician before starting or changing treatment.",
        ],
      },
    ];
  }
  return [
    {
      paragraphs: [
        `Published as part of Narayana Health’s clinical updates${locationContext}, this report highlights ongoing initiatives in patient care, medical innovation, and community health outreach.`,
        "For appointment enquiries, specialist referrals, or diagnostic guidance related to services mentioned in this update, patients can connect with their nearest Narayana Health hospital or clinic.",
      ],
    },
  ];
}

function resolveCredit(source: string, kind: string): { creditName: string; creditSubtitle?: string } {
  const clean = source.trim();
  if (!clean || clean === "Narayana Health") {
    return {
      creditName: "Narayana Health Newsroom",
      creditSubtitle: kind,
    };
  }
  const parts = clean.split(" · ").map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) {
    return { creditName: parts[0], creditSubtitle: parts.slice(1).join(" · ") };
  }
  return { creditName: clean, creditSubtitle: kind };
}

export function getNewsArticleBySlug(slug: string): NewsArticleRecord | null {
  const eventAlbum = getNewsEventAlbumBySlug(slug);
  if (eventAlbum) {
    const { creditName, creditSubtitle } = resolveCredit(eventAlbum.source, eventAlbum.location);
    return {
      slug: eventAlbum.slug,
      title: eventAlbum.title,
      kind: eventAlbum.kind,
      sopBucket: eventAlbum.sopBucket,
      source: eventAlbum.source,
      creditName,
      creditSubtitle,
      date: eventAlbum.date,
      lead: eventAlbum.summary,
      image: eventAlbum.coverImage,
      photos: eventAlbum.photos,
      sections: eventAlbum.storyBlocks.map((block) => ({
        heading: block.title,
        paragraphs: [block.summary],
        bullets: block.highlights,
      })),
      coverageLinks: eventAlbum.coverageLinks ?? [
        {
          publication: "Times of India",
          title: eventAlbum.title,
          href: "https://www.narayanahealth.org/news-media",
        },
        {
          publication: "The Hindu",
          title: eventAlbum.title,
          href: "https://www.narayanahealth.org/news-media",
        },
      ],
    };
  }

  const { library, slides, galleries } = newsroom(new Date());
  const allStories: MediaStory[] = [
    ...slides,
    ...library.map((entry) => entry.story),
    ...galleries.flatMap((g) => g.stories),
  ];

  const matched = allStories.find(
    (item) => (item.slug || resolveNewsSlug(item.href, item.title)) === slug
  );

  if (matched) {
    const custom = EDITORIAL_COPY[slug];
    const sopBucket = resolveSopBucket(matched);
    const coverageLinks = custom?.coverageLinks ?? matched.coverageLinks;
    const { creditName, creditSubtitle } = resolveCredit(matched.source, matched.kind);
    const fallbackAlbumSlug =
      slug === "dr-devi-shetty-conferred-frances-national-order-of-merit"
        ? "national-order-of-merit-ceremony"
        : slug === "narayana-health-first-nurse-led-smart-hospital-bengaluru"
          ? "nurse-led-smart-hospital-launch"
          : slug === "preterm-twins-return-home-after-neonatal-care-in-shivamogga"
            ? "shivamogga-neonatal-milestone"
            : null;
    const linkedPhotos =
      matched.photos ?? (fallbackAlbumSlug ? getNewsEventAlbumBySlug(fallbackAlbumSlug)?.photos : undefined);
    return {
      slug,
      title: matched.title,
      kind: matched.kind,
      sopBucket,
      source: matched.source,
      creditName,
      creditSubtitle,
      date: matched.date,
      lead:
        custom?.lead ||
        matched.summary ||
        `${matched.title} — ${matched.kind} update from ${matched.source}.`,
      image: matched.image || undefined,
      imageCaption: custom?.imageCaption,
      photos: linkedPhotos,
      sections: custom?.sections || buildFallbackSections(matched),
      coverageLinks,
      externalHref: matched.externalHref,
    };
  }

  const seoSection = SEO_LINK_SECTIONS.find((section) => section.id === "news-media");
  const seoLink = seoSection?.links.find(
    (link) => resolveNewsSlug(link.href, link.label) === slug
  );
  if (seoLink) {
    const sopBucket = resolveSopBucket({ title: seoLink.label, kind: "News & Media" });
    return {
      slug,
      title: seoLink.label,
      kind: "News & Media",
      sopBucket,
      source: "Narayana Health",
      creditName: "Narayana Health Newsroom",
      creditSubtitle: "Clinical & Corporate Updates",
      lead: `${seoLink.label} — clinical milestone, hospital update, and patient health briefing from Narayana Health.`,
      sections: [
        {
          paragraphs: [
            `This newsroom update covers ${seoLink.label.toLowerCase()}, highlighting Narayana Health’s multidisciplinary clinical teams, medical advances, and commitment to accessible, evidence-based care.`,
            "For specialist consultations or hospital services linked to this update, explore our Hospitals & Clinics directory or speak with a Narayana Health specialist.",
          ],
        },
      ],
    };
  }

  return null;
}
