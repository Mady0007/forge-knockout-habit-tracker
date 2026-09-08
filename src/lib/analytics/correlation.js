import { addDays, lastNDays, todayISO } from "../dates.js";
import { MIN_SAMPLE } from "./stats.js";

// Generic paired-days correlation: splits days into a "lower" and "higher"
// half by the median of X, then compares the mean of Y between halves. This
// is deliberately simple (no Pearson r, no p-values) so it's easy to explain
// on stage and impossible to overstate — we show the underlying observations
// alongside every claim, and never say "causes".
export function correlate(dates, getX, getY) {
  const pairs = dates
    .map((d) => ({ date: d, x: getX(d), y: getY(d) }))
    .filter((p) => p.x != null && p.y != null && !Number.isNaN(p.x) && !Number.isNaN(p.y));

  if (pairs.length < MIN_SAMPLE.correlation) {
    return { sufficient: false, n: pairs.length };
  }

  const sortedByX = [...pairs].sort((a, b) => a.x - b.x);
  const mid = Math.floor(sortedByX.length / 2);
  const lower = sortedByX.slice(0, mid || 1);
  const upper = sortedByX.slice(sortedByX.length - (mid || 1));

  const mean = (arr, key) => arr.reduce((s, p) => s + p[key], 0) / arr.length;
  const lowerY = mean(lower, "y");
  const upperY = mean(upper, "y");
  const lowerX = mean(lower, "x");
  const upperX = mean(upper, "x");

  const diff = upperY - lowerY;
  const percent = lowerY !== 0 ? (diff / Math.abs(lowerY)) * 100 : null;

  return {
    sufficient: true,
    n: pairs.length,
    lowerX,
    upperX,
    lowerY,
    upperY,
    diff,
    percent,
    direction: diff > 0 ? "higher" : diff < 0 ? "lower" : "flat",
    observations: pairs,
  };
}

function lifestyleWindow(lifestyle, days = 30) {
  return lastNDays(days).filter((d) => lifestyle[d]);
}

function sleepHours(entry) {
  if (!entry?.sleep) return null;
  if (typeof entry.sleep.durationMin === "number") return entry.sleep.durationMin / 60;
  return null;
}

function caffeineAfternoonCount(entry) {
  if (!entry?.caffeine) return null;
  return entry.caffeine.filter((c) => c.time && Number(c.time.split(":")[0]) >= 14).length;
}

function screenLateMinutes(entry) {
  if (!entry?.screen) return null;
  return entry.screen.lateNightMin ?? null;
}

function exerciseMinutes(entry) {
  if (!entry?.exercise) return null;
  return entry.exercise.durationMin ?? null;
}

// Completion rate of habits *due the next day* — a simple stand-in for
// "next day performance" without needing a separate concept.
function nextDayCompletionRate(habits, date) {
  const nextDay = addDays(date, 1);
  const due = habits.filter((h) => !h.archived && h.logs?.[nextDay] !== undefined);
  if (due.length === 0) return null;
  const done = due.filter((h) => h.logs[nextDay]?.status === "done").length;
  return done / due.length;
}

function sameDayCompletionRate(habits, date) {
  const due = habits.filter((h) => !h.archived && h.logs?.[date] !== undefined);
  if (due.length === 0) return null;
  const done = due.filter((h) => h.logs[date]?.status === "done").length;
  return done / due.length;
}

