import { addDays, todayISO } from "./dates.js";
import { makeHabit, makeReduction } from "./storage.js";

// Seeded, deterministic sample data — every insight screen has something
// real to show on a fresh install, without a single fabricated statistic
// once it's loaded (the numbers are computed live from this data, same as
// real user data would be). Clearly labelled in the UI as sample data, and
// removable with one tap.

function makeRng(seed) {
  let s = seed;
  return function next() {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

const DAYS = 32;

export function generateSampleData() {
  const rng = makeRng(42);
  const today = todayISO();
  const start = addDays(today, -DAYS);

  const study = makeHabit({ name: "Study", frequency: { type: "timesPerWeek", timesPerWeek: 4 }, preferredTime: "evening", difficulty: 6 });
  const exercise = makeHabit({ name: "Exercise", frequency: { type: "daily" }, preferredTime: "afternoon", difficulty: 5 });
  const water = makeHabit({ name: "Drink water", frequency: { type: "daily" }, preferredTime: "anytime", difficulty: 2 });
  const meditate = makeHabit({ name: "Meditate", frequency: { type: "daily" }, preferredTime: "morning", difficulty: 3 });
  const read = makeHabit({ name: "Read", frequency: { type: "daily" }, preferredTime: "evening", difficulty: 3 });

  for (const h of [study, exercise, water, meditate, read]) {
    h.createdAt = start;
  }

  const lifestyle = {};
  const reasons = ["too_tired", "too_busy", "forgot", "bad_timing", "low_motivation"];

  for (let i = 0; i < DAYS; i++) {
    const date = addDays(start, i + 1);
    if (date > today) break;

    // A rough "slipped week" in the middle, to give Recovery Mode + Autopsy something real to surface.
    const inSlump = i >= 12 && i <= 17;

    const sleepHours = inSlump ? 5.5 + rng() * 1.2 : 6.8 + rng() * 1.8;
    const lateCaffeine = inSlump ? Math.round(rng() * 2) + 1 : Math.round(rng() * 1.2);
    const lateNightScreen = inSlump ? 60 + rng() * 60 : rng() * 50;
    const mood = clamp1to5(inSlump ? 2 + rng() * 1.5 : 3 + rng() * 2);
    const stress = clamp1to5(inSlump ? 3.5 + rng() * 1.5 : 2 + rng() * 2);
    const exerciseMin = inSlump ? rng() * 15 : rng() * 40;
    const focusMin = sleepHours >= 7 ? 35 + rng() * 40 : 10 + rng() * 25;

    lifestyle[date] = {
      sleep: { durationMin: Math.round(sleepHours * 60), quality: clamp1to5(sleepHours - 3) },
      caffeine: lateCaffeine > 0 ? [{ type: "coffee", quantity: lateCaffeine, time: "15:30" }] : [],
      screen: { totalMin: Math.round(120 + rng() * 180), lateNightMin: Math.round(lateNightScreen) },
      mood,
      stress,
      exercise: { type: "cardio", durationMin: Math.round(exerciseMin), intensity: exerciseMin > 20 ? "moderate" : "light" },
      hydration: Math.round(4 + rng() * 5),
      nutrition: clamp1to5(3 + rng() * 2),
      focus: { durationMin: Math.round(focusMin) },
    };

    // Study: more likely completed the day after 7+ hours sleep
    maybeLog(study, date, i % 7 !== 0, sleepHours >= 7 ? 0.85 : 0.4, rng, reasons);
    // Exercise: fairly consistent, dips during slump
    maybeLog(exercise, date, true, inSlump ? 0.3 : 0.75, rng, reasons);
    // Water: easy habit, high completion
    maybeLog(water, date, true, 0.9, rng, reasons);
    // Meditate: moderate, dips during slump
    maybeLog(meditate, date, true, inSlump ? 0.25 : 0.6, rng, reasons);
    // Read: evening, hurt by late screen time
    maybeLog(read, date, true, lateNightScreen > 60 ? 0.35 : 0.7, rng, reasons);
  }

  const smokingReduction = makeReduction({ name: "Vaping", unit: "times / week", baseline: 14, target: 5 });
  smokingReduction.createdAt = start;
  for (let i = 0; i < DAYS; i++) {
    const date = addDays(start, i + 1);
    if (date > today) break;
    const trend = Math.max(1, Math.round(14 - (i / DAYS) * 9 + (rng() - 0.5) * 3));
    if (rng() < 0.6) smokingReduction.entries.push({ date, quantity: 1 });
    else if (trend > 8 && rng() < 0.3) smokingReduction.entries.push({ date, quantity: 1 });
  }

  return {
    habits: [study, exercise, water, meditate, read],
    lifestyle,
    reductions: [smokingReduction],
    goals: [],
  };
}

function clamp1to5(n) {
  return Math.max(1, Math.min(5, Math.round(n)));
}

function maybeLog(habit, date, isDue, chance, rng, reasons) {
  if (!isDue) return;
  const done = rng() < chance;
  if (done) {
    const sizeRoll = rng();
    const size = sizeRoll > 0.7 ? "full" : sizeRoll > 0.4 ? "busy" : sizeRoll > 0.15 ? "low" : "emergency";
    habit.logs[date] = { status: "done", size, time: defaultTimeFor(habit), reason: null, note: "" };
  } else {
    const reason = reasons[Math.floor(rng() * reasons.length)];
    habit.logs[date] = { status: "missed", size: null, time: null, reason, note: "" };
  }
}

function defaultTimeFor(habit) {
  const times = { morning: "08:00", afternoon: "15:00", evening: "19:30", night: "22:00", anytime: "12:00" };
  return times[habit.preferredTime] || "12:00";
}
