import type { JournalContributor } from "./journals";

// Editorial examples only. A published record needs both a review and documented consent.
export type CaseMilestone = [when: string, event: string, title?: string];

type CaseReviewer = {
  name: string;
  credentials?: string;
  designation?: string;
  department?: string;
  quoted?: boolean;
};

export type CaseStudy = {
  slug: string;
  journal: string;
  title: string;
  shortTitle: string;
  summary: string;
  condition: string;
  procedure: string;
  centreName?: string;
  hospital: string;
  team: string;
  authors?: JournalContributor[];
  published: string;
  updated?: string;
  lastReviewed?: string;
  followUp: string;
  diagnostic?: string;
  featuredVideoId?: string;
  procedures?: string[];
  conditions?: string[];
  doctors?: string[];
  overview: string;
  presentation: string;
  history: string;
  investigations: string;
  diagnosis: string;
  challenge: string;
  approach: string;
  rationale: string;
  intervention: string;
  recovery: string;
  timeline: CaseMilestone[];
  perspective: string;
  speaker?: string;
  takeaways: string[];
} & (
  | { status: "sample"; reviewer?: CaseReviewer }
  | { status: "published"; reviewer: CaseReviewer; writtenConsent: true; deidentified: true }
);

const bengaluru = "Narayana Health City, Bengaluru";

