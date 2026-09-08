import { lastNDays } from "../dates.js";
import { overallCompletionRate } from "./stats.js";
import { reductionProgress } from "./reduction.js";

// The Atomic Score is a personal consistency indicator, not a medical or
// clinical measure. Every dimension is skipped entirely when there isn't
// enough underlying data — we never guess a number to fill a gap.

const WINDOW_DAYS = 14;
const BASELINE = 50;

function avg(values) {
  const present = values.filter((v) => v != null && !Number.isNaN(v));
  if (present.length === 0) return null;
  return present.reduce((s, v) => s + v, 0) / present.length;
}

function clamp(n, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, n));
}

function dimensions(habits, lifestyle, reductions) {
  const dates = lastNDays(WINDOW_DAYS).filter((d) => lifestyle[d]);
  const dims = [];

  // Habits — the core signal
  const completionRate = overallCompletionRate(habits, WINDOW_DAYS);
  if (completionRate != null) {
    dims.push({ key: "habits", label: "habit completion", weight: 30, subscore: clamp(completionRate * 100) });
  }

  // Sleep — 7.5h treated as the comfortable center, no diagnosis implied
  const sleepHours = dates.map((d) => (lifestyle[d].sleep?.durationMin != null ? lifestyle[d].sleep.durationMin / 60 : null));
  const avgSleep = avg(sleepHours);
  if (avgSleep != null && sleepHours.filter((v) => v != null).length >= 3) {
    dims.push({ key: "sleep", label: "sleep", weight: 20, subscore: clamp(100 - Math.abs(avgSleep - 7.5) * 20) });
  }

  // Movement
  const exerciseMin = dates.map((d) => lifestyle[d].exercise?.durationMin ?? null);
  const avgExercise = avg(exerciseMin);
  if (avgExercise != null && exerciseMin.filter((v) => v != null).length >= 3) {
    dims.push({ key: "movement", label: "exercise", weight: 15, subscore: clamp((avgExercise / 30) * 100) });
  }

  // Focus / deep work
  const focusMin = dates.map((d) => lifestyle[d].focus?.durationMin ?? null);
  const avgFocus = avg(focusMin);
  if (avgFocus != null && focusMin.filter((v) => v != null).length >= 3) {
    dims.push({ key: "focus", label: "focus time", weight: 10, subscore: clamp((avgFocus / 60) * 100) });
  }

  // Hydration
  const hydration = dates.map((d) => lifestyle[d].hydration ?? null);
  const avgHydration = avg(hydration);
  if (avgHydration != null && hydration.filter((v) => v != null).length >= 3) {
    dims.push({ key: "hydration", label: "hydration", weight: 5, subscore: clamp((avgHydration / 8) * 100) });
  }

  // Late-night screen use — inverted, less is better
  const lateScreen = dates.map((d) => lifestyle[d].screen?.lateNightMin ?? null);
  const avgLateScreen = avg(lateScreen);
  if (avgLateScreen != null && lateScreen.filter((v) => v != null).length >= 3) {
    dims.push({ key: "screen", label: "late-night screen time", weight: 10, subscore: clamp(100 - (avgLateScreen / 60) * 100) });
  }

  // Reduction goals
  if (reductions.length > 0) {
    const progresses = reductions.map((r) => reductionProgress(r)).filter((p) => p.sufficient);
    if (progresses.length > 0) {
      const avgProgress = avg(progresses.map((p) => p.percent));
      dims.push({ key: "reduction", label: "reduction goals", weight: 10, subscore: clamp(50 + avgProgress) });
    }
  }

  return dims;
}

export function atomicScore(habits, lifestyle, reductions) {
  const dims = dimensions(habits, lifestyle, reductions);
  if (dims.length === 0) {
    return { sufficient: false, score: null, breakdown: [] };
  }

  const totalWeight = dims.reduce((s, d) => s + d.weight, 0);
  const breakdown = dims.map((d) => {
    const normalizedWeight = (d.weight / totalWeight) * 100;
    const contribution = Math.round((normalizedWeight * (d.subscore - BASELINE)) / 50);
    return { ...d, contribution };
  });

  const score = clamp(Math.round(BASELINE + breakdown.reduce((s, d) => s + d.contribution, 0)));
  return { sufficient: true, score, breakdown: breakdown.sort((a, b) => b.contribution - a.contribution) };
}
