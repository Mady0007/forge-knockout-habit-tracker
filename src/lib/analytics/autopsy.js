import { timeBucket } from "../dates.js";
import { MIN_SAMPLE } from "./stats.js";

export const MISS_REASONS = [
  { key: "forgot", label: "Forgot" },
  { key: "too_tired", label: "Too tired" },
  { key: "too_busy", label: "Too busy" },
  { key: "too_difficult", label: "Too difficult" },
  { key: "bad_timing", label: "Bad timing" },
  { key: "low_motivation", label: "Low motivation" },
  { key: "unexpected_event", label: "Unexpected event" },
  { key: "other", label: "Other" },
];

function reasonLabel(key) {
  return MISS_REASONS.find((r) => r.key === key)?.label || "Other";
}

function allLogEntries(habit) {
  return Object.entries(habit.logs || {}).map(([date, entry]) => ({ date, ...entry }));
}

// Distribution of recorded reasons behind this habit's misses.
export function reasonBreakdown(habit) {
  const misses = allLogEntries(habit).filter((e) => e.status === "missed" && e.reason);
  const counts = {};
  for (const m of misses) counts[m.reason] = (counts[m.reason] || 0) + 1;
  const total = misses.length;
  return Object.entries(counts)
    .map(([reason, count]) => ({ reason, label: reasonLabel(reason), count, share: count / total }))
    .sort((a, b) => b.count - a.count);
}

export function topReason(habit) {
  const breakdown = reasonBreakdown(habit);
  const total = breakdown.reduce((sum, b) => sum + b.count, 0);
  if (total < MIN_SAMPLE.correlation) return null;
  return breakdown[0] || null;
}

// Does this habit tend to fail at a particular time of day? Only counts
// entries where a time was actually recorded (done or missed).
export function missRateByTimeBucket(habit) {
  const entries = allLogEntries(habit).filter((e) => e.time);
  const buckets = {};
  for (const e of entries) {
    const bucket = timeBucket(e.time);
    buckets[bucket] = buckets[bucket] || { total: 0, missed: 0 };
    buckets[bucket].total++;
    if (e.status === "missed") buckets[bucket].missed++;
  }
  return Object.entries(buckets)
    .map(([bucket, v]) => ({ bucket, ...v, missRate: v.missed / v.total }))
    .filter((b) => b.total >= 3)
    .sort((a, b) => b.missRate - a.missRate);
}

// Weekday the habit is missed most often, requiring a minimum sample.
export function missRateByWeekday(habit) {
  const entries = allLogEntries(habit);
  const buckets = Array.from({ length: 7 }, () => ({ total: 0, missed: 0 }));
  for (const e of entries) {
    const dow = new Date(e.date).getDay();
    buckets[dow].total++;
    if (e.status === "missed") buckets[dow].missed++;
  }
  return buckets.map((b, i) => ({
    weekday: i,
    ...b,
    missRate: b.total ? b.missed / b.total : null,
  }));
}

// Human-readable autopsy summary for one habit — always grounded, always
// explicit about "not enough data yet" when the sample is too small.
export function autopsyInsights(habit) {
  const insights = [];
  const reason = topReason(habit);
  if (reason) {
    insights.push({
      text: `Your most common reason for missing "${habit.name}" is "${reason.label}" (${reason.count} of your recorded misses).`,
      evidence: `${reason.count} of ${reasonBreakdown(habit).reduce((s, b) => s + b.count, 0)} logged misses`,
    });
  }

  const timeBuckets = missRateByTimeBucket(habit);
  if (timeBuckets.length > 0 && timeBuckets[0].missRate > 0.5) {
    const bucketLabel = { morning: "in the morning", afternoon: "in the afternoon", evening: "in the evening", night: "late at night" };
    insights.push({
      text: `You tend to miss this habit most often ${bucketLabel[timeBuckets[0].bucket] || timeBuckets[0].bucket} (${Math.round(timeBuckets[0].missRate * 100)}% of attempts in that window).`,
      evidence: `${timeBuckets[0].missed} of ${timeBuckets[0].total} attempts in that time window`,
    });
  }

  const weekdayBuckets = missRateByWeekday(habit).filter((b) => b.total >= 3);
  if (weekdayBuckets.length > 0) {
    const worst = [...weekdayBuckets].sort((a, b) => b.missRate - a.missRate)[0];
    const labels = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    if (worst.missRate > 0.5) {
      insights.push({
        text: `${labels[worst.weekday]} is this habit's toughest day — missed ${worst.missed} of ${worst.total} times.`,
        evidence: `${worst.missed} of ${worst.total} ${labels[worst.weekday]}s`,
      });
    }
  }

  if (insights.length === 0) {
    return [{ text: "Not enough data yet — log a few more misses with a reason to unlock patterns here.", evidence: null }];
  }
  return insights;
}
