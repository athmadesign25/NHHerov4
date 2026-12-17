import { caseStudies, type CaseMilestone } from "./caseStudies";

type Contributor = { name: string; href: string };
export type StoryVideo = {
  src: string;
  subject?: "left" | "centre";
  // Start times in seconds. The transcript and player share this source.
  captions: [start: number, text: string][];
};

export type PatientStory = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  journal: string;
  image: string;
  video: StoryVideo;
  ageRange?: string;
  from?: string;
  location: string;
  hospitalId: string;
  hospital: string;
  condition: string;
  treatment: string;
  procedure: string;
  published: string;
  updated?: string;
  lastReviewed?: string;
  author?: Contributor;
  challenge: string;
  diagnosis: string;
  care: string;
  rationale: string;
  journey: CaseMilestone[];
  perspective: string;
  experience: string;
  recovery: string;
  patient?: string;
  doctors?: string[];
  procedures?: string[];
  conditions?: string[];
  bookingHref?: string;
  ctaTitle?: string;
  seoTitle?: string;
  description?: string;
  canonical?: string;
  noindex?: boolean;
} & (
  | { status: "sample"; consent: "pending"; speaker?: string }
  | { status: "published"; consent: "approved"; consentNote: string; reviewer: Contributor;
      author: Contributor; doctors: [string, ...string[]]; quoteApproved: true }
);

// Editorial mock-up supplied for the redesign. No patient interview or signed
// release was supplied. The short silent film illustrates a consultation.
const lakshmi: PatientStory = {
  status: "sample", consent: "pending",
  slug: "bilateral-knee-replacement-lakshmi", journal: "robotic-knee-replacement-evidence",
  title: "Back to her morning walks after replacing both knees",
  shortTitle: "Back to her morning walks",
  summary: "For six years, Lakshmi planned her days around stairs she could not climb. After having both knees replaced, she now walks three kilometres every morning.",
  image: "/images/diseases/cards/knee-osteoarthritis-card.webp",
  video: {
    src: "/0_Head_Setting_1280x720.mp4", subject: "left",
    captions: [
      [0, "For six years, stairs shaped Lakshmi’s day."],
      [3.5, "She had both knees replaced in one operation."],
      [7, "Now she walks three kilometres every morning."],
    ],
  },
  patient: "Lakshmi", ageRange: "60–65", from: "Mysuru, Karnataka",
  condition: "Osteoarthritis of both knees", treatment: "Knee replacement", procedure: "Bilateral total knee replacement",
  hospital: "Narayana Health City, Bengaluru", hospitalId: "hosp-1", location: "Bengaluru",
  published: "2026-09-20", speaker: "Dr. Arjun Menon, Senior Consultant, Orthopaedics",
  ctaTitle: "Talk to a knee specialist",
  challenge: `Lakshmi, a retired schoolteacher from Mysuru, used to begin each morning with a walk. Before the day got busy, she would also climb up to her terrace to see how the plants in her garden were doing. For years she could do both without giving her knees much thought.

She had lived with knee pain for more than a decade. Over the last six years, the first question she asked about any outing was how many steps there would be. She could still manage some distances on level ground. A short flight of stairs could put a whole visit out of reach.

By 2025, she had stopped going up to the garden. Her daughter lived just one floor up, yet Lakshmi no longer felt able to visit her flat. When she met the orthopaedic team in Bengaluru, those two flights of stairs were the clearest way she could explain what had changed.`,
  diagnosis: `The team asked Lakshmi to describe where she felt the pain, which movements brought it on and how far she could walk. She explained that both knees hurt. When one became uncomfortable on the stairs, she could no longer rely on the other to take her weight.

X-rays showed advanced osteoarthritis in both knees. The cartilage had worn away along the inner side of each joint. Her doctor went through the images with her and asked about the treatments she had already tried.

For a while, physiotherapy and injections had helped. By the time of this consultation, the relief no longer lasted long enough for her to get through the activities she cared about. The discussion turned to what replacing the joints would involve.`,
  care: `Lakshmi and her surgeon agreed on a bilateral total knee replacement. In her case, that meant replacing the worn surfaces of both knees during the same operation. The team talked her through the hospital stay and the help she would need once she went home.

Her first goal after surgery was to stand and take a few steps with help. On the following day, a physiotherapist walked beside her as she tried a walking frame. It was a short walk, a long way from the morning route she remembered.

The next few days were about repeating small movements and getting comfortable with the frame. Before she left the hospital on the fifth day, the physiotherapist went over the exercises she would continue at home. She had a plan for the days between appointments and a way to describe her progress at the next review.`,
  rationale: `Lakshmi wanted to understand what it would be like to recover with both knees operated on at once. If she had one knee replaced first, the other painful knee would still have to support her as she got around. If she had both replaced together, she would need help with everyday movements in the early days.

Her surgical team assessed her general health and found her fit for a single operation. Both knees were affected to a similar degree. For Lakshmi, one anaesthetic and a single period of rehabilitation made sense after talking through those first weeks and the support available to her.

The team also asked what she wanted to be able to do by the time she came back for review. The answers were very specific. She wanted to walk in the morning, visit her daughter and climb up to check on her plants.`,
  journey: [
    ["Week −2", "X-rays confirm arthritis in both knees.", "First consultation"],
    ["Day 0", "Both knees are replaced in one operation.", "Surgery"],
    ["Day 1", "Lakshmi walks with a frame and a physiotherapist.", "First steps"],
    ["Day 5", "She leaves hospital with an exercise plan.", "Going home"],
    ["Week 4", "She walks indoors without support.", "Less support"],
    ["Week 12", "She walks three kilometres a day and climbs stairs at home.", "Morning walks"],
  ],
  perspective: "Both knees were equally affected and she was fit for surgery, so replacing them together meant one anaesthetic and one recovery. Her commitment to physiotherapy made the difference.",
  experience: "The first week was hard. But the day I climbed to my terrace and saw my plants again, I cried. I tell my friends: do not wait as long as I did.",
  recovery: `During the first week, even the short distances around the house took effort. Lakshmi continued the exercises she had practised in hospital. She measured progress by the things she could do for herself, starting with getting from one room to the next.

By the fourth week, she was using a walking stick and could walk indoors without support. Stairs were a different challenge. For Lakshmi, the moment that stayed with her was reaching the terrace again. She could finally see the plants she had spent so long caring for.

At her twelve-week follow-up, she told the team she was walking three kilometres each morning. She was also managing the stairs at home. The distance was easy to record, but the change she noticed most was how she planned her day. She could decide where she wanted to go before thinking about how many steps were on the way.`,
};

