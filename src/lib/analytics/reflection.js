import { addDays, todayISO } from "../dates.js";
import { completionRateInRange, bestAndWorstDay, overallCompletionRate } from "./stats.js";
import { getAllCorrelations } from "./correlation.js";

const MIN_PLANNED_FOR_REFLECTION = 5;

// A weekly reflection built entirely from stored data — no invented numbers.
// Returns { sufficient: false } when there simply isn't a week of history yet.
export function weeklyReflection(habits, lifestyle) {
  const today = todayISO();
  const thisWeekStart = addDays(today, -6);
  const lastWeekEnd = addDays(thisWeekStart, -1);
  const lastWeekStart = addDays(lastWeekEnd, -6);

  const active = habits.filter((h) => !h.archived);
  const thisWeekRate = overallCompletionRate(active, 7);
  const plannedThisWeek = active.reduce((sum, h) => {
    const r = completionRateInRange(h, thisWeekStart, today);
    return sum + (r?.planned || 0);
  }, 0);

  if (plannedThisWeek < MIN_PLANNED_FOR_REFLECTION) {
    return { sufficient: false };
  }

  // per-habit week-over-week deltas
  const habitDeltas = active
    .map((h) => {
      const thisWeek = completionRateInRange(h, thisWeekStart, today);
      const lastWeek = completionRateInRange(h, lastWeekStart, lastWeekEnd);
      if (thisWeek?.rate == null || lastWeek?.rate == null) return null;
      return { habit: h, delta: thisWeek.rate - lastWeek.rate, thisWeek: thisWeek.rate, lastWeek: lastWeek.rate };
    })
    .filter(Boolean)
    .sort((a, b) => b.delta - a.delta);

  const improving = habitDeltas.filter((d) => d.delta > 0.05);
  const declining = habitDeltas.filter((d) => d.delta < -0.05);
  const biggestImprovement = habitDeltas[0]?.delta > 0.05 ? habitDeltas[0] : null;

  const { best, worst } = bestAndWorstDay(active, 14);

  const correlations = getAllCorrelations(habits, lifestyle).filter((c) => c.sufficient);
  const topCorrelation = correlations[0] || null;

  // one recommendation, deterministic and grounded
  let recommendation = null;
  if (declining.length > 0) {
    recommendation = `"${declining[0].habit.name}" has slipped this week — consider trying its Atomic Minimum for a few days.`;
  } else if (topCorrelation) {
    recommendation = topCorrelation.buildText(topCorrelation);
  } else if (worst) {
    recommendation = `${worst.weekday} is your toughest day — consider moving one habit earlier or shrinking it on that day.`;
  }

  return {
    sufficient: true,
    completionRate: thisWeekRate,
    lastWeekStart,
    thisWeekStart,
    strongestDay: best,
    weakestDay: worst,
    improving,
    declining,
    biggestImprovement,
    topCorrelation,
    recommendation,
  };
}
