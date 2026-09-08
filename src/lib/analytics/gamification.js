import { overallCompletionRate, streaks } from "./stats.js";
import { getAllCorrelations } from "./correlation.js";
import { weeklyReflection } from "./reflection.js";

// Atomic Points reward every logged size, not just the full version — this is
// the one place gamification has to agree with the rest of the product: a
// smaller win is still a real win, just worth fewer points. Points come only
// from things actually stored, never invented.
const SIZE_POINTS = { full: 10, busy: 6, low: 3, emergency: 1 };
const LIFESTYLE_DAY_POINTS = 2;
const REDUCTION_ENTRY_POINTS = 1;
const CHALLENGE_DAY_POINTS = 5;

export function computeAtomicPoints({ habits, lifestyle, reductions, challenges }) {
  let points = 0;

  for (const habit of habits) {
    for (const entry of Object.values(habit.logs || {})) {
      if (entry?.status === "done") {
        points += SIZE_POINTS[entry.size] ?? SIZE_POINTS.full;
      }
    }
  }

  points += Object.keys(lifestyle || {}).length * LIFESTYLE_DAY_POINTS;

  for (const r of reductions || []) {
    points += (r.entries?.length || 0) * REDUCTION_ENTRY_POINTS;
  }

  for (const c of challenges || []) {
    const you = c.participants?.find((p) => p.name === "You");
    points += (you?.entries?.length || 0) * CHALLENGE_DAY_POINTS;
  }

  return points;
}

// Atomic-themed stages instead of generic "Level N" — small things combining
// into bigger systems, same metaphor as the rest of the product.
export const LEVELS = [
  { name: "Atom", threshold: 0 },
  { name: "Molecule", threshold: 50 },
  { name: "Compound", threshold: 150 },
  { name: "Reaction", threshold: 350 },
  { name: "Catalyst", threshold: 700 },
  { name: "System", threshold: 1300 },
  { name: "Network", threshold: 2200 },
  { name: "Ecosystem", threshold: 3500 },
];

export function getLevelInfo(points) {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (points >= LEVELS[i].threshold) index = i;
  }
  const current = LEVELS[index];
  const next = LEVELS[index + 1] || null;
  const progress = next ? (points - current.threshold) / (next.threshold - current.threshold) : 1;

  return {
    index,
    name: current.name,
    points,
    nextName: next?.name || null,
    pointsToNext: next ? next.threshold - points : 0,
    progress: Math.max(0, Math.min(1, progress)),
    isMaxLevel: !next,
  };
}

// Milestones are grounded checks against real stored data — never a fabricated
// "streak" or count. Kept short and restrained on purpose (no badge sprawl).
export const MILESTONES = [
  {
    id: "first-win",
    title: "First Atomic Win",
    description: "Log your first habit completion.",
    check: ({ habits }) => habits.some((h) => Object.values(h.logs || {}).some((e) => e?.status === "done")),
  },
  {
    id: "smallest-win",
    title: "Smallest Win",
    description: "Complete a habit at its Emergency size — the smallest version still counts.",
    check: ({ habits }) => habits.some((h) => Object.values(h.logs || {}).some((e) => e?.status === "done" && e.size === "emergency")),
  },
  {
    id: "seven-day-streak",
    title: "Seven-Day Streak",
    description: "Reach a 7-day streak on any habit.",
    check: ({ habits }) => habits.some((h) => streaks(h).best >= 7),
  },
  {
    id: "autopsy",
    title: "Habit Autopsy",
    description: "Record why a habit was missed, at least once.",
    check: ({ habits }) => habits.some((h) => Object.values(h.logs || {}).some((e) => e?.status === "missed" && e.reason)),
  },
  {
    id: "multi-system",
    title: "Multi-System Tracker",
    description: "Track a habit, a lifestyle entry, and a reduction goal at the same time.",
    check: ({ habits, lifestyle, reductions }) =>
      habits.length > 0 && Object.keys(lifestyle || {}).length > 0 && (reductions || []).length > 0,
  },
  {
    id: "pattern-finder",
    title: "Pattern Finder",
    description: "Unlock your first lifestyle correlation.",
    check: ({ habits, lifestyle }) => getAllCorrelations(habits, lifestyle).some((c) => c.sufficient),
  },
  {
    id: "goal-setter",
    title: "Goal Setter",
    description: "Turn a vague goal into atomic habits.",
    check: ({ goals }) => (goals || []).length > 0,
  },
  {
    id: "reflection-regular",
    title: "Reflection Regular",
    description: "Build up enough history for a Weekly Reflection.",
    check: ({ habits, lifestyle }) => weeklyReflection(habits, lifestyle).sufficient,
  },
  {
    id: "challenger",
    title: "Challenger",
    description: "Start or join a challenge.",
    check: ({ challenges }) => (challenges || []).length > 0,
  },
  {
    id: "consistent-week",
    title: "Consistent Week",
    description: "Reach 80%+ habit completion over 7 days.",
    check: ({ habits }) => {
      const rate = overallCompletionRate(habits, 7);
      return rate != null && rate >= 0.8;
    },
  },
];

export function getMilestoneStatus(ctx) {
  return MILESTONES.map((m) => ({ ...m, unlocked: m.check(ctx) }));
}
