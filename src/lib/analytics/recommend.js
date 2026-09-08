// Deterministic goal → atomic habits engine. No external API, no network
// call, no fabricated "AI" — a curated rule set that turns a vague goal into
// concrete, small, schedulable actions. Honest about being a recommendation
// engine rather than a model.

const CATEGORIES = [
  {
    key: "health",
    triggers: ["health", "fit", "weight", "energy", "body"],
    suggestions: [
      { habitName: "Drink water", frequency: { type: "daily" }, durationMin: 1, difficulty: 2, preferredTime: "anytime", reason: "Hydration is the lowest-effort lever for daily energy." },
      { habitName: "20-minute walk", frequency: { type: "daily" }, durationMin: 20, difficulty: 3, preferredTime: "afternoon", reason: "Short enough to repeat daily without burning out." },
      { habitName: "Sleep before 11:30 PM", frequency: { type: "daily" }, durationMin: 0, difficulty: 4, preferredTime: "night", reason: "A consistent bedtime compounds into most other health outcomes." },
    ],
  },
  {
    key: "study",
    triggers: ["study", "learn", "focus", "school", "exam", "grade", "read"],
    suggestions: [
      { habitName: "25-minute focused study", frequency: { type: "timesPerWeek", timesPerWeek: 4 }, durationMin: 25, difficulty: 5, preferredTime: "evening", reason: "Small enough to repeat consistently, long enough to matter." },
      { habitName: "Read 10 pages", frequency: { type: "daily" }, durationMin: 15, difficulty: 3, preferredTime: "evening", reason: "Reading compounds fastest as a small daily habit rather than long sessions." },
    ],
  },
  {
    key: "sleep",
    triggers: ["sleep", "rest", "tired", "insomnia", "bedtime"],
    suggestions: [
      { habitName: "Screens off 30 minutes before bed", frequency: { type: "daily" }, durationMin: 0, difficulty: 5, preferredTime: "night", reason: "Late screen use is one of the most common sleep disruptors we can see in your own data over time." },
      { habitName: "Consistent wake time", frequency: { type: "daily" }, durationMin: 0, difficulty: 4, preferredTime: "morning", reason: "A fixed wake time anchors the rest of your sleep schedule." },
    ],
  },
  {
    key: "screen",
    triggers: ["screen", "phone", "scroll", "social media", "waste", "wasting time", "distract"],
    suggestions: [
      { habitName: "Phone-free first 30 minutes", frequency: { type: "daily" }, durationMin: 30, difficulty: 5, preferredTime: "morning", reason: "Delaying the first check protects your morning attention." },
      { habitName: "One deep-work block", frequency: { type: "timesPerWeek", timesPerWeek: 3 }, durationMin: 45, difficulty: 6, preferredTime: "morning", reason: "A single protected block is easier to defend than an all-day rule." },
    ],
  },
  {
    key: "mindfulness",
    triggers: ["stress", "anxious", "calm", "meditat", "mindful", "relax"],
    suggestions: [
      { habitName: "5-minute breathing session", frequency: { type: "daily" }, durationMin: 5, difficulty: 2, preferredTime: "morning", reason: "A tiny daily practice is more durable than an occasional long one." },
    ],
  },
];

const GENERIC = [
  { habitName: "Drink water", frequency: { type: "daily" }, durationMin: 1, difficulty: 2, preferredTime: "anytime", reason: "A universal small starting point with almost no barrier to entry." },
  { habitName: "10-minute walk", frequency: { type: "daily" }, durationMin: 10, difficulty: 3, preferredTime: "afternoon", reason: "Movement is a reliable lever for most broad goals." },
];

export function recommendHabits(goalText) {
  const text = (goalText || "").toLowerCase();
  const matched = CATEGORIES.filter((c) => c.triggers.some((t) => text.includes(t)));
  const pool = matched.length > 0 ? matched.flatMap((c) => c.suggestions) : GENERIC;

  // de-dupe by habitName, cap at 4 suggestions so the user isn't overwhelmed
  const seen = new Set();
  const unique = [];
  for (const s of pool) {
    if (seen.has(s.habitName)) continue;
    seen.add(s.habitName);
    unique.push(s);
    if (unique.length >= 4) break;
  }
  return unique;
}