export const caseStudies: CaseStudy[] = [
  {
    slug: "tavi-after-prior-bypass-surgery", journal: "aortic-stenosis-tavi",
    title: "TAVI in an 81-year-old with severe aortic stenosis and prior bypass surgery",
    shortTitle: "TAVI after prior bypass surgery",
    summary: "How the heart team planned a valve replacement around functioning bypass grafts and reduced kidney function.",
    condition: "Severe aortic stenosis", procedure: "Transfemoral TAVI", centreName: "Cardiac Sciences",
    hospital: bengaluru, team: "Structural heart team", followUp: "3 months",
    published: "2026-09-18", status: "sample",
    reviewer: {
      name: "Dr. Priya Sethi", credentials: "DM (Cardiology)", designation: "Consultant",
      department: "Interventional Cardiology", quoted: true,
    },
    featuredVideoId: "6RdPo8m-kHk",
    procedures: ["transcatheter-aortic-valve-implantation-tavi", "echocardiography", "coronary-angiography"],
    conditions: ["aortic-valve-stenosis", "chronic-kidney-disease"],
    overview: "An 81-year-old man with severe symptomatic aortic stenosis had undergone coronary bypass surgery. He also had stage 3b chronic kidney disease. The heart team chose transfemoral transcatheter aortic valve implantation (TAVI) under conscious sedation and limited the use of contrast during planning and treatment.",
    presentation: "Over four months, his walking distance fell to about 100 metres before he had to stop for breath. He had two episodes of light-headedness on exertion. Examination revealed an ejection systolic murmur radiating to the carotids. His symptoms were consistent with New York Heart Association (NYHA) class III.",
    history: "He had coronary artery bypass grafting in 2014, type 2 diabetes and hypertension. His estimated glomerular filtration rate was 38 mL/min/1.73 m². He lived independently with his wife and showed mild frailty on assessment.",
    investigations: "Transthoracic echocardiography showed a peak aortic velocity of 4.6 m/s, a mean gradient of 48 mmHg and a valve area of 0.7 cm². Left ventricular ejection fraction was 50%. Coronary angiography showed patent grafts. Low-contrast CT confirmed a suitable aortic annulus and a clear route through the iliac and femoral arteries.",
    diagnosis: "Severe symptomatic calcific aortic stenosis, with a high risk of complications from repeat open-heart surgery.",
    challenge: "Several functioning bypass grafts ran behind the sternum, where reopening the chest could damage them. The team also needed enough imaging detail to size the new valve while limiting contrast exposure because of his kidney disease.",
    approach: "The cardiologist, cardiac surgeon and anaesthesia team reviewed the scans together. They agreed on femoral access and a contrast limit covering both the planning CT and valve implantation.",
    rationale: "The femoral route avoided a repeat sternotomy. The CT measurements supported catheter access, and the team weighed the patient’s mild frailty alongside his goal of remaining independent.",
    intervention: "Under conscious sedation, the team advanced the replacement valve through the femoral artery and deployed it within the narrowed aortic valve. They checked valve function and monitored kidney function after the procedure.",
    recovery: "He walked on the first day after TAVI and went home on the third day with stable kidney function. At three months he was in NYHA class I. Echocardiography showed a mean valve gradient of 9 mmHg and a trace paravalvular leak.",
    timeline: [
      ["Month −4", "Short of breath on walks."], ["Day 0", "Cardiology assessment."],
      ["Day 4", "Echo, CT and angiography completed."], ["Day 6", "Heart team chose TAVI."],
      ["Day 10", "Transfemoral TAVI performed."], ["Day 13", "Discharged home."],
      ["Month 3", "NYHA class I at follow-up."],
    ],
    perspective: "With patent grafts behind the sternum and reduced kidney function, a repeat sternotomy carried real risk. Planning the CT and procedure around a strict contrast limit was central to this case.",
    takeaways: [
      "The position of the bypass grafts influenced the choice of access.",
      "The team planned contrast use across both the CT scan and the procedure.",
      "The follow-up assessment paired a change in walking tolerance with measurements of valve function.",
    ],
  },
  {
    slug: "robotic-knee-replacement-for-osteoarthritis", journal: "robotic-knee-replacement-evidence",
    title: "Planning a robotic knee replacement for advanced osteoarthritis", shortTitle: "Robotic knee replacement for osteoarthritis",
    summary: "A knee that bowed inwards made walking difficult. The team used alignment measurements to plan the joint replacement and the return to stairs.",
    condition: "Knee osteoarthritis", procedure: "Robotic knee replacement", hospital: bengaluru,
    team: "Joint replacement team", followUp: "6 weeks", published: "2026-09-03", status: "sample", featuredVideoId: "zaHxZ55Wxl4",
    overview: "A patient with advanced osteoarthritis had stopped using the upstairs rooms at home. The team planned a knee replacement and used the stairs as a practical measure of recovery.",
    presentation: "Pain interrupted sleep and made the first few steps after sitting particularly difficult. The patient needed the handrail and help from a family member on stairs.",
    history: "A course of supervised exercise had improved leg strength. Pain and loss of knee extension persisted despite treatment.",
    investigations: "Standing radiographs showed loss of joint space on the inner side of the knee. Examination documented the alignment of the leg and how far the knee could bend and straighten.",
    diagnosis: "Advanced medial compartment osteoarthritis with varus alignment and limited extension.",
    challenge: "The team needed to account for both the bony deformity and the tension in the supporting ligaments.",
    approach: "The surgeon used a robotic planning system to compare implant positions. The physiotherapist recorded how the patient managed a step before surgery.",
    rationale: "The ability to check alignment and ligament balance during the operation was particularly useful for this knee.",
    intervention: "The surgeon checked the plan against the knee during surgery, used robotic guidance for the bone cuts and tested movement with trial components before placing the implants.",
    recovery: "Walking began with a frame. At six weeks the patient could climb the stairs with the rail, although coming down still required practice.",
    timeline: [["Week −6", "Walking and stair assessment."], ["Week −2", "Alignment plan reviewed."], ["Day 0", "Knee replacement."], ["Day 1", "First walk with a frame."], ["Week 6", "Stair test repeated."]],
    perspective: "Watching the patient come down a step told the team which part of the movement still needed work. A range-of-motion measurement alone would have missed it.",
    takeaways: ["The surgical plan accounted for both alignment and soft-tissue balance.", "Climbing and descending stairs were assessed separately during recovery."],
  },
  {
    slug: "walking-after-ischaemic-stroke", journal: "stroke-rehabilitation-goals",
    title: "Relearning the walk from bed to bathroom after an ischaemic stroke", shortTitle: "Walking again after a stroke",
    summary: "A short walk at home shaped the rehabilitation plan for a patient with one-sided weakness after a stroke.",
    condition: "Ischaemic stroke", procedure: "Stroke rehabilitation", hospital: bengaluru, team: "Neurorehabilitation team",
    followUp: "8 weeks", published: "2026-08-14", status: "sample", featuredVideoId: "iTA1Ftqryes",
    overview: "After an ischaemic stroke, a patient could walk a few steps on a straight path with support. The turn through a narrow bathroom doorway was the main barrier to going home.",
    presentation: "The patient needed help standing from a low chair. The affected foot caught on the floor when turning.",
    history: "Before the stroke the patient walked independently. The family described the route from the bedroom, including a raised threshold and a tight turn.",
    investigations: "The team reviewed the brain imaging and assessed leg strength, balance, transfers and walking with support. A therapist observed the patient turning in both directions.",
    diagnosis: "Residual one-sided weakness and impaired balance following an ischaemic stroke.",
    challenge: "A straight hospital corridor offered little opportunity to practise the manoeuvre that mattered most at home.",
    approach: "The therapists recreated the turn with floor markers. Sessions combined sit-to-stand practice, supported walking and supervised changes of direction.",
    rationale: "Breaking the route into smaller tasks let the team identify where the patient needed physical help and where verbal cues were enough.",
    intervention: "A physiotherapist supervised gait training while an occupational therapist assessed the doorway and demonstrated safe support to the family.",
    recovery: "At eight weeks the patient could walk the route with a stick and someone nearby. Turning when tired remained difficult, so the team continued balance work.",
    timeline: [["Day 0", "Rehabilitation assessment."], ["Day 3", "Home route mapped."], ["Week 2", "Turning practice began."], ["Week 4", "Family training."], ["Week 8", "Walking reassessed."]],
    perspective: "The doorway gave us a specific problem to solve. Once we watched the turn, we could see where the patient needed support.",
    takeaways: ["A family description of the home layout changed the rehabilitation goal.", "The follow-up recorded the assistance still needed as well as the distance walked."],
  },
  {
    slug: "breast-cancer-receptor-testing", journal: "breast-cancer-biomarkers",
    title: "How receptor testing changed a breast cancer treatment discussion", shortTitle: "Breast cancer and receptor testing",
    summary: "An inconclusive HER2 result left a question open after biopsy. A second test helped the breast team and patient discuss treatment.",
    condition: "Invasive breast cancer", procedure: "HER2 testing", hospital: "Mazumdar Shaw Medical Center, Bengaluru", team: "Breast oncology team",
    followUp: "6 weeks", published: "2026-07-28", status: "sample",
    overview: "A core biopsy confirmed invasive breast cancer. The report showed oestrogen receptor expression, but the first HER2 test was inconclusive. The team requested further testing on the biopsy tissue.",
    presentation: "The patient attended the breast clinic after noticing a firm lump that persisted for several weeks.",
    history: "There had been no previous treatment for breast cancer. The patient wanted to know which decisions could be made at the first oncology consultation.",
    investigations: "Breast imaging guided a core biopsy. Immunohistochemistry showed an oestrogen receptor-positive tumour and an equivocal HER2 score of 2+. The laboratory then performed in situ hybridisation.",
    diagnosis: "Invasive breast carcinoma with oestrogen receptor expression and no HER2 gene amplification on the follow-up test.",
    challenge: "The first pathology report confirmed the cancer but left uncertainty about whether treatment targeting HER2 would be relevant.",
    approach: "The multidisciplinary team reviewed the completed receptor panel alongside the imaging and surgical findings.",
    rationale: "Clarifying the HER2 result allowed the oncologist to explain which treatment options matched the tumour biology.",
    intervention: "After breast-conserving surgery, the team discussed radiotherapy and endocrine therapy with the patient in the context of the final pathology.",
    recovery: "At six weeks the wound had healed. The patient was working on shoulder mobility and had a follow-up appointment to discuss the next stage of care.",
    timeline: [["Day 0", "Breast clinic visit."], ["Day 4", "Core biopsy."], ["Day 12", "HER2 result clarified."], ["Week 3", "Surgery."], ["Week 6", "Oncology review."]],
    perspective: "We separated the questions the first biopsy had answered from the one still waiting for a laboratory result. That helped the patient prepare for the next visit.",
    takeaways: ["A second test resolved the equivocal HER2 result.", "The team discussed the receptor findings alongside the surgical pathology."],
  },
  {
    slug: "liver-transplant-assessment-for-cirrhosis", journal: "liver-transplant-assessment",
    title: "Assessing transplant options after repeated admissions for cirrhosis", shortTitle: "Liver transplant assessment for cirrhosis",
    summary: "Repeated fluid build-up and declining strength led to a transplant assessment that included nutrition, mobility and family support.",
    condition: "Decompensated cirrhosis", procedure: "Transplant assessment", hospital: "Mazumdar Shaw Medical Center, Bengaluru", team: "Liver transplant team",
    followUp: "2 months", published: "2026-06-09", status: "sample", diagnostic: "liver-function-profile-lft",
    overview: "A patient with cirrhosis returned to hospital several times with ascites. The liver team began a transplant assessment while addressing reduced food intake and loss of strength.",
    presentation: "Increasing abdominal swelling made meals uncomfortable. Even the walk from the waiting room to the clinic required a rest.",
    history: "The patient had needed repeated drainage of abdominal fluid and had become less active between admissions.",
    investigations: "The assessment included liver and kidney blood tests, abdominal imaging, a cardiac review and an assessment of nutrition and physical function.",
    diagnosis: "Decompensated cirrhosis with recurrent ascites and reduced functional reserve.",
    challenge: "Fluid accumulation made body weight an unreliable guide to changes in muscle mass. The team needed a clearer picture of everyday function.",
    approach: "The transplant team coordinated the medical assessment with dietetic and physiotherapy reviews and discussed support at home with the family.",
    rationale: "Reviewing function alongside blood tests helped identify problems the patient could work on while the assessment continued.",
    intervention: "The patient completed the initial transplant work-up. A dietitian reviewed meal size and frequency, and the physiotherapist agreed on a supervised activity plan.",
    recovery: "At two months the patient could walk farther between rests. The transplant team continued to review fluid control and eligibility. No transplant had yet taken place.",
    timeline: [["Day 0", "Referral after readmission."], ["Week 1", "Imaging and blood tests."], ["Week 2", "Nutrition review."], ["Week 4", "Team assessment."], ["Month 2", "Mobility reviewed."]],
    perspective: "A change in weight could reflect fluid as much as nutrition. Asking how far the patient could walk gave us a second way to follow progress.",
    takeaways: ["Nutrition and mobility were assessed during the transplant work-up.", "The outcome at two months records progress during assessment, before any transplant."],
  },
  {
    slug: "cardiac-rehabilitation-after-bypass", journal: "cardiac-rehabilitation-after-bypass",
    title: "Returning to neighbourhood walks after coronary bypass surgery", shortTitle: "Cardiac rehabilitation after bypass",
    summary: "Supervised rehabilitation helped a patient work towards a familiar walking route after heart surgery.",
    condition: "Coronary artery disease", procedure: "Cardiac rehabilitation", centreName: "Cardiac Sciences", hospital: bengaluru, team: "Cardiac rehabilitation team",
    followUp: "12 weeks", published: "2026-05-16", status: "sample", featuredVideoId: "iUnaX7-nP0M",
    overview: "After coronary bypass surgery, a patient was comfortable walking around the house but worried about a slope on the way to a nearby park.",
    presentation: "The patient stopped often on longer walks and was unsure how to judge the effort involved.",
    history: "Before surgery the patient had walked to the park daily. During recovery, a family member accompanied every trip outside.",
    investigations: "The rehabilitation team reviewed the surgical discharge record and symptoms, then measured heart rate, blood pressure and perceived effort during a supervised walk.",
    diagnosis: "Reduced exercise tolerance during recovery from coronary artery bypass grafting for coronary artery disease.",
    challenge: "The walk to the park combined distance and a climb. Increasing both together made it hard to tell which part caused difficulty.",
    approach: "The team started with measured walks on level ground. The patient tracked symptoms and effort during each session.",
    rationale: "Repeating the same level route gave the patient and therapist a way to compare effort before adding the incline.",
    intervention: "Supervised sessions progressed from short intervals to continuous walking. The therapist then introduced a gentle incline and reviewed recovery after each session.",
    recovery: "At twelve weeks the patient could reach the park with one planned rest. The team agreed on a home routine and a review date.",
    timeline: [["Week 1", "Baseline walk."], ["Week 3", "Supervised intervals."], ["Week 6", "Continuous walking."], ["Week 9", "Incline introduced."], ["Week 12", "Park route completed."]],
    perspective: "The slope was a small part of the route but a large part of the patient’s concern. We could practise it separately in rehabilitation.",
    takeaways: ["A familiar route provided a meaningful recovery goal.", "Separating distance from incline helped the team assess changes in effort."],
  },
  {
    slug: "exercise-plan-for-knee-pain", journal: "exercise-knee-osteoarthritis",
    title: "Adapting an exercise plan for knee pain on stairs", shortTitle: "Exercise for knee pain on stairs",
    summary: "The physiotherapy team adjusted a strengthening programme around a patient’s daily climb to a first-floor flat.",
    condition: "Knee osteoarthritis", procedure: "Exercise therapy", hospital: bengaluru, team: "Joint preservation team",
    followUp: "8 weeks", published: "2026-04-03", status: "sample",
    procedures: ["orthopaedic-joint-preservation", "knee-mri-imaging"],
    overview: "A patient with knee osteoarthritis could walk comfortably on level ground but had started avoiding trips outside because of pain on the stairs.",
    presentation: "Pain was most noticeable on the descent. Standing from a low chair also took longer than before.",
    history: "A previous home programme had been difficult to keep up with on days when the patient made several trips downstairs.",
    investigations: "The physiotherapist assessed knee movement, thigh strength and control during a step down. The team reviewed the existing knee radiographs.",
    diagnosis: "Symptomatic knee osteoarthritis with reduced strength and control during loaded knee bending.",
    challenge: "The stairs were unavoidable. The original plan gave the same exercises on busy and quiet days despite the difference in activity.",
    approach: "The physiotherapist and patient mapped out a typical week and chose a small number of exercises that fitted the daily routine.",
    rationale: "Counting the stair trips helped the team understand how much work the knee was already doing.",
    intervention: "Sessions combined supported sit-to-stand practice with controlled step-downs. The therapist adjusted repetitions after reviewing the patient’s activity diary.",
    recovery: "At eight weeks the patient reported fewer pauses on the stairs and had resumed short outings. The handrail was still helpful on the descent.",
    timeline: [["Week 1", "Step assessment."], ["Week 2", "Activity diary reviewed."], ["Week 4", "Exercises adjusted."], ["Week 8", "Stair use reassessed."]],
    perspective: "The stairs were part of the exercise load every day. Once we counted those trips, it became much easier to agree on a realistic plan.",
    takeaways: ["The assessment included a task that regularly triggered pain.", "The home programme took account of the patient’s usual physical activity."],
  },
];
