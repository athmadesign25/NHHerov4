import { normalizeAuthIdentity, type AuthIdentity } from "./design15/auth";
import type { PatientDraft } from "./design7/model";
import { ageFromDateOfBirth } from "./memberRegistration";

// Presentation-only fixture. This is not an MRN lookup or authorization service.
// Replace the entire adapter with server-side lookup and verification before live use.
export const DEMO_MEMBER_MRN = "10000001";
export const DEMO_LINKED_PATIENT_ID = "demo-linked-patient";
const registeredContact = { phone: "9000000000", email: "meera.rao@example.com" };
export const isDemoMemberMrn = (mrn: string) => /^\d+$/.test(mrn);

export function demoMrnCodeDestinations(mrn: string) {
  if (!isDemoMemberMrn(mrn)) return null;
  return {
    mobileEnding: registeredContact.phone.slice(-2),
    email: registeredContact.email.replace(/^(.).*@/, "$1•••@"),
  };
}

export function verifiedDemoMrnMember(mrn: string, code: string, identity: AuthIdentity): PatientDraft | null {
  const account = normalizeAuthIdentity(identity.method, identity.value);
  if (!isDemoMemberMrn(mrn) || !/^\d+$/.test(code) || !account) return null;
  return {
    name: "Meera Rao", dateOfBirth: "1994-08-16", age: ageFromDateOfBirth("1994-08-16") ?? "32",
    gender: "female", relation: "other", pincode: "560102",
    phone: account.method === "mobile" ? account.value : registeredContact.phone,
    email: account.method === "email" && !account.value.endsWith("@nh.example") ? account.value : registeredContact.email,
  };
}
