export interface JournalContributor {
  name: string;
  credentials: string;
  profile?: string;
  avatar?: string;
  editorial?: boolean;
}

export interface Journal {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  published: string;
  updated: string;
  lastReviewed?: string;
  reviewDue?: string;
  author: JournalContributor;
  coAuthors?: JournalContributor[];
  reviewer?: JournalContributor;
  disclosures?: string;
  status: "sample" | "published";
  noIndex?: boolean;
  canonical?: string;
  seoTitle?: string;
  description?: string;
  speciality: string;
  centre: string;
  organ: string;
  procedures: string[];
  conditions: string[];
  symptoms: string[];
  doctors: string[];
  photoSource: string;
  imageAlt?: string;
  bookingHref?: string;
  takeaways: string[];
  simple: string;
  context: string[];
  approach: string[];
  advances: string[];
  selection: string[];
  outcomes: string[];
  expertise: string;
  perspective: string;
  video?: { id: string; title: string };
  advice: string;
  faqs: { question: string; answer: string }[];
  references: [string, string][];
  stories?: JournalStory[];
}

export type JournalStory = {
  category: string;
  title: string;
  href: string;
} & ({ photoSource: string } | { image: string });

const kneeCare = {
  speciality: "orthopaedics", centre: "orthopaedics", organ: "bones",
  procedures: ["knee-replacement-surgery", "orthopaedic-joint-preservation", "knee-mri-imaging", "knee-arthroscopy"],
  conditions: ["knee-osteoarthritis"], symptoms: ["joint-pain-and-swelling"],
  doctors: ["dr-abhinandan-s-punit", "dr-amarnath-reddy", "dr-aditya-h-kumar"],
};

const cardiacCare = {
  speciality: "cardiology", centre: "cardiology", organ: "heart",
  doctors: ["dr-bagirath-raghuraman", "dr-arunkumar-ullegaddi"],
};

const osteoarthritisGuide: [string, string] = [
  "NICE. Osteoarthritis in over 16s. Diagnosis and management (NG226).",
  "https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
];

const kneeSurgeryGuide: [string, string] = [
  "American Academy of Orthopaedic Surgeons. Surgical management of osteoarthritis of the knee. Clinical practice guideline.",
  "https://www.aaos.org/globalassets/quality-and-practice-resources/surgical-management-knee/smoak2cpg.pdf",
];

