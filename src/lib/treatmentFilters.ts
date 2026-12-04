import type { TreatmentProcedureItem } from "@/data/treatmentsProceduresData";

const aliasMap: Record<string, RegExp> = {
  urinary: /kidney|renal|urinary|bladder|prostate|urolog|lithotripsy/,
  gynaecology: /gynaec|obg|uter|ovar|breast|maternity|pelvic|cancer/,
  endocrine: /thyroid|endocrin|diabet|bariatric|metabolic|adrenal|pancrea/,
  rheumatology: /joint|bone|arthro|rheuma|knee|hip|ortho|ligament/,
  surgery: /surg|laparoscop|robotic|hernia|gallbladder|append|gastro|bypass/,
};

// Helper to determine organ category from procedure metadata
function getProcedureOrgan(item: TreatmentProcedureItem): string {
  const text = `${item.title} ${item.shortTitle} ${item.speciality} ${item.summary} ${item.overview}`.toLowerCase();

  if (/heart|cardiac|coronary|valve|aortic|bypass|angioplasty|arrhythmia|pacemaker|ecmo|cabg|vascular/.test(text)) {
    return "heart";
  }
  if (/brain|neuro|spine|dbs|stroke|seizure|epilepsy|aneurysm|skull|craniotomy|parkinson/.test(text)) {
    return "brain";
  }
  if (/kidney|renal|dialysis|nephro|urinary|bladder|prostate|lithotripsy|kidney transplant/.test(text)) {
    return "kidney";
  }
  if (/liver|hepato|cirrhosis|biliary|gallbladder|cholecyst|liver transplant/.test(text)) {
    return "liver";
  }
  if (/lung|pulmonary|pulmon|respiratory|broncho|thoracic|pneumo/.test(text)) {
    return "lungs";
  }
  if (/bone|joint|knee|hip|ortho|arthro|fracture|ligament|tendon|spine|scoliosis/.test(text)) {
    return "bones";
  }
  if (/stomach|gastro|colon|bowel|endoscopy|intestine|hernia|bariatric|digestive|appendix/.test(text)) {
    return "stomach";
  }
  if (/cancer|onco|chemo|radiation|tumor|tumour|biopsy|lymphoma|leukemia|sarcoma/.test(text)) {
    return "cancer";
  }
  if (/eye|cornea|cataract|retina|glaucoma|lasik|ophthalm/.test(text)) {
    return "eyes";
  }
  if (/paediatric|pediatric|child|neonatal|infant|congenital/.test(text)) {
    return "paediatric";
  }
  return "other";
}

export function matchesTreatmentOrgan(item: TreatmentProcedureItem, organ: string) {
  if (getProcedureOrgan(item) === organ) return true;
  const text = [item.title, item.shortTitle, item.speciality, item.summary, item.overview].join(" ").toLowerCase();
  const alias = Object.hasOwn(aliasMap, organ) ? aliasMap[organ] : undefined;
  return Boolean(alias?.test(text)) || text.includes(organ);
}

export function matchesTreatmentQuery(item: TreatmentProcedureItem, query: string) {
  return [item.title, item.shortTitle, item.speciality, item.summary, item.overview]
    .some(field => field.toLowerCase().includes(query));
}