export function getAllCorrelations(habits, lifestyle) {
  const dates = lifestyleWindow(lifestyle, 45);
  const results = [];

  // Sleep → next-day habit completion
  {
    const r = correlate(
      dates,
      (d) => sleepHours(lifestyle[d]),
      (d) => nextDayCompletionRate(habits, d),
    );
    results.push({
      id: "sleep-completion",
      title: "Sleep and next-day habit completion",
      metricLabel: "sleep",
      outcomeLabel: "completion the next day",
      buildText: (r) =>
        `Your habit completion is ${Math.abs(Math.round(r.percent || 0))}% ${r.direction} on days after ${r.lowerX < r.upperX ? "you slept more" : "less sleep"} (${r.upperX.toFixed(1)}h vs ${r.lowerX.toFixed(1)}h average).`,
      ...r,
    });
  }

  // Caffeine timing → sleep duration that night
  {
    const r = correlate(
      dates,
      (d) => caffeineAfternoonCount(lifestyle[d]),
      (d) => sleepHours(lifestyle[d]),
    );
    results.push({
      id: "caffeine-sleep",
      title: "Afternoon caffeine and sleep that night",
      metricLabel: "afternoon caffeine",
      outcomeLabel: "sleep duration",
      buildText: (r) =>
        `Your sleep is ${Math.abs(r.diff).toFixed(1)}h ${r.direction} on days with more afternoon caffeine (${r.upperX.toFixed(1)} vs ${r.lowerX.toFixed(1)} drinks).`,
      ...r,
    });
  }

  // Screen time (late night) → sleep duration
  {
    const r = correlate(
      dates,
      (d) => screenLateMinutes(lifestyle[d]),
      (d) => sleepHours(lifestyle[d]),
    );
    results.push({
      id: "screen-sleep",
      title: "Late-night screen time and sleep",
      metricLabel: "late-night screen time",
      outcomeLabel: "sleep duration",
      buildText: (r) =>
        `Your sleep tends to be ${Math.abs(r.diff).toFixed(1)}h ${r.direction} on days with more late-night screen use.`,
      ...r,
    });
  }

  // Exercise → mood
  {
    const r = correlate(
      dates,
      (d) => exerciseMinutes(lifestyle[d]),
      (d) => lifestyle[d]?.mood ?? null,
    );
    results.push({
      id: "exercise-mood",
      title: "Exercise and mood",
      metricLabel: "exercise",
      outcomeLabel: "mood",
      buildText: (r) => `Your mood appears ${r.direction} on days with more exercise (${r.upperX.toFixed(0)} vs ${r.lowerX.toFixed(0)} minutes).`,
      ...r,
    });
  }

  // Mood → same-day habit completion
  {
    const r = correlate(
      dates,
      (d) => lifestyle[d]?.mood ?? null,
      (d) => sameDayCompletionRate(habits, d),
    );
    results.push({
      id: "mood-completion",
      title: "Mood and habit completion",
      metricLabel: "mood",
      outcomeLabel: "same-day completion",
      buildText: (r) => `Your habit completion is ${Math.abs(Math.round(r.percent || 0))}% ${r.direction} on better-mood days.`,
      ...r,
    });
  }

  // Stress → same-day habit completion
  {
    const r = correlate(
      dates,
      (d) => lifestyle[d]?.stress ?? null,
      (d) => sameDayCompletionRate(habits, d),
    );
    results.push({
      id: "stress-completion",
      title: "Stress and habit completion",
      metricLabel: "stress",
      outcomeLabel: "same-day completion",
      buildText: (r) => `Your habit completion appears ${r.direction} on higher-stress days.`,
      ...r,
    });
  }

  // Nap → evening habit completion
  {
    const eveningRate = (d) => {
      const due = habits.filter((h) => !h.archived && h.preferredTime === "evening" && h.logs?.[d] !== undefined);
      if (due.length === 0) return null;
      return due.filter((h) => h.logs[d]?.status === "done").length / due.length;
    };
    const r = correlate(
      dates,
      (d) => lifestyle[d]?.nap?.durationMin ?? (lifestyle[d]?.nap ? 0 : null),
      eveningRate,
    );
    results.push({
      id: "nap-evening",
      title: "Napping and evening habit completion",
      metricLabel: "nap duration",
      outcomeLabel: "evening completion",
      buildText: (r) => `Your evening habits are completed ${Math.abs(Math.round(r.percent || 0))}% ${r.direction} on days you napped more.`,
      ...r,
    });
  }

  return results;
}
