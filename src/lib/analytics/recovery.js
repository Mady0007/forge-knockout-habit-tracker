import { lastNDays, todayISO } from "../dates.js";
import { isPlannedOn, isScheduledByDay } from "./schedule.js";

// Detects a "slipped routine" rather than punishing a broken streak. Looks
// for a recent stretch where almost nothing got done, across all habits.
export function recoveryStatus(habits) {
  const active = habits.filter((h) => !h.archived && isScheduledByDay(h));
  if (active.length === 0) return { inRecovery: false };

  const window = lastNDays(5, todayISO()).filter((d) => d < todayISO());
  let planned = 0;
  let done = 0;
  for (const habit of active) {
    for (const d of window) {
      if (isPlannedOn(habit, d)) {
        planned++;
        if (habit.logs?.[d]?.status === "done") done++;
      }
    }
  }
  if (planned < 3) return { inRecovery: false };

  const rate = done / planned;
  if (rate <= 0.3) {
    return { inRecovery: true, rate, plannedCount: planned, doneCount: done, windowDays: 5 };
  }
  return { inRecovery: false, rate };
}

// A short, achievable comeback list — always the smallest version of a few
// due habits, never the full routine all at once.
export function comebackPlan(habits, maxItems = 3) {
  const today = todayISO();
  const due = habits.filter(
    (h) => !h.archived && isScheduledByDay(h) && isPlannedOn(h, today) && h.logs?.[today]?.status !== "done",
  );
  return due.slice(0, maxItems).map((h) => ({
    habit: h,
    size: "emergency",
    label: h.minimums?.emergency?.label || "One small step",
  }));
}
