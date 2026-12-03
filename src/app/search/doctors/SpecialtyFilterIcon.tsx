import Image from "next/image";
import { Stethoscope } from "lucide-react";

// Use the existing specialty artwork; unmatched specialties retain a neutral medical icon.
const specialtyArtwork: readonly [RegExp, string][] = [
  [/oncolog|cancer/i, "Cancercare"],
  [/cardiac|cardiolog/i, "Cardiology"],
  [/nephrolog|renal/i, "Nephrology"],
  [/ortho/i, "Orthopaedics"],
  [/gastro|hepat/i, "Gastro"],
  [/obstet|gynaec|gynec/i, "Gynaecology"],
  [/neuro/i, "Neurology"],
  [/pulmon|chest/i, "Pulmonology"],
  [/urolog/i, "Urology"],
  [/paediatr|pediatr/i, "Paedratic"],
  [/general medicine|internal medicine/i, "General Medicine"],
  [/general surgery/i, "General Surgery"],
  [/diabet/i, "Diabetology"],
  [/vascular/i, "Vascular"],
  [/dental/i, "Dental"],
];

export default function SpecialtyFilterIcon({ specialty, className }: { specialty: string; className?: string }) {
  const artwork = specialtyArtwork.find(([pattern]) => pattern.test(specialty))?.[1];
  return artwork
    ? <Image src={`/Specialities icons/${artwork}.svg`} width={24} height={24} alt="" aria-hidden="true" className={className} />
    : <Stethoscope size={24} aria-hidden="true" className={className} />;
}
