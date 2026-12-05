const SOURCE_PLACEHOLDER = "/health-checkups/source/244d0a7c43bfee93d416c289.webp";

/**
 * Resolves a real photograph for a health package or lab test, replacing the
 * live catalogue's watermarked 25-year logo placeholder with demographic or
 * diagnostic imagery present under `public/`.
 */
export function resolveHealthPackageImage(
  name: string,
  image?: string | null,
  kind: "package" | "test" = "package"
): string {
  if (image && image !== SOURCE_PLACEHOLDER) return image;
  if (kind === "test") return "/health-checkups/lab-tests-v1.webp";
  if (/senior|elder/i.test(name)) return "/Health Checkup/Senior Citizen.png";
  if (/female|women/i.test(name)) return "/Health Checkup/Master health.png";
  if (/\bmale\b|\bmen\b/i.test(name)) return "/Health Checkup/Men's health.png";
  return "/health-checkups/source/645dcfb312b746759d699e1a.webp";
}
