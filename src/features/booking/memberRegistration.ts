import { normalizeAuthIdentity } from "./design15/auth";

export function localDateValue(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** Calendar-date comparison avoids shifting birthdays across time zones. */
export function ageFromDateOfBirth(value: string, now = new Date()): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day || value > localDateValue(now)) return null;
  const age = now.getFullYear() - year - (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day) ? 1 : 0);
  return age >= 0 && age <= 120 ? String(age) : null;
}

export function memberRegistrationErrors(patient: { dateOfBirth?: string; pincode?: string; phone: string; email: string }): Record<string, string> {
  const errors: Record<string, string> = {};
  if (ageFromDateOfBirth(patient.dateOfBirth ?? "") === null) errors.dateOfBirth = "Enter a valid date of birth, up to 120 years ago.";
  if (!normalizeAuthIdentity("mobile", patient.phone)) errors.phone = "Enter a valid 10-digit mobile number.";
  if (patient.email.trim() && !normalizeAuthIdentity("email", patient.email)) errors.email = "Enter a valid email address.";
  if (!/^[1-9]\d{5}$/.test(patient.pincode ?? "")) errors.pincode = "Enter a valid 6-digit pincode.";
  return errors;
}
