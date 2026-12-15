/** Clinics are explicitly named in the existing location directory. */
export function isOneClinicLocation(location: string): boolean {
  return /\bclinics?\b/i.test(location);
}
