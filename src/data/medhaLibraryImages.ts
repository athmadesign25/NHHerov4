import type { EditorialFigureItem } from "@/components/ui/ClinicalReviewedBySection";

type Library = "procedures" | "blog" | "symptoms" | "diseases";

interface EducationalPanel {
  src: string;
  alt: string;
}

interface LibraryImageSet {
  figures: [EditorialFigureItem, EditorialFigureItem];
  panels: Record<string, EducationalPanel | undefined>;
}

type PanelSpec = readonly [section: string, slot: string, alt: string];

function imageSet(library: Library, slug: string, overviewCaption: string, figureCaption: string, panels: PanelSpec[]): LibraryImageSet {
  const root = `/images/${library}`;
  const name = `${slug}-medha`;
  return {
    figures: [
      { src: `${root}/heroes/${name}-hero-16x9.webp`, alt: overviewCaption, caption: overviewCaption },
      { src: `${root}/figures/${name}-figure-16x10.webp`, alt: figureCaption, caption: figureCaption },
    ],
    panels: Object.fromEntries(panels.map(([section, slot, alt]) => [
      section, { src: `${root}/infographics/${name}-${slot}-4x3.webp`, alt },
    ])),
  };
}

const images: Record<Library, Record<string, LibraryImageSet | undefined>> = {
  procedures: {
    "abdominal-aortic-aneurysm-repair": imageSet("procedures", "abdominal-aortic-aneurysm-repair",
      "A surgeon holds a branched aortic stent graft.",
      "A sonographer examines the patient's abdomen after aneurysm repair.",
      [
        ["recovery-care", "treatment", "Procedure steps and recovery. Plan: Review Imaging, Select Approach. Repair: Access Vessel, Place Stent Graft. Recover: Monitor Circulation, Follow-up Imaging."],
        ["what-is-it", "anatomy", "Relevant anatomy. Abdominal aorta, Renal artery, Aneurysm, Common iliac artery."],
        ["who-needs-care", "symptoms", "Reasons for specialist assessment. Aortic Dilation, Imaging Findings, Persistent Back Pain, Abdominal Pain."],
        ["when-recommended", "risk-factors", "Factors in aneurysm repair timing. Aneurysm Growth, Rupture Risk, Circulation Changes, Ongoing Pain."],
        ["eligibility", "diagnosis", "Evaluation before the procedure. Vascular Imaging, Anatomical Suitability, Heart and Lungs, Anaesthesia Review."],
      ]
    ),
    "abdominal-issues-children": imageSet("procedures", "abdominal-issues-children",
      "A paediatrician examines a girl's abdomen with her mother beside her.",
      "A sonographer scans a child's abdomen while her mother stays beside the couch.",
      [
        ["recovery-care", "treatment", "Procedure steps and recovery. Assess: Examine Child, Review Imaging. Treat: Plan Repair, Correct the Problem. Recover: Monitor Recovery, Follow-up Visit."],
        ["what-is-it", "anatomy", "Relevant anatomy. Stomach, Small intestine, Colon, Appendix."],
        ["who-needs-care", "symptoms", "Reasons for specialist assessment. Congenital Conditions, Intestinal Atresia, Appendicitis, Diaphragmatic Hernia."],
        ["when-recommended", "risk-factors", "Warning signs needing prompt assessment. Abdominal Distension, Bilious Vomiting, Severe Discomfort, High Fever."],
        ["eligibility", "diagnosis", "Evaluation before the procedure. Clinical Examination, Abdominal Imaging, Anaesthesia Review, Infection Assessment."],
      ]
    ),
    "coronary-artery-bypass-graft-cabg": imageSet("procedures", "coronary-artery-bypass-graft-cabg",
      "A cardiac surgeon works at the draped operating table during bypass surgery.",
      "A physiotherapist accompanies a patient on a supervised walk after heart surgery.",
      [
        ["recovery-care", "treatment", "Procedure steps and recovery. Plan: Review Coronaries, Plan Bypass. Bypass: Place Graft, Restore Blood Flow. Recover: Monitor Heart, Guided Walking."],
        ["what-is-it", "anatomy", "Relevant anatomy. Aorta, Bypass graft, Coronary artery, Apex."],
        ["who-needs-care", "symptoms", "Reasons for specialist assessment. Coronary Blockages, Persistent Symptoms, Imaging Findings, Activity Limits."],
        ["when-recommended", "risk-factors", "Factors in bypass timing. Disease Progression, Ongoing Symptoms, Restricted Activity, Reduced Blood Flow."],
        ["eligibility", "diagnosis", "Evaluation before the procedure. Coronary Imaging, Cardiac Assessment, Lung Assessment, Anaesthesia Review."],
      ]
    ),
    "knee-replacement-surgery": imageSet("procedures", "knee-replacement-surgery",
      "A surgeon guides a robotic arm at the patient's draped knee.",
      "A physiotherapist walks beside a patient using a frame after knee replacement.",
      [
        ["recovery-care", "treatment", "Procedure steps and recovery. Plan: Assess Alignment, Plan Resurfacing. Replace: Prepare Surfaces, Fit Implant. Recover: Manage Pain, Assisted Walking."],
        ["what-is-it", "anatomy", "Relevant anatomy. Femur, Tibia, Patella, Articular cartilage."],
        ["who-needs-care", "symptoms", "Reasons for specialist assessment. Persistent Knee Pain, Reduced Mobility, Joint Stiffness, Imaging Changes."],
        ["when-recommended", "risk-factors", "Effects of persistent knee disease. Continuing Pain, Limited Walking, Difficulty on Stairs, Restricted Movement."],
        ["eligibility", "diagnosis", "Evaluation before the procedure. Joint Imaging, Functional Assessment, General Health, Anaesthesia Review."],
      ]
    ),
    "liver-transplant": imageSet("procedures", "liver-transplant",
      "A transplant surgeon holds a liver teaching model in gloved hands.",
      "A sonographer checks blood flow in a transplanted liver using Doppler ultrasound.",
      [
        ["recovery-care", "treatment", "Procedure steps and recovery. Assess: Review Liver Function, Plan Transplant. Operate: Implant Donor Liver, Check Blood Flow. Recover: Liver ICU Care, Monitor Recovery."],
        ["what-is-it", "anatomy", "Relevant anatomy. Right lobe, Left lobe, Gallbladder, Portal vein."],
        ["who-needs-care", "symptoms", "Reasons for specialist assessment. End-Stage Cirrhosis, Declining Function, Disease Progression, Transplant Assessment."],
        ["when-recommended", "risk-factors", "Factors in transplant timing. Worsening Function, Persistent Fatigue, Reduced Activity, Increasing Care Needs."],
        ["eligibility", "diagnosis", "Evaluation before the procedure. Liver Volumetry, Doppler Imaging, Heart and Lungs, Anaesthesia Review."],
      ]
    ),
  },
  blog: {
    "understanding-heart-health-5-tips": imageSet("blog", "understanding-heart-health-5-tips",
      "A woman checks her blood pressure at home.",
      "A woman takes a brisk walk along a level park path.",
      [
        ["section-1", "anatomy", "Coronary artery anatomy. Lumen, Plaque, Artery wall, Inner lining."],
        ["key-takeaways", "prevention", "Heart health habits. Regular Activity, Blood Pressure, Cholesterol Checks, Avoid Tobacco."],
      ]
    ),
    "cancer-care-early-screening-detection": imageSet("blog", "cancer-care-early-screening-detection",
      "A screening nurse and a patient review a screening calendar together.",
      "A genetic counsellor discusses family history with a patient.",
      [
        ["key-takeaways", "screening", "Screening discussed in the article. Mammography, Cervical Screening, Colonoscopy, Low-Dose CT."],
      ]
    ),
    "living-with-migraines-triggers-relief": imageSet("blog", "living-with-migraines-triggers-relief",
      "A woman records a migraine episode in her diary.",
      "A neurologist and patient discuss sensitivity to light during migraine attacks.",
      [
        ["section-1", "symptoms", "Common migraine features. One-Sided Pain, Light Sensitivity, Sound Sensitivity, Nausea."],
        ["key-takeaways", "management", "Migraine self-management. Migraine Diary, Trigger Tracking, Regular Sleep, Hydration."],
      ]
    ),
    "can-stroke-symptoms-disappear-within-minutes": imageSet("blog", "can-stroke-symptoms-disappear-within-minutes",
      "A woman calls for emergency help when her husband develops a facial droop.",
      "A sonographer examines a patient’s carotid artery after a transient ischaemic attack.",
      [
        ["section-2", "treatment", "Urgent evaluation after TIA. Recognise: Notice Sudden Changes, Check Symptoms. Act: Call Emergency Help, Reach Hospital. Assess: Urgent Brain Imaging, Review Stroke Risk."],
        ["key-takeaways", "symptoms", "Stroke warning signs. Balance Changes, Facial Droop, Arm Weakness, Speech Difficulty."],
      ]
    ),
    "diabetes-management-and-organ-protection": imageSet("blog", "diabetes-management-and-organ-protection",
      "A woman checks her blood glucose at the kitchen table.",
      "A nurse shows a patient how a continuous glucose sensor is worn.",
      [
        ["key-takeaways", "monitoring", "Diabetes monitoring. HbA1c Test, Urine Albumin, Retinal Examination, Glucose Sensor."],
      ]
    ),
    "sugar-free-sweets-for-diabetics": imageSet("blog", "sugar-free-sweets-for-diabetics",
      "A woman selects a small portion of sweets during a festive meal.",
      "A dietitian shows a patient how to weigh a portion of sweets.",
      [
        ["key-takeaways", "nutrition", "Festive food choices. Portion Control, Balanced Meal, Stay Hydrated, Glucose Monitoring."],
      ]
    ),
  },
  symptoms: {
    "chest-pain": imageSet("symptoms", "chest-pain",
      "A man holds his chest while seated at home.",
      "A nurse places ECG electrodes on a patient during a chest pain assessment.",
      [
        ["emergency-warning", "symptoms", "Warning signs. Radiating Pain, Cold Sweat, Breathlessness, Sudden Back Pain."],
        ["causes", "risk-factors", "Possible causes. Coronary Disease, Heart Attack, Pericarditis, Acid Reflux."],
        ["diagnostic-pathway", "diagnosis", "Diagnostic evaluation. ECG, Troponin Test, Echocardiogram, Coronary CT."],
      ]
    ),
    "shortness-of-breath": imageSet("symptoms", "shortness-of-breath",
      "A woman leans forward on a chair to catch her breath.",
      "A patient breathes through a spirometer mouthpiece as a therapist guides the test.",
      [
        ["emergency-warning", "symptoms", "Warning signs. Speech Interrupted, Breathlessness at Rest, High Fever, Blue Lips."],
        ["causes", "risk-factors", "Possible causes. Heart Failure, Asthma, Pulmonary Embolism, Interstitial Lung Disease."],
        ["diagnostic-pathway", "diagnosis", "Diagnostic evaluation. Chest Imaging, Spirometry, Arterial Blood Gas, Echocardiogram."],
      ]
    ),
    "chronic-cough": imageSet("symptoms", "chronic-cough",
      "A man raises his elbow to cover his cough.",
      "A patient exhales into a handheld device during a nitric oxide breath test.",
      [
        ["emergency-warning", "symptoms", "Warning signs. Coughing Blood, Weight Loss, Worsening Breathlessness, Persistent Hoarseness."],
        ["causes", "risk-factors", "Possible causes. Asthma, Acid Reflux, Postnasal Drip, Medication Effects."],
        ["diagnostic-pathway", "diagnosis", "Diagnostic evaluation. Chest CT, Sputum Analysis, Bronchoscopy, FeNO Test."],
      ]
    ),
    "palpitations-irregular-heartbeat": imageSet("symptoms", "palpitations-irregular-heartbeat",
      "A woman checks her wrist pulse during a quiet moment at home.",
      "A technician fits a portable heart rhythm recorder and connects the chest leads.",
      [
        ["emergency-warning", "symptoms", "Warning signs. Fainting, Chest Tightness, Dizziness, Rapid Resting Pulse."],
        ["causes", "risk-factors", "Possible causes. Atrial Fibrillation, Thyroid Overactivity, Anaemia, Excess Caffeine."],
        ["diagnostic-pathway", "diagnosis", "Diagnostic evaluation. Holter Monitor, Resting ECG, Echocardiogram, Electrophysiology Study."],
      ]
    ),
    "severe-headache-migraine": imageSet("symptoms", "severe-headache-migraine",
      "A woman presses her fingers to her temple as she sits in an armchair.",
      "A technologist positions a patient’s head for a CT scan.",
      [
        ["emergency-warning", "symptoms", "Warning signs. Sudden Severe Headache, Fever and Stiffness, New Weakness, Headache on Straining."],
        ["causes", "risk-factors", "Possible causes. Migraine, Tension Headache, Cluster Headache, Venous Sinus Thrombosis."],
        ["diagnostic-pathway", "diagnosis", "Diagnostic evaluation. Brain MRI, MR Angiography, Head CT, Lumbar Puncture."],
      ]
    ),
    "seizures-and-convulsions": imageSet("symptoms", "seizures-and-convulsions",
      "A woman kneels beside a person resting on his side after a seizure.",
      "A technician connects scalp electrodes for a bedside video EEG.",
      [
        ["emergency-warning", "symptoms", "Warning signs. First Seizure, Prolonged Seizure, Repeated Seizures, Breathing Difficulty."],
        ["causes", "risk-factors", "Possible causes. Epilepsy, Stroke, Head Injury, Low Blood Sugar."],
        ["diagnostic-pathway", "diagnosis", "Diagnostic evaluation. Video EEG, Brain MRI, Electrolyte Tests, Glucose Test."],
      ]
    ),
  },
  diseases: {
    "coronary-artery-disease": imageSet("diseases", "coronary-artery-disease",
      "A coronary artery model shows plaque narrowing the lumen.",
      "A dietitian discusses heart-healthy meal portions with a couple.",
      [
        ["treatments", "treatment", "Care pathway. Assess: Review Symptoms, Image Coronaries. Treat: Review Options, Tailor Treatment. Rehab: Cardiac Rehab, Guided Activity."],
        ["overview", "anatomy", "Relevant anatomy. Aorta, Pulmonary trunk, Coronary artery, Apex."],
        ["symptoms", "symptoms", "Signs and symptoms. Chest Pressure, Breathlessness, Fatigue, Cold Sweats."],
        ["risk-factors", "risk-factors", "Causes and risk factors. High Blood Pressure, High LDL, Diabetes, Smoking."],
        ["diagnostics", "diagnosis", "Diagnostic tests. Coronary Angiogram, Cardiac CT, Stress Test, Echocardiogram."],
      ]
    ),
    "aortic-valve-stenosis": imageSet("diseases", "aortic-valve-stenosis",
      "A man rests on a park bench with one hand on his chest as his wife offers water.",
      "A sonographer places a Doppler probe on the upper chest to assess the aortic valve.",
      [
        ["treatments", "treatment", "Care pathway. Assess: Cardiac Ultrasound, Assess Severity. Plan: Review Anatomy, Choose Approach. Treat: Valve Intervention, Clinical Review."],
        ["overview", "anatomy", "Relevant anatomy. Aorta, Aortic valve, Left ventricle, Ventricular wall."],
        ["symptoms", "symptoms", "Signs and symptoms. Chest Tightness, Lightheadedness, Breathlessness, Heart Murmur."],
        ["risk-factors", "risk-factors", "Causes and risk factors. Ageing, Bicuspid Valve, Rheumatic Valve Disease, Kidney Failure."],
        ["diagnostics", "diagnosis", "Diagnostic tests. Echocardiogram, Cardiac Catheterisation, Cardiac MRI, Aortic CT."],
      ]
    ),
    "ischemic-stroke": imageSet("diseases", "ischemic-stroke",
      "A stroke team moves a patient from a trolley onto the CT table.",
      "A speech therapist asks a patient recovering from stroke to name a familiar object.",
      [
        ["treatments", "treatment", "Care pathway. Assess: Urgent Examination, Brain Imaging. Treat: Assess Eligibility, Restore Blood Flow. Rehab: Assess Function, Guided Rehabilitation."],
        ["overview", "anatomy", "Relevant anatomy. Cerebrum, Cerebellum, Brainstem, Middle cerebral artery."],
        ["symptoms", "symptoms", "Signs and symptoms. Facial Droop, Arm Weakness, Speech Difficulty, Loss of Balance."],
        ["risk-factors", "risk-factors", "Causes and risk factors. High Blood Pressure, Atrial Fibrillation, Carotid Plaque, Smoking."],
        ["diagnostics", "diagnosis", "Diagnostic tests. Brain CT, Brain MRI, Carotid Ultrasound, Cerebral Angiography."],
      ]
    ),
    "chronic-kidney-disease": imageSet("diseases", "chronic-kidney-disease",
      "A dietitian discusses salt and fluid portions with a patient.",
      "A nurse shows a patient the fluid bag and cycler used for peritoneal dialysis.",
      [
        ["treatments", "treatment", "Care pathway. Assess: Check Kidney Function, Review Urine Albumin. Protect: Review Medicines, Manage Risk Factors. Plan: Discuss Dialysis, Discuss Transplant."],
        ["overview", "anatomy", "Relevant anatomy. Renal cortex, Renal pyramid, Renal pelvis, Ureter."],
        ["symptoms", "symptoms", "Signs and symptoms. Ankle Swelling, Poor Appetite, Urine Changes, Fatigue."],
        ["risk-factors", "risk-factors", "Causes and risk factors. Diabetes, High Blood Pressure, Polycystic Kidneys, NSAID Overuse."],
        ["diagnostics", "diagnosis", "Diagnostic tests. Creatinine Test, Urine Albumin, Renal Ultrasound, Kidney Biopsy."],
      ]
    ),
    "liver-cirrhosis": imageSet("diseases", "liver-cirrhosis",
      "A clinician holds a liver stiffness probe against the patient's right side.",
      "A liver nurse measures the patient’s abdominal girth with a tape.",
      [
        ["treatments", "treatment", "Care pathway. Assess: Assess Scarring, Review Complications. Manage: Control Ascites, Treat Varices. Refer: Assess Suitability, Transplant Evaluation."],
        ["overview", "anatomy", "Relevant anatomy. Right lobe, Left lobe, Gallbladder, Portal vein."],
        ["symptoms", "symptoms", "Signs and symptoms. Abdominal Swelling, Jaundice, Vomiting Blood, Confusion."],
        ["risk-factors", "risk-factors", "Causes and risk factors. Viral Hepatitis, Fatty Liver Disease, Alcohol Exposure, Autoimmune Hepatitis."],
        ["diagnostics", "diagnosis", "Diagnostic tests. Liver Elastography, Liver CT, Upper Endoscopy, AFP Blood Test."],
      ]
    ),
    "copd-chronic-bronchitis": imageSet("diseases", "copd-chronic-bronchitis",
      "A pulmonologist helps a patient use an inhaler with a spacer.",
      "A therapist checks the tubing from a patient’s nasal cannula to his oxygen concentrator.",
      [
        ["treatments", "treatment", "Care pathway. Assess: Check Airflow, Review Symptoms. Treat: Review Inhalers, Practise Technique. Rehab: Breathing Exercises, Supervised Activity."],
        ["overview", "anatomy", "Relevant anatomy. Trachea, Right main bronchus, Right lung, Left lung."],
        ["symptoms", "symptoms", "Signs and symptoms. Breathlessness, Morning Cough, Chest Infections, Wheezing."],
        ["risk-factors", "risk-factors", "Causes and risk factors. Tobacco Smoke, Biomass Smoke, Workplace Dust, Inherited Deficiency."],
        ["diagnostics", "diagnosis", "Diagnostic tests. Spirometry, Chest CT, Arterial Blood Gas, Six-Minute Walk."],
      ]
    ),
  },
};

export function getMedhaImages(library: Library, slug: string) {
  const entries = images[library];
  return Object.hasOwn(entries, slug) ? entries[slug] : undefined;
}