const kneeReview: Journal = {
  ...kneeCare,
  slug: "robotic-knee-replacement-evidence",
  title: "Robotic-assisted knee replacement: what the evidence shows",
  shortTitle: "Robotic-assisted knee replacement",
  summary: "How robotic guidance changes knee surgery, what studies show about recovery and implant life, and who might benefit.",
  status: "sample",
  published: "2026-09-12", updated: "2026-10-02", lastReviewed: "2026-10-02", reviewDue: "2027-10",
  author: { name: "Dr. Arjun Menon", credentials: "MS (Ortho) · Joint replacement" },
  reviewer: { name: "Dr. Kavya Rao", credentials: "DNB (Ortho) · Orthopaedics" },
  photoSource: "knee-replacement-surgery",
  takeaways: [
    "The surgeon plans the operation and controls the instruments. Robotic guidance helps carry out the plan.",
    "More precise implant positioning does not always translate into less pain or better movement.",
    "Trials have found similar average knee function with and without robotic assistance at follow-up.",
    "The decision starts with how arthritis affects daily life and what other treatments have helped.",
  ],
  simple: "Imagine trying to walk downstairs with a painful, stiff knee. A knee replacement gives the worn ends of the bones new surfaces so they can move against each other. A robotic system helps the surgeon map the knee, plan where those surfaces should sit and check the position during the operation. You still need time and rehabilitation to get back to those stairs.",
  context: [
    "Knee osteoarthritis can make a familiar route feel much longer. Some people first notice pain when getting up from a low chair. Others stop taking a morning walk because the knee feels unreliable, or wake several times a night when they turn in bed. These details help the orthopaedic team understand what a successful treatment would mean to you.",
    "The knee has several areas where bones meet. Cartilage normally helps those surfaces glide. As the joint changes, the pattern of wear, the way the leg lines up and the tension in the surrounding soft tissues can all affect movement. Two people with similar X-rays can have very different pain and limits on activity.",
    "Care usually starts with advice and therapeutic exercise tailored to the person. Weight management can also help when appropriate. A clinician may discuss pain relief to support activity. If these measures are unsuitable or symptoms still substantially affect quality of life, it is reasonable to discuss referral for a joint replacement assessment.",
  ],
  approach: [
    "Before recommending an operation, the surgeon examines the knee, reviews imaging and asks which activities have become difficult. The team considers whether damage is confined to one part of the joint or affects several areas. That distinction can influence whether a partial or total replacement is worth considering.",
    "In a conventional total knee replacement the surgeon uses physical guides and measurements to prepare the ends of the thigh bone and shin bone. Metal components cover the prepared surfaces and a smooth plastic insert sits between them. The team checks that the knee bends, straightens and feels stable through its range of movement.",
    "In a robotic-assisted procedure, the team also creates a digital representation of the joint. Some systems use a scan taken before the operation. Others build a map from points recorded during surgery. The surgeon checks that this virtual map matches the actual knee before using it to guide the instruments.",
    "The surgeon can adjust the planned size and position of the components. On some platforms, a robotic arm helps keep a cutting tool within the planned area. The surgeon checks the result with trial components and can change the plan if the joint is too tight or too loose. The clinical decisions still belong to the operating team.",
  ],
  advances: [
    "One development is the ability to see how changing the position of a component might affect the space between the bones as the knee moves. For example, a knee might feel well balanced when straight but tighter on one side when bent. Measurements taken during surgery can help the team compare options before making a final choice.",
    "A useful distinction when reading about this technology is the difference between achieving a planned angle and achieving a better result for the patient. Researchers can measure the first on an image. To understand the second, they need to ask people about pain, walking, sleep and confidence in the joint over time.",
    "Another distinction is the comparison group. Some trials compare a robot with conventional guides. Others compare it with computer navigation, which already gives the surgeon digital feedback. A benefit over one technique cannot automatically be assumed for the other.",
  ],
  selection: [
    "The first question is whether joint replacement itself is likely to help. A referral decision takes account of pain, stiffness, reduced function and the effect on daily life. Age alone should not rule someone out of an assessment. The surgeon also considers general health, previous operations and the risks of anaesthesia and surgery.",
    "For someone with an unusually shaped joint or a previous injury, it may be worth asking the surgeon to show where the plan would be difficult to achieve with standard instruments. Ask what the extra measurements would change in your particular knee, how often the team uses the system and what they would do if they needed to switch techniques.",
    "Practical considerations matter too. Check whether an extra scan is necessary, what is included in the estimate and how you will get to physiotherapy. If there are stairs at home, ask how the team will help you practise before discharge. These questions can make the difference between a plan that looks good on paper and one that works at home.",
  ],
  outcomes: [
    "The ROAM randomised trial assigned 100 people to robotic-assisted or conventional total knee replacement. At two months the robotic group reported a greater average improvement in pain. By six months the difference in average pain improvement was no longer statistically significant. The researchers found no clinically meaningful difference in knee function at six months.",
    "The RASKAL trial studied 303 people and compared robotic assistance with computer navigation. At two years the groups reported similar outcomes. These results describe averages across groups. They cannot predict how quickly one particular person will walk outdoors again or return to work.",
    "Implant life is a separate question. Registry studies can follow many more operations over longer periods and record whether another operation was needed to replace a component. In a registry study with up to five years of follow-up, researchers found similar implant survival with and without robotic assistance. A knee that has not required revision can still be painful, which is why patient questionnaires and revision records answer different questions.",
    "When comparing claims, look for three details. Who took part in the study, what was the alternative treatment and how long did follow-up last? A difference in the first few weeks can matter to someone caring for a family member. It tells us much less about how the knee will feel in ten years.",
  ],
  expertise: "Narayana Health’s orthopaedic services include joint preservation, knee replacement and rehabilitation. A consultation can bring these options together. Bring previous imaging, a list of treatments you have tried and an example of a movement you hope to regain. The team can use these to discuss which options fit your joint and your goals.",
  perspective: "How much of the procedure is guided by a computer, and which decisions does the surgeon make? Dr. Abhinandan S Punit discusses robotic knee replacement in this Narayana Health explanation.",
  video: { id: "b554qQdqH10", title: "Robotic knee replacement with Dr. Abhinandan S Punit" },
  advice: "Arrange an assessment if pain limits walking or sleep, the knee repeatedly gives way, or your usual activities are becoming harder despite treatment. After surgery, seek urgent medical help for increasing redness, wound discharge, fever or new calf swelling. Sudden chest pain or difficulty breathing requires emergency care.",
  faqs: [
    { question: "Is robotic knee replacement safer than conventional surgery?", answer: "Both approaches carry risks such as infection, blood clots and stiffness. Greater precision on a scan alone cannot establish a lower complication rate. Ask your surgeon how your medical history affects these risks and what the team will do to reduce them." },
    { question: "Will I recover faster with robotic assistance?", answer: "Some studies report an early difference in pain, but a faster recovery is not guaranteed. Strength before surgery, pain control, support at home and access to rehabilitation all influence the return to everyday activities." },
    { question: "Does the robot choose the implant?", answer: "The surgeon chooses the implant and checks the fit. The software can show how different sizes or positions would change the plan. Ask which implants are compatible with the system at your hospital." },
    { question: "Will my insurance cover the robotic part of the procedure?", answer: "Coverage depends on your policy. Request an itemised estimate for the implant, imaging, robotic assistance, hospital stay and physiotherapy. Ask your insurer to confirm the approved amount and any costs you would pay before you book." },
  ],
  references: [
    osteoarthritisGuide, kneeSurgeryGuide,
    ["ROAM trial. Robotic-assisted versus conventional total knee arthroplasty. Six-month results.", "https://pubmed.ncbi.nlm.nih.gov/37652449/"],
    ["RASKAL trial. Robotic assistance and computer navigation in total knee arthroplasty. Two-year results.", "https://pubmed.ncbi.nlm.nih.gov/41944850/"],
    ["The BMJ. Registry analysis of implant survival after knee replacement.", "https://www.bmj.com/content/394/bmj-2026-100691"],
    ["NHS. Complications of a knee replacement.", "https://www.nhs.uk/tests-and-treatments/knee-replacement/complications/"],
    ["Narayana Health. Orthopaedics and joint replacement services.", "https://www.narayanahealth.org/center-of-excellence/orthopaedics"],
  ],
};

