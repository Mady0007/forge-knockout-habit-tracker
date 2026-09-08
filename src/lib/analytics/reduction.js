import { lastNDays, addDays, todayISO, daysBetween } from "../dates.js";

// Reduction tracking is deliberately framed as progress toward a
// self-chosen target, never as a moral judgment. Language stays neutral:
// "X% below your starting level", never "you failed" or a health claim.

function sumInWindow(reduction, days) {
  const dates = new Set(lastNDays(days));
  return reduction.entries.filter((e) => dates.has(e.date)).reduce((s, e) => s + e.quantity, 0);
}

export function reductionProgress(reduction) {
  const daysSinceStart = daysBetween(reduction.createdAt, todayISO());
  if (daysSinceStart < 3) {
    return { sufficient: false, reason: "Just getting started — check back after a few days of logging." };
  }

  const current = sumInWindow(reduction, 7);
  const previous = sumInWindow(reduction, 14) - current;
  const baseline = reduction.baseline;

  const percent = baseline > 0 ? ((baseline - current) / baseline) * 100 : null;
  const weekOverWeek = previous > 0 ? ((previous - current) / previous) * 100 : null;

  return {
    sufficient: true,
    current,
    baseline,
    target: reduction.target,
    percent, // positive = below baseline (good), negative = above
    weekOverWeek,
    trend: weekOverWeek == null ? "flat" : weekOverWeek > 5 ? "improving" : weekOverWeek < -5 ? "rising" : "flat",
    onTarget: reduction.target != null ? current <= reduction.target : null,
  };
}

export function reductionSummaryText(reduction) {
  const p = reductionProgress(reduction);
  if (!p.sufficient) return p.reason;
  if (p.percent == null) return `Currently at ${p.current} ${reduction.unit}.`;
  if (p.percent > 0) {
    return `${Math.round(p.percent)}% below your starting level (${p.current} vs ${p.baseline} ${reduction.unit}).`;
  }
  if (p.percent < 0) {
    return `${Math.round(Math.abs(p.percent))}% above your starting level (${p.current} vs ${p.baseline} ${reduction.unit}) — no pressure, just data.`;
  }
  return `Holding steady at your starting level (${p.current} ${reduction.unit}).`;
}
