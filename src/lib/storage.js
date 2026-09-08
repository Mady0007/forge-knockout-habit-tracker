import { uid } from "./id.js";
import { todayISO } from "./dates.js";
import { defaultMinimumsFor } from "./minimumTemplates.js";

// ---------------------------------------------------------------------------
// Storage keys. Namespaced and versioned so a future schema change can add a
// v2 migration without touching v1 readers, and so ATOMIC's own data never
// collides with anything else in the browser.
// ---------------------------------------------------------------------------
const LEGACY_KEY = "habit-tracker:habits"; // original scaffold's key — read-only, for migration
const KEYS = {
  habits: "atomic:v1:habits",
  lifestyle: "atomic:v1:lifestyle",
  reductions: "atomic:v1:reductions",
  goals: "atomic:v1:goals",
  challenges: "atomic:v1:challenges",
  settings: "atomic:v1:settings",
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // localStorage unavailable (private browsing, quota, etc.) — app still
    // works for this session, it just won't survive a refresh.
    return false;
  }
}

// ---------------------------------------------------------------------------
// Settings (small app-wide flags)
// ---------------------------------------------------------------------------
const DEFAULT_SETTINGS = {
  energyMode: "normal", // 'low' | 'normal' | 'high'
  sampleDataActive: false,
  migratedLegacy: false,
  onboarded: false,
  lastSeenLevel: 0, // index into gamification LEVELS — for the one-time "you leveled up" banner
};

export function loadSettings() {
  return { ...DEFAULT_SETTINGS, ...readJSON(KEYS.settings, {}) };
}

export function saveSettings(settings) {
  return writeJSON(KEYS.settings, settings);
}

// ---------------------------------------------------------------------------
// Habits
// ---------------------------------------------------------------------------
export function makeHabit({
  name,
  goalId = null,
  frequency = { type: "daily" },
  preferredTime = "anytime",
  difficulty = 5,
  stackAfter = null,
} = {}) {
  return {
    id: uid(),
    name,
    goalId,
    createdAt: todayISO(),
    frequency,
    preferredTime,
    difficulty,
    minimums: defaultMinimumsFor(name),
    stackAfter,
    archived: false,
    logs: {}, // date -> { status, size, time, reason, note }
  };
}

function migrateLegacyHabits() {
  const legacy = readJSON(LEGACY_KEY, null);
  if (!legacy || !Array.isArray(legacy) || legacy.length === 0) return [];

  return legacy.map((old) => {
    const habit = makeHabit({ name: old.name });
    habit.id = old.id || habit.id;
    habit.createdAt = old.createdAt || habit.createdAt;
    const logs = {};
    for (const date of old.checkIns || []) {
      logs[date] = { status: "done", size: "full", time: null, reason: null, note: "" };
    }
    habit.logs = logs;
    return habit;
  });
}

export function loadHabits() {
  const existing = readJSON(KEYS.habits, null);
  if (existing) return existing;

  // First run on this browser under the new schema: bring over any data from
  // the original scaffold so nobody's existing habits are lost.
  const migrated = migrateLegacyHabits();
  if (migrated.length > 0) {
    writeJSON(KEYS.habits, migrated);
    const settings = loadSettings();
    saveSettings({ ...settings, migratedLegacy: true });
  }
  return migrated;
}

export function saveHabits(habits) {
  return writeJSON(KEYS.habits, habits);
}

// ---------------------------------------------------------------------------
// Lifestyle logs — one optional entry per day. Every field inside an entry is
// optional; the app never requires filling all of them (progressive
// disclosure per the product brief).
// ---------------------------------------------------------------------------
export function loadLifestyle() {
  return readJSON(KEYS.lifestyle, {}); // date -> entry
}

export function saveLifestyle(entries) {
  return writeJSON(KEYS.lifestyle, entries);
}

// ---------------------------------------------------------------------------
// Reduction tracking (smoking, vaping, alcohol, screen time, etc.)
// ---------------------------------------------------------------------------
export function makeReduction({ name, unit = "per week", baseline, target }) {
  return {
    id: uid(),
    name,
    unit,
    baseline, // number, e.g. 12 (established from the user's own first period)
    target, // number the user is aiming for
    createdAt: todayISO(),
    entries: [], // { date, quantity }
  };
}

export function loadReductions() {
  return readJSON(KEYS.reductions, []);
}

export function saveReductions(list) {
  return writeJSON(KEYS.reductions, list);
}

// ---------------------------------------------------------------------------
// Goals — link a broad intention to the atomic habits that serve it.
// ---------------------------------------------------------------------------
export function makeGoal(text) {
  return { id: uid(), text, createdAt: todayISO(), habitIds: [] };
}

export function loadGoals() {
  return readJSON(KEYS.goals, []);
}

export function saveGoals(list) {
  return writeJSON(KEYS.goals, list);
}

// ---------------------------------------------------------------------------
// Challenges — local-first. See ChallengesPage for the honesty notes on
// what "friend" participation actually means without a backend.
// ---------------------------------------------------------------------------
export function makeChallenge({ title, habitName, durationDays, targetCount, kind = "completion" }) {
  return {
    id: uid(),
    title,
    habitName,
    kind, // 'completion' | 'reduction'
    durationDays,
    targetCount,
    startDate: todayISO(),
    createdAt: todayISO(),
    participants: [{ name: "You", entries: [] }],
  };
}

export function loadChallenges() {
  return readJSON(KEYS.challenges, []);
}

export function saveChallenges(list) {
  return writeJSON(KEYS.challenges, list);
}

// ---------------------------------------------------------------------------
// Full export / import — the escape hatch for "all data lives in one browser".
// ---------------------------------------------------------------------------
export function exportAllData() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    habits: loadHabits(),
    lifestyle: loadLifestyle(),
    reductions: loadReductions(),
    goals: loadGoals(),
    challenges: loadChallenges(),
    settings: loadSettings(),
  };
}

export function importAllData(data) {
  if (!data || typeof data !== "object") return false;
  if (data.habits) saveHabits(data.habits);
  if (data.lifestyle) saveLifestyle(data.lifestyle);
  if (data.reductions) saveReductions(data.reductions);
  if (data.goals) saveGoals(data.goals);
  if (data.challenges) saveChallenges(data.challenges);
  if (data.settings) saveSettings({ ...loadSettings(), ...data.settings });
  return true;
}

export function clearAllData() {
  Object.values(KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  });
}