const sample = { status: "sample", author: { name: "Narayana Health editorial team", credentials: "Clinical journal preview", editorial: true } } as const;

export const journals: Journal[] = [
  kneeReview,
  {
    ...sample, ...cardiacCare,
    slug: "aortic-stenosis-tavi", shortTitle: "Aortic stenosis and TAVI",
    title: "Aortic stenosis: how the heart team assesses suitability for TAVI",
    summary: "How symptoms, valve anatomy and the route through the blood vessels shape a decision about valve replacement.",
    published: "2026-08-25", updated: "2026-11-24",
    procedures: ["transcatheter-aortic-valve-implantation-tavi", "echocardiography"],
    conditions: ["aortic-valve-stenosis"], symptoms: ["shortness-of-breath"],
    photoSource: "transcatheter-aortic-valve-implantation-tavi",
    takeaways: ["A narrowed aortic valve makes it harder for the heart to pump blood out.", "An echocardiogram helps measure the severity.", "The heart team compares catheter treatment and surgery for each person."],
    simple: "TAVI replaces the aortic valve through a thin tube, usually inserted into an artery at the top of the leg. The new valve opens inside the old one.",
    context: ["Someone who used to walk uphill easily may start pausing for breath. When the aortic valve is stiff and narrow, the heart has to work harder to push blood through it. The pattern of symptoms and an ultrasound scan help establish whether the valve is responsible."],
    approach: ["A heart team reviews the echocardiogram, general health and previous operations. If replacement is appropriate, it discusses catheter treatment and surgical replacement, including what recovery involves for each."],
    advances: ["CT planning allows the team to measure the opening where the new valve will sit and trace the path through the arteries. This helps determine the size of the valve and whether there is room to bring it into position safely."],
    selection: ["Valve shape, blood vessel size, other conditions, frailty and the need for additional heart surgery can change the recommendation. How long the valve is expected to last matters when planning future care."],
    outcomes: ["The team looks for improvement in breathlessness and activity, checks how the valve opens and monitors for leakage or changes in heart rhythm. Some people need a pacemaker after treatment."],
    expertise: "At Narayana Health, interventional cardiologists, imaging specialists and cardiac surgeons review valve scans together to plan treatment and follow-up.",
    perspective: "In his guide to TAVI, Narayana Health cardiologist Dr. Vikram S Patil explains how vessel size and calcium deposits affect the choice of valve. Ask the team to show you those features on your own scan.",
    advice: "Have new breathlessness on exertion assessed promptly. Fainting, severe breathlessness or chest pain requires emergency assessment.",
    faqs: [
      { question: "Are TAVI and TAVR different procedures?", answer: "The two names describe the same catheter-based approach to aortic valve replacement." },
      { question: "Why do I need a scan after treatment?", answer: "Ultrasound lets the team check blood flow and look for any leak around the new valve over time." },
    ],
    references: [["American Heart Association. Transcatheter aortic valve replacement.", "https://www.heart.org/en/health-topics/heart-valve-problems-and-disease/understanding-your-heart-valve-treatment-options/what-is-tavr"], ["Dr. Vikram S Patil. What is TAVI? Narayana Health.", "https://www.narayanahealth.org/blog/tavi-heart-valve-replacement"]],
  },
  {
    ...sample, speciality: "neurology", centre: "neurology", organ: "brain",
    slug: "stroke-rehabilitation-goals", shortTitle: "Stroke rehabilitation goals",
    title: "Stroke rehabilitation: setting goals for life at home",
    summary: "How everyday tasks help a rehabilitation team measure progress after a stroke and plan support at home.",
    published: "2026-07-18", updated: "2026-09-01",
    doctors: ["dr-akash-j", "dr-gopal-krishna-dash"], procedures: ["stroke-neuro-rehabilitation"],
    conditions: ["ischemic-stroke"], symptoms: [], photoSource: "stroke-neuro-rehabilitation",
    takeaways: ["Rehabilitation goals start with what the person wants to do.", "Walking, speech and swallowing can need different kinds of support.", "The plan changes as ability, confidence and fatigue change."],
    simple: "Making a cup of tea can involve standing safely, reaching, remembering the steps and holding a cup. Each part of that one activity can become a goal for therapy.",
    context: ["The effects of a stroke vary with the area of the brain affected. A person who can walk independently may still have difficulty finding words or following a conversation in a busy room."],
    approach: ["The team assesses movement, thinking, communication and swallowing. The person and their family agree on meaningful goals with the therapists, who break them into smaller tasks that can be practised safely."],
    advances: ["Video sessions can extend rehabilitation into the home when the person prefers this and has the right support. A therapist can observe the layout of a room and suggest changes, then review how well they work."],
    selection: ["The team considers fatigue, safety, equipment and whether help is available at home. Some assessments and exercises need hands-on support in person."],
    outcomes: ["A change from needing two people to help with dressing to needing one can be meaningful progress. Reviews also consider communication, participation and the support a carer needs."],
    expertise: "Narayana Health’s neurorehabilitation service brings together physiotherapy, occupational therapy and speech and swallowing support following stroke.",
    perspective: "For a rehabilitation review, describe one task that has become easier and one that remains difficult. This helps the team decide where a change in technique or equipment might help.",
    advice: "Sudden face drooping, arm weakness or difficulty speaking is an emergency. Seek emergency care immediately, even if symptoms disappear.",
    faqs: [
      { question: "Can a family member join a session?", answer: "With the person’s agreement, the team can involve carers and show them how to support daily activities safely." },
      { question: "What happens when I reach a goal?", answer: "Review the next activity that matters to you with the team. Goals can change throughout recovery." },
    ],
    references: [["NICE. Stroke rehabilitation in adults (NG236).", "https://www.nice.org.uk/guidance/ng236/chapter/Recommendations"], ["Narayana Health. Neurorehabilitation services.", "https://www.narayanahealth.org/specialities/neuro-rehabilitation"]],
  },
  {
    ...sample, speciality: "oncology", centre: "oncology", organ: "breast",
    slug: "breast-cancer-biomarkers", shortTitle: "Breast cancer biomarkers",
    title: "Breast cancer biomarkers: reading an ER, PR and HER2 report",
    summary: "What three common results on a pathology report tell your care team about treatment options.",
    published: "2026-06-04", updated: "2026-06-17",
    doctors: ["dr-akshita-singh", "dr-nidhi-tandon"], procedures: ["chemotherapy-medical-oncology", "radiation-therapy-imrt"],
    conditions: ["breast-cancer"], symptoms: [], photoSource: "breast-cancer",
    takeaways: ["Biomarker tests look for features of cancer cells.", "ER and PR describe hormone receptors. HER2 is a protein involved in cell growth.", "Treatment planning combines these results with the stage and other findings."],
    simple: "A pathologist looks for proteins in a tissue sample. Finding a particular protein can tell your doctor which medicines are more likely to work.",
    context: ["Two breast tumours of the same size can behave differently. A biopsy provides tissue for diagnosis and tests that help explain what may be driving the cancer’s growth."],
    approach: ["The report describes oestrogen receptors (ER), progesterone receptors (PR) and HER2. A positive hormone receptor result can make endocrine therapy an option. A HER2-positive result can guide treatment directed at that protein."],
    advances: ["Some HER2 results need a second test that looks at copies of the HER2 gene. Recording the exact test result can also help the oncology team assess newer treatment options in advanced disease."],
    selection: ["The team considers the whole report alongside the stage of disease, other health conditions and previous treatment. If cancer returns, the team may recommend another biopsy because markers can change."],
    outcomes: ["A marker helps predict the likelihood of response to a type of treatment. Individual benefit depends on several factors, and the care team checks response over time."],
    expertise: "Narayana Health’s breast oncology and medical oncology services offer consultations on surgery and drug treatment. A pathology report helps both teams discuss the sequence of care.",
    perspective: "Dr. Akshita Singh explains the role of surgery in breast cancer care. Ask how the pathology results influence the timing of surgery and medicines in your case.",
    video: { id: "ZA0N1jkqLQA", title: "Surgery in breast cancer with Dr. Akshita Singh" },
    advice: "Arrange a review of a new breast lump, skin dimpling or nipple change. If you have a biopsy report, ask when the remaining marker results will be available.",
    faqs: [
      { question: "What does triple negative mean?", answer: "The cancer tests negative for ER, PR and HER2. Your oncologist can explain which other treatments or tests may be relevant." },
      { question: "Are these tests for inherited cancer risk?", answer: "These are tests on the tumour. Testing for inherited changes is a separate discussion and may involve a blood or saliva sample." },
    ],
    references: [["National Cancer Institute. Breast cancer biomarker tests.", "https://www.cancer.gov/types/breast/diagnosis/breast-cancer-biomarker-tests"]],
  },
  {
    ...sample, ...cardiacCare,
    slug: "cardiac-rehabilitation-after-bypass", shortTitle: "Cardiac rehabilitation after bypass",
    title: "Cardiac rehabilitation after bypass surgery: returning to activity",
    summary: "How supervised exercise, education and support help people build confidence after bypass surgery.",
    published: "2026-05-09", updated: "2026-10-12",
    procedures: ["cardiac-rehabilitation-therapy", "coronary-artery-bypass-graft-cabg"],
    conditions: ["coronary-artery-disease"], symptoms: ["chest-pain"], photoSource: "cardiac-rehabilitation-therapy",
    takeaways: ["Rehabilitation includes supervised exercise, education and emotional support.", "The team sets the starting level after a clinical assessment.", "Goals can include everyday activities such as returning to work."],
    simple: "Cardiac rehabilitation gives you a team to help you become active again after heart surgery. You can practise at an agreed pace and ask questions about symptoms along the way.",
    context: ["After bypass surgery, a short walk may feel uncertain even for someone who was active before. Recovery also involves managing the factors that contributed to coronary artery disease."],
    approach: ["A rehabilitation professional reviews symptoms, medicines, healing and current activity. Together you set a practical goal and discuss how to exercise, eat well and manage stress during recovery."],
    advances: ["Some programmes combine centre visits with supported activity at home. A record of what you could do and how you felt helps the team review the plan between sessions."],
    selection: ["Bypass surgery is a common reason for referral. The surgical team can advise when to start and what restrictions apply while the chest heals."],
    outcomes: ["The team may track walking tolerance, symptoms and confidence. Education and long-term support also help people manage cardiovascular risk factors after the supervised programme ends."],
    expertise: "The cardiac care team at Narayana Health can connect follow-up after bypass surgery with a discussion of rehabilitation and longer-term prevention.",
    perspective: "Bring a description of your usual day to the rehabilitation assessment. A flight of stairs, a long commute or a physically demanding job each asks something different of the recovery plan.",
    advice: "Tell the team about changes in exercise tolerance. Stop activity and seek emergency help for new chest pressure, severe breathlessness or fainting.",
    faqs: [
      { question: "Is rehabilitation only for people who exercised before surgery?", answer: "No. The starting point is based on your current ability and the medical team’s assessment." },
      { question: "Who can arrange a referral?", answer: "Ask your cardiologist or surgeon about a referral and the timing of your first assessment." },
    ],
    references: [["American Heart Association. What is cardiac rehabilitation?", "https://www.heart.org/en/health-topics/cardiac-rehab/what-is-cardiac-rehabilitation/"], ["American Heart Association. Who is eligible for cardiac rehabilitation?", "https://www.heart.org/en/health-topics/cardiac-rehab/am-i-eligible-for-cardiac-rehab"]],
  },
  {
    ...sample, speciality: "gastroenterology", centre: "liver-transplant", organ: "liver",
    slug: "liver-transplant-assessment", shortTitle: "Liver transplant assessment",
    title: "Liver transplant assessment: what the team needs to know",
    summary: "Why a transplant assessment covers heart and lung health, nutrition, family support and follow-up as well as liver function.",
    published: "2026-03-11", updated: "2026-04-02",
    doctors: ["dr-aditi-rao", "dr-gayathri-gopalakrishnan"], procedures: ["liver-transplant"],
    conditions: ["liver-cirrhosis"], symptoms: ["jaundice-yellowing-eyes-skin"], photoSource: "liver-transplant",
    imageAlt: "A clinician holds an anatomical model of the liver in gloved hands.",
    takeaways: ["An assessment checks both the need for a transplant and the risks of surgery.", "Living and deceased donor options involve different assessments.", "Long-term medicines and follow-up are part of planning from the start."],
    simple: "The team considers how ill the liver is, whether the rest of the body can cope with surgery and what help you will need afterwards.",
    context: ["With advanced cirrhosis, the liver may struggle to carry out everyday functions. A specialist can discuss whether complications and the course of the illness make transplant evaluation appropriate."],
    approach: ["Blood tests, scans and heart and lung assessments give the team a picture of overall health. Conversations about nutrition, medicines, transport and support at home help prepare for recovery."],
    advances: ["Living donor transplantation allows part of a healthy liver to be transplanted. Detailed imaging helps assess the size and blood supply of the portion being considered and the liver that would remain with the donor."],
    selection: ["The transplant team weighs the severity of liver disease against surgical risks and possible barriers to recovery. A potential living donor has a separate assessment focused on their own health and safety."],
    outcomes: ["An assessment may lead to further treatment, review later or consideration for transplantation. After a transplant, regular tests help the team monitor the liver and adjust anti-rejection medicines."],
    expertise: "At Narayana Health, transplant coordinators help families understand the evaluation, arrange investigations and prepare for follow-up with the liver team.",
    perspective: "Ask the coordinator which appointments a family member should attend and how to contact the team if symptoms change between visits. A written plan can help when several assessments take place on different days.",
    advice: "Contact your liver team promptly for increasing jaundice or abdominal swelling. Vomiting blood, black stools or new confusion needs emergency care.",
    faqs: [
      { question: "Does referral mean I am on a waiting list?", answer: "Referral starts the assessment. The team discusses the findings and next steps before a decision about listing." },
      { question: "What should I take to the assessment?", answer: "Bring recent reports and scans, a current medicine list and any questions you or your family have about care at home." },
    ],
    references: [["NIDDK. Liver transplant.", "https://www.niddk.nih.gov/health-information/liver-disease/liver-transplant"], ["Narayana Health. Transplant counselling and coordinator support.", "https://www.narayanahealth.org/procedures/transplant-counselling-and-coordinator-support-liver-transplant-guidance"]],
  },
  {
    ...sample, speciality: "neurology", centre: "neurology", organ: "brain",
    slug: "first-seizure-assessment", shortTitle: "First seizure assessment",
    title: "A first suspected seizure: what an EEG can tell us",
    summary: "How a witness account, examination and brain wave recording fit together after a suspected seizure.",
    published: "2025-11-08", updated: "2026-11-10",
    doctors: ["dr-gopal-krishna-dash", "dr-kuldeep-shetty"], procedures: ["absence-seizures-children"],
    conditions: ["epilepsy-disorders"], symptoms: ["seizures-and-convulsions"], photoSource: "epilepsy-disorders",
    takeaways: ["A first suspected seizure needs urgent assessment.", "A witness can describe details the person may not remember.", "A normal EEG cannot by itself rule out epilepsy."],
    simple: "An EEG records electrical activity through small sensors placed on the scalp. It samples a period of time, so changes that occur only occasionally can be missed.",
    context: ["A sudden loss of awareness can have more than one cause. A clinician will ask what happened just before the event, how long it lasted and how the person felt afterwards."],
    approach: ["The initial assessment includes a history and examination. A heart tracing can help detect problems that mimic a seizure. If epilepsy is suspected, an EEG can help identify the type of seizure."],
    advances: ["Longer ambulatory recordings can capture activity during a person’s usual routine. Video EEG can help specialists compare a visible event with the electrical activity at the same moment."],
    selection: ["If a routine recording is normal and uncertainty remains, a specialist may consider a sleep-deprived or longer recording. The choice depends on the history and earlier results."],
    outcomes: ["The team combines the test with witness accounts and other findings. A single event does not always lead to an epilepsy diagnosis or long-term medication."],
    expertise: "Narayana Health’s neurology service offers EEG and video EEG assessment for people with suspected seizures.",
    perspective: "Dr. Gopal Krishna Dash explains common ways a seizure can appear and what an observer might notice.",
    video: { id: "Hng2aOnzqt0", title: "Recognising epileptic seizures with Dr. Gopal Krishna Dash" },
    advice: "Call emergency services for a first seizure, one lasting more than five minutes, repeated seizures without recovery, serious injury or trouble breathing.",
    faqs: [
      { question: "Is a normal EEG enough to exclude epilepsy?", answer: "No. The doctor interprets it alongside the history and may recommend additional tests." },
      { question: "What details can a witness share?", answer: "Describe the person’s movements, responsiveness, the duration and how they recovered. Safety and getting help come first." },
    ],
    references: [["NICE. Epilepsies in children, young people and adults (NG217). Diagnosis and assessment.", "https://www.nice.org.uk/guidance/ng217/chapter/diagnosis-and-assessment-of-epilepsy"], ["NHS. What to do if someone has a seizure.", "https://www.nhs.uk/symptoms/what-to-do-if-someone-has-a-seizure-fit/"], ["Narayana Health. Epilepsy assessment and treatment.", "https://www.narayanahealth.org/diseases/epilepsy"]],
  },
  {
    ...sample, ...kneeCare,
    slug: "exercise-knee-osteoarthritis", shortTitle: "Exercise for knee osteoarthritis",
    title: "Exercise for knee osteoarthritis: how to measure progress",
    summary: "Why strength, walking distance and everyday tasks are useful measures when reviewing an exercise plan.",
    published: "2025-09-03", updated: "2026-01-02", photoSource: "knee-osteoarthritis",
    takeaways: ["Exercise is a core treatment for knee osteoarthritis.", "The plan should reflect your ability and goals.", "Progress includes doing more of the activities you value."],
    simple: "Stronger muscles can help support your knee. A physiotherapist can work with you to choose movements you can practise regularly and build up over time.",
    context: ["When walking hurts, it is natural to avoid it. As activity falls, loss of strength can make getting out of a chair or climbing steps harder. The starting point for treatment is often one of these daily tasks."],
    approach: ["Guidance recommends a tailored combination of local strengthening and general aerobic activity. A clinician can discuss how much discomfort to expect when starting and when to adjust the programme."],
    advances: ["Current guidance combines therapeutic exercise with education and behaviour support where helpful. A supervised session can help someone practise a movement and adapt it for their home."],
    selection: ["Joint stiffness, other health conditions and access to equipment influence the plan. Tell the therapist about balance problems or activities that make the knee feel unstable."],
    outcomes: ["At review, compare a familiar task with the same activity a few weeks earlier. Walking farther with similar discomfort or rising from a chair with less help can signal progress."],
    expertise: "Narayana Health’s orthopaedic service offers joint preservation and joint replacement consultations. Discuss how much exercise has helped and what continues to limit everyday activity.",
    perspective: "If symptoms persist, a discussion about surgery can start with the activities you want to regain. Dr. Amarnath Reddy explains what total knee replacement involves.",
    doctors: ["dr-amarnath-reddy", "dr-abhinandan-s-punit"],
    video: { id: "SYdLmuv1jfc", title: "Total knee replacement with Dr. Amarnath Reddy" },
    advice: "Arrange a review if pain or stiffness limits daily activities despite treatment. A suddenly hot, swollen knee with fever needs urgent medical assessment.",
    faqs: [
      { question: "Will I need repeated X-rays to check progress?", answer: "Routine imaging is usually unnecessary for monitoring osteoarthritis. Your clinician will review symptoms and function and investigate unexpected changes." },
      { question: "Can I ask for supervised exercise?", answer: "Yes. A clinician can help decide whether supervised sessions would help you get started or adjust an existing plan." },
    ],
    references: [osteoarthritisGuide, kneeSurgeryGuide],
  },
];
