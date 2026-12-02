export const organs: Record<string, RegExp> = {
  heart: /cardiac|cardiology|heart|CABG/i, brain: /neuro|brain/i, lungs: /pulmon|respiratory|lung/i,
  liver: /liver|hepat/i, kidney: /renal|nephro|kidney/i, stomach: /gastro/i, bones: /orthop|rheumat/i, spine: /spine/i,
  urinary: /urology/i, gynaecology: /gynae|obstetric/i, endocrine: /endocrin|diabet/i,
  vascular: /vascular|aort/i, dental: /dental|dentist|oral.{0,6}maxillo/i,
};
