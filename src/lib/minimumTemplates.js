// Default "Atomic Minimum" ladders. Every habit has four sizes so a full miss
// is never the only option — the goal is protecting the habit, not maximizing
// a single day. Users can rename any label later.
//
// Matching is loose (substring, case-insensitive) so "Study for exams" still
// gets the "Study" ladder. Falls back to a generic ladder that works for
// anything.

const LIBRARY = [
  {
    match: ["study", "read", "homework", "revise", "learn"],
    minutes: 30,
    full: "Full session",
    busy: "10 focused minutes",
    low: "2 pages",
    emergency: "Open the notes and read one paragraph",
  },
  {
    match: ["exercise", "gym", "workout", "run", "walk", "train"],
    minutes: 30,
    full: "Full workout",
    busy: "10-minute session",
    low: "5-minute walk",
    emergency: "Put your shoes on and step outside",
  },
  {
    match: ["meditat", "breath", "mindful"],
    minutes: 10,
    full: "Full session",
    busy: "5 minutes",
    low: "1 minute of breathing",
    emergency: "Three slow breaths",
  },
  {
    match: ["water", "hydrat"],
    minutes: 1,
    full: "8 glasses today",
    busy: "4 glasses",
    low: "1 glass",
    emergency: "One sip, right now",
  },
  {
    match: ["journal", "write", "gratitude"],
    minutes: 15,
    full: "Full entry",
    busy: "3 sentences",
    low: "One sentence",
    emergency: "Write one word that sums up today",
  },
  {
    match: ["sleep", "bed"],
    minutes: 0,
    full: "In bed by your target time",
    busy: "Within 30 minutes of target",
    low: "Screens off 10 minutes earlier than usual",
    emergency: "Set tomorrow's alarm and stop scrolling",
  },
  {
    match: ["practice", "skill", "instrument", "code", "coding", "language"],
    minutes: 30,
    full: "Full practice session",
    busy: "10 minutes",
    low: "One small drill or exercise",
    emergency: "Open the material for one minute",
  },
];

const GENERIC = {
  minutes: 20,
  full: "Full version",
  busy: "A shorter version",
  low: "The smallest version that still counts",
  emergency: "One tiny action toward it",
};

export function defaultMinimumsFor(habitName) {
  const name = (habitName || "").toLowerCase();
  const template = LIBRARY.find((entry) => entry.match.some((m) => name.includes(m))) || GENERIC;
  return {
    full: { label: template.full, minutes: template.minutes },
    busy: { label: template.busy, minutes: Math.max(1, Math.round(template.minutes / 3)) },
    low: { label: template.low, minutes: Math.max(1, Math.round(template.minutes / 10)) },
    emergency: { label: template.emergency, minutes: 1 },
  };
}

export const SIZE_ORDER = ["full", "busy", "low", "emergency"];

export const SIZE_META = {
  full: { title: "Normal", short: "Full" },
  busy: { title: "Busy", short: "Busy" },
  low: { title: "Low energy", short: "Low" },
  emergency: { title: "Emergency", short: "Min" },
};
