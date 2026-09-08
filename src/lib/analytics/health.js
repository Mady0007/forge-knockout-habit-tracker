import { recentPlannedResults, MIN_SAMPLE } from "./stats.js";

// HEALTHY / NEEDS ATTENTION / AT RISK, grounded in the habit's own recent
// planned sessions — never a guess, and explicit about sample size.
export function habitHealth(habit) {
  const recent = recentPlannedResults(habit, 10);
  if (recent.length < MIN_SAMPLE.health) {
    return {
      status: "NEW",
      label: "Not enough data yet",
      detail: `${recent.length} planned session${recent.length === 1 ? "" : "s"} so far.`,
      rate: null,
      sample: recent.length,
    };
  }

  const doneCount = recent.filter((r) => r.done).length;
  const rate = doneCount / recent.length;
  const detail = `Completed ${doneCount} of your last ${recent.length} planned sessions.`;

  if (rate >= 0.7) return { status: "HEALTHY", label: "Healthy", detail, rate, sample: recent.length };
  if (rate >= 0.4) return { status: "NEEDS_ATTENTION", label: "Needs attention", detail, rate, sample: recent.length };
  return { status: "AT_RISK", label: "At risk", detail, rate, sample: recent.length };
}

// Adaptive suggestion — never applied automatically, always the user's call.
export function adaptiveSuggestion(habit) {
  const health = habitHealth(habit);
  if (health.status === "NEW") return null;

  if (health.rate >= 0.9) {
    return {
      kind: "increase",
      message: `You've completed this ${Math.round(health.rate * 100)}% of the time. Ready to increase the challenge?`,
    };
  }
  if (health.status === "AT_RISK") {
    return {
      kind: "shrink",
      message: "This may be too ambitious right now. Try the Atomic Minimum instead of the full version?",
    };
  }
  return null;
}
