import { normalizeAuthIdentity, type AuthIdentity } from "./design15/auth";
import type { PatientDraft } from "./design7/model";
import { ageFromDateOfBirth } from "./memberRegistration";

// Presentation-only fixture. This is not an MRN lookup or authorization service.
// Replace the entire adapter with server-side lookup and verification before live use.
export const DEMO_MEMBER_MRN = "10000001";
export const isDemoMemberMrn = (mrn: string) => /^\d{1,2}$/.test(mrn) || mrn === DEMO_MEMBER_MRN;
export function verifiedDemoMrnMember(mrn: string, code: string, identity: AuthIdentity): PatientDraft | null {
  if (!isDemoMemberMrn(mrn) || !/^\d{6}$/.test(code) || !normalizeAuthIdentity(identity.method, identity.value)) return null;
  return {
    name: "Demo MRN Member", dateOfBirth: "1994-08-16", age: ageFromDateOfBirth("1994-08-16") ?? "32",
    gender: "female", relation: "other", pincode: "560102",
    phone: identity.method === "mobile" ? identity.value : "9000000000", email: "demo.mrn@example.test",
  };
}
