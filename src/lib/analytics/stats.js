import { lastNDays, todayISO, formatWeekday, addDays, dateRange } from "../dates.js";
import { isPlannedOn, isScheduledByDay, weekStart, weeksInRange } from "./schedule.js";

export const MIN_SAMPLE = {
  health: 5, // planned sessions before we'll judge a habit's health
  correlation: 5, // paired days before we'll surface a correlation
};

function statusOn(habit, iso) {
  const log = habit.logs?.[iso];
  return log?.status || null; // 'done' | 'missed' | 'skipped' | null (no entry)
}

// Completion stats over the last `days` days (default 30), stopping at today.
// Only counts *planned* days — a rest day is never counted as a miss.
export function completionStats(habit, days = 30) {
  const today = todayISO();
  const windowDates = lastNDays(days, today);

  if (isScheduledByDay(habit)) {
    const planned = windowDates.filter((d) => isPlannedOn(habit, d) && d <= today);
    const done = planned.filter((d) => statusOn(habit, d) === "done");
    const missed = planned.filter((d) => d < today && statusOn(habit, d) !== "done");
    return {
      plannedCount: planned.length,
      doneCount: done.length,
      missedCount: missed.length,
      rate: planned.length ? done.length / planned.length : null,
      plannedDates: planned,
      doneDates: done,
      missedDates: missed,
    };
  }

  // timesPerWeek: judge by full weeks only (a partial current week isn't a fair miss yet)
  const weeks = weeksInRange(windowDates[0], today).filter((w) => addDays(w, 6) < today);
  const target = habit.frequency.timesPerWeek || 1;
  let doneCount = 0;
  const plannedCount = weeks.length * target;
  for (const w of weeks) {
    const weekDates = Array.from({ length: 7 }, (_, i) => addDays(w, i));
    const completedThisWeek = weekDates.filter((d) => statusOn(habit, d) === "done").length;
    doneCount += Math.min(completedThisWeek, target);
  }
  return {
    plannedCount,
    doneCount,
    missedCount: Math.max(0, plannedCount - doneCount),
    rate: plannedCount ? doneCount / plannedCount : null,
    plannedDates: [],
    doneDates: [],
    missedDates: [],
  };
}

// Current streak (consecutive planned days done, walking back from today) and
// best streak ever recorded, for day-scheduled habits.
export function streaks(habit) {
  if (!isScheduledByDay(habit)) return { current: 0, best: 0 };

  const today = todayISO();
  const history = lastNDays(365, today).filter((d) => isPlannedOn(habit, d) && d <= today);

  let current = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const d = history[i];
    if (d === today && statusOn(habit, d) !== "done") continue; // today not done yet doesn't break streak
    if (statusOn(habit, d) === "done") current++;
    else break;
  }

  let best = 0;
  let run = 0;
  for (const d of history) {
    if (statusOn(habit, d) === "done") {
      run++;
      best = Math.max(best, run);
    } else {
      run = 0;
    }
  }
  return { current, best };
}

// Which weekday this habit is completed on most/least, for planned days only.
export function weekdayBreakdown(habit, days = 60) {
  const { plannedDates } = completionStats(habit, days);
  const buckets = Array.from({ length: 7 }, () => ({ planned: 0, done: 0 }));
  for (const d of plannedDates) {
    const dow = new Date(d).getDay();
    buckets[dow].planned++;
    if (statusOn(habit, d) === "done") buckets[dow].done++;
  }
  return buckets.map((b, i) => ({
    weekday: formatWeekday(addDaysFromSunday(i)),
    ...b,
    rate: b.planned ? b.done / b.planned : null,
  }));
}

// helper: any date string with the target weekday, just to reuse formatWeekday
function addDaysFromSunday(dow) {
  // 2026-09-06 is a Sunday — any anchor works since formatWeekday only reads getDay()
  return addDays("2026-09-06", dow);
}

export function bestAndWorstDay(habits, days = 14) {
  const buckets = Array.from({ length: 7 }, () => ({ planned: 0, done: 0 }));
  for (const habit of habits.filter((h) => !h.archived)) {
    const { plannedDates } = completionStats(habit, days);
    for (const d of plannedDates) {
      const dow = new Date(d).getDay();
      buckets[dow].planned++;
      if (habit.logs?.[d]?.status === "done") buckets[dow].done++;
    }
  }
  const rated = buckets
    .map((b, i) => ({ weekday: formatWeekday(addDaysFromSunday(i)), rate: b.planned ? b.done / b.planned : null, planned: b.planned }))
    .filter((b) => b.planned >= 2);
  if (rated.length === 0) return { best: null, worst: null };
  const sorted = [...rated].sort((a, b) => b.rate - a.rate);
  return { best: sorted[0], worst: sorted[sorted.length - 1] };
}

// The last N *planned* sessions (not last N days) — walks back as far as
// needed. Used by Habit Health so an infrequent habit still gets a fair read.
export function recentPlannedResults(habit, n = 10) {
  if (!isScheduledByDay(habit)) {
    // approximate with the last few completed weeks' target-vs-actual
    const today = todayISO();
    const weeks = weeksInRange(addDays(today, -7 * 8), today)
      .filter((w) => addDays(w, 6) < today)
      .slice(-Math.ceil(n / (habit.frequency.timesPerWeek || 1)));
    const target = habit.frequency.timesPerWeek || 1;
    const results = [];
    for (const w of weeks) {
      const weekDates = Array.from({ length: 7 }, (_, i) => addDays(w, i));
      const completedThisWeek = weekDates.filter((d) => statusOn(habit, d) === "done").length;
      for (let i = 0; i < target; i++) {
        results.push({ date: w, done: i < completedThisWeek });
      }
    }
    return results.slice(-n);
  }

  const today = todayISO();
  const candidates = lastNDays(120, today).filter((d) => isPlannedOn(habit, d) && d < today);
  const recent = candidates.slice(-n);
  return recent.map((d) => ({ date: d, done: statusOn(habit, d) === "done" }));
}

// Completion rate for an explicit [start, end] range — used to compare
// "this week" vs "last week" in the Weekly Reflection. Day-scheduled habits
// only (timesPerWeek habits are judged on a full-weeks basis elsewhere).
export function completionRateInRange(habit, start, end) {
  if (!isScheduledByDay(habit)) return null;
  const from = start > habit.createdAt ? start : habit.createdAt;
  if (from > end) return { rate: null, planned: 0, done: 0 };
  const today = todayISO();
  const planned = dateRange(from, end).filter((d) => isPlannedOn(habit, d) && d <= today);
  const done = planned.filter((d) => statusOn(habit, d) === "done");
  return { rate: planned.length ? done.length / planned.length : null, planned: planned.length, done: done.length };
}

export function overallCompletionRate(habits, days = 30) {
  let planned = 0;
  let done = 0;
  for (const habit of habits.filter((h) => !h.archived)) {
    const s = completionStats(habit, days);
    planned += s.plannedCount;
    done += s.doneCount;
  }
  return planned ? done / planned : null;
}