// Short, anonymous editorial previews reuse the corresponding case’s recorded
// milestones and outcome. They contain no invented first-person testimony.
type Preview = Pick<PatientStory, "slug" | "title" | "shortTitle" | "summary" | "treatment" | "image" |
  "video" | "experience" | "ageRange"> & { caseSlug: string };

function fromCase({ caseSlug, ...preview }: Preview): PatientStory {
  const study = caseStudies.find(item => item.slug === caseSlug && item.status === "sample");
  if (!study) throw new Error(`Missing illustrative case for ${preview.slug}`);
  return {
    ...preview, status: "sample", consent: "pending", journal: study.journal, published: study.published,
    condition: study.condition, procedure: study.procedure, hospital: study.hospital, location: "Bengaluru",
    hospitalId: study.centreName === "Cardiac Sciences" ? "hosp-6" : "hosp-1",
    challenge: study.presentation, diagnosis: study.diagnosis, care: study.intervention, rationale: study.rationale,
    journey: study.timeline, perspective: study.perspective, recovery: study.recovery,
    conditions: study.conditions, procedures: study.procedures, doctors: study.doctors,
  };
}

export const patientStories: PatientStory[] = [
  lakshmi,
  fromCase({
    slug: "walking-further-after-tavi", caseSlug: "tavi-after-prior-bypass-surgery",
    title: "Finding his breath again after a heart valve replacement", shortTitle: "Walking further after TAVI",
    summary: "At 81, he had to stop for breath after a hundred metres. He and his doctors looked for a way to replace his heart valve after earlier bypass surgery.",
    ageRange: "80–85", treatment: "Heart valve replacement", image: "/images/diseases/cards/aortic-valve-stenosis-card.webp",
    video: { src: "/5411341_Coll_wavebreak_People_1280x720.mp4", captions: [[0, "He stopped for breath every hundred metres."], [3, "After TAVI, he walked the next day."]] },
    experience: "Living independently with his wife mattered to him. The first walk on the ward and going home on the third day were important steps towards that goal.",
  }),
  fromCase({
    slug: "turning-the-corner-after-stroke", caseSlug: "walking-after-ischaemic-stroke",
    title: "Learning to turn a corner again after a stroke", shortTitle: "Turning a corner after stroke",
    summary: "A narrow doorway at home changed the way one family and their physiotherapist practised walking after a stroke.",
    treatment: "Stroke recovery", image: "/images/treatments/cards/stroke-neuro-rehabilitation-card.webp",
    video: { src: "/5808902_Coll_wavebreak_Hospital_1280x720.mp4", captions: [[0, "Walking straight was only the beginning."], [3.8, "At home, a narrow turn stood in the way."], [7.8, "The family practised that turn together."]] },
    experience: "The family could picture the route at home. Seeing the turn marked out on the floor helped them understand when to offer an arm and when to give the patient time.",
  }),
  fromCase({
    slug: "waiting-for-breast-biopsy-results", caseSlug: "breast-cancer-receptor-testing",
    title: "Making sense of a second test after a breast biopsy", shortTitle: "Waiting for a clearer answer",
    summary: "One result on her biopsy report was unclear. She wanted to know what the next test might change about her care.",
    treatment: "Breast cancer care", image: "/images/diseases/cards/breast-cancer-card.webp",
    video: { src: "/0_Microscope_Laboratory_1280x720.mp4", captions: [[0, "Her first biopsy left a question open."], [4, "Another test helped her team explain the options."]] },
    experience: "She took two questions to the next appointment. What did the team already know from her biopsy, and what could they only decide once the second result came back?",
  }),
  fromCase({
    slug: "strength-during-liver-assessment", caseSlug: "liver-transplant-assessment-for-cirrhosis",
    title: "Building strength while waiting for a liver assessment", shortTitle: "Building strength between visits",
    summary: "As hospital visits became more frequent, a family began tracking the small changes they could see at home, from meals to walks.",
    treatment: "Liver transplant care", image: "/images/diseases/cards/liver-cirrhosis-card.webp",
    video: { src: "/4863544_Woman_Nurse_1280x720.mp4", captions: [[0, "The team tracked meals and walking distance."], [3, "Longer walks marked progress."]] },
    experience: "For the family, noticing how far the patient could walk before needing a break was a practical way to describe changes between visits.",
  }),
  fromCase({
    slug: "back-to-the-park-after-bypass", caseSlug: "cardiac-rehabilitation-after-bypass",
    title: "Taking the uphill path back to the park after bypass surgery", shortTitle: "Back to the park after bypass",
    summary: "The last stretch of the walk to a favourite park was uphill. The rehabilitation team broke the route down into shorter walks.",
    treatment: "Heart surgery recovery", image: "/images/treatments/cards/cardiac-rehabilitation-therapy-card.webp",
    video: { src: "/0_Man_Person_1280x720.mp4", captions: [[0, "The walk to the park ended with a hill."], [5, "In rehabilitation, the first walks were on level ground."], [10, "Twelve weeks later, one planned rest was enough."]] },
    experience: "The park was a familiar destination. Reaching it with a planned stop gave the patient a way to take the rehabilitation routine out of the clinic and into the neighbourhood.",
  }),
  fromCase({
    slug: "managing-the-stairs-with-knee-pain", caseSlug: "exercise-plan-for-knee-pain",
    title: "Making the stairs part of a plan for knee pain", shortTitle: "Managing stairs with knee pain",
    summary: "Walking on level ground felt comfortable. Going downstairs still hurt. A diary helped explain why some days were harder than others.",
    treatment: "Joint preservation", image: "/images/symptoms/cards/joint-pain-and-swelling-card.webp",
    video: { src: "/0_Woman_Smiling_1280x720.mp4", captions: [[0, "The stairs made outings difficult."], [2.8, "A diary helped shape the exercise plan."]] },
    experience: "The diary made it easier to talk about busy days. A trip outside always meant another flight of stairs, even on a day with no planned exercises.",
  }),
];
