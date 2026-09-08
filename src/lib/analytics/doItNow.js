import { todayISO, timeBucket, nowHHMM } from "../dates.js";
import { isPlannedOn, isScheduledByDay } from "./schedule.js";
import { habitHealth } from "./health.js";
import { recoveryStatus } from "./recovery.js";

const ENERGY_SIZE = { low: "low", normal: "full", high: "full" };

// Picks exactly one action — the whole point of "Do It Now" is avoiding
// choice paralysis, so this never returns a list.
export function pickNextAction(habits, { energyMode = "normal" } = {}) {
  const today = todayISO();
  const currentBucket = timeBucket(nowHHMM());
  const recovery = recoveryStatus(habits);

  const due = habits.filter(
    (h) => !h.archived && isScheduledByDay(h) && isPlannedOn(h, today) && h.logs?.[today]?.status !== "done",
  );

  if (due.length === 0) {
    return { habit: null, message: "Nothing due right now — you're clear." };
  }

  const scored = due.map((h) => {
    let score = 0;
    if (h.preferredTime === currentBucket) score += 3;
    else if (h.preferredTime === "anytime") score += 1;

    const health = habitHealth(h);
    if (health.status === "AT_RISK") score += 2; // needs rebuilding most
    if (health.status === "NEEDS_ATTENTION") score += 1;

    score += (10 - (h.difficulty || 5)) * 0.2; // slight bias toward easier wins first
    return { habit: h, score, health };
  });

  scored.sort((a, b) => b.score - a.score);
  const chosen = scored[0];

  let size = ENERGY_SIZE[energyMode] || "full";
  if (recovery.inRecovery || chosen.health.status === "AT_RISK") size = "emergency";
  else if (energyMode === "low") size = "low";

  const sizeInfo = chosen.habit.minimums?.[size] || chosen.habit.minimums?.full;

  let reason;
  if (recovery.inRecovery) reason = "Your routine slipped recently — starting small rebuilds momentum.";
  else if (chosen.health.status === "AT_RISK") reason = "This habit needs attention, so we're keeping it easy.";
  else if (chosen.habit.preferredTime === currentBucket) reason = `This is usually your ${currentBucket} habit.`;
  else reason = "This is the most useful thing to do right now.";

  return {
    habit: chosen.habit,
    size,
    sizeLabel: sizeInfo?.label,
    reason,
    inRecovery: recovery.inRecovery,
  };
}
