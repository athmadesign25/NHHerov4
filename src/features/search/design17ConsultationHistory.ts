interface HistoryContext {
  variant: string;
  live: boolean;
  authenticated: boolean;
  memberId?: string | null;
  firstMemberDemo?: boolean;
}

const EMPTY_MEMBER_HISTORY: ReadonlySet<string> = new Set();
export const ADITYA_BOOKED_DOCTOR_IDS = ["d20-dr-aditi-rao", "d20-dr-abhishek-s"] as const;

/** Sample directory IDs for the signed-in Design 17 stakeholder walkthrough.
 * No patient data or appointment records are created or persisted.
 * API search results and other designs keep their existing session history.
 */
export function design17ConsultationHistory(sessionHistory: ReadonlySet<string>, context: HistoryContext): ReadonlySet<string> {
  if (context.variant === "d21") {
    // Session-storage bookings predate member ownership. Never show another
    // member's history when switching away from the Aditya walkthrough.
    const aditya = context.authenticated && !context.firstMemberDemo
      && (!context.memberId || context.memberId === "existing-self");
    if (!aditya) return EMPTY_MEMBER_HISTORY;
    return context.live ? sessionHistory : new Set([...sessionHistory, ...ADITYA_BOOKED_DOCTOR_IDS]);
  }
  if (!["d17", "d17-lite", "d18", "d19", "d20"].includes(context.variant) || context.live || !context.authenticated) return sessionHistory;
  if (context.variant === "d20") return new Set([...sessionHistory, "d20-dr-abhinandan-s-punit", "d20-dr-akhila-vasanth-hassan"]);
  return new Set([...sessionHistory, "dr-1", "dr-3"]);
}
