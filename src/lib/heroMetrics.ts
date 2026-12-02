/**
 * Normalizes hero parameter metric strings into concise, number-first values
 * so every Landing and Detail hero displays pure figures + short labels
 * without multi-word prose phrases.
 */

type HeroMetricKind =
  | "rate"
  | "duration"
  | "stay"
  | "recovery"
  | "time"
  | "count"
  | "year";

function normalizeUnit(unitRaw: string): string {
  const lower = unitRaw.toLowerCase();
  if (lower.startsWith("hour") || lower.startsWith("hr")) return "Hrs";
  if (lower.startsWith("min")) return "Min";
  if (lower.startsWith("day")) return "Days";
  if (lower.startsWith("week") || lower.startsWith("wk")) return "Wks";
  if (lower.startsWith("month") || lower.startsWith("mo")) return "Mos";
  return unitRaw;
}

export function normalizeHeroMetricValue(
  raw: string | undefined,
  kind: HeroMetricKind,
  fallback: string
): string {
  const text = (raw ?? "").trim();
  if (!text) return fallback;

  if (kind === "year") {
    const yearMatch = text.match(/20\d{2}/);
    return yearMatch ? yearMatch[0] : fallback;
  }

  if (kind === "rate") {
    if (/reduction|by\s*>|protocol/i.test(text)) return fallback;
    const rangeMatch = text.match(/(\d+(?:\.\d+)?)\s*%\s*[-–]\s*(\d+(?:\.\d+)?)\s*%/);
    if (rangeMatch) return `${rangeMatch[1]}–${rangeMatch[2]}%`;
    const pctMatch = text.match(/(\d+(?:\.\d+)?)\s*%(\s*\+)?/);
    if (pctMatch) return `${pctMatch[1]}%${pctMatch[2] ? "+" : ""}`;
    return fallback;
  }

  if (kind === "stay") {
    if (/outpatient|day care/i.test(text)) {
      if (/1\s*day/i.test(text)) return "0–1 Day";
      if (/0\s*days?/i.test(text)) return "0 Days";
      return "0–1 Day";
    }
    const stayMatch = text.match(/(\d+)\s*(?:[-–]\s*(\d+))?\s*(days?|day)/i);
    if (stayMatch) {
      const range = stayMatch[2] ? `${stayMatch[1]}–${stayMatch[2]}` : stayMatch[1];
      const singular = !stayMatch[2] && stayMatch[1] === "1";
      return `${range} ${singular ? "Day" : "Days"}`;
    }
    return fallback;
  }

  if (kind === "duration" || kind === "recovery" || kind === "time") {
    const unitMatch = text.match(
      /(\d+)\s*(?:[-–]\s*(\d+))?\s*(hours?|hrs?|mins?|minutes?|days?|weeks?|wks?|months?|mos?)/i
    );
    if (unitMatch) {
      const range = unitMatch[2] ? `${unitMatch[1]}–${unitMatch[2]}` : unitMatch[1];
      const unit = normalizeUnit(unitMatch[3]);
      if (!unitMatch[2] && unitMatch[1] === "1") {
        const singularMap: Record<string, string> = {
          Hrs: "Hr",
          Min: "Min",
          Days: "Day",
          Wks: "Wk",
          Mos: "Mo",
        };
        return `${range} ${singularMap[unit] ?? unit}`;
      }
      return `${range} ${unit}`;
    }
    if (/immediate/i.test(text)) return fallback;
    const sessionsMatch = text.match(/(\d+)\s*(?:[-–]\s*(\d+))?\s*sessions?/i);
    if (sessionsMatch) {
      return sessionsMatch[2] ? `${sessionsMatch[1]}–${sessionsMatch[2]}` : sessionsMatch[1];
    }
    return fallback;
  }

  if (kind === "count") {
    const countMatch = text.match(/[\d,]+(?:\.\d+)?[KMkm]?\+?/);
    if (countMatch) {
      if (/\bhrs?\b/i.test(text)) return `${countMatch[0]} Hrs`;
      return countMatch[0];
    }
    return fallback;
  }

  return fallback;
}
