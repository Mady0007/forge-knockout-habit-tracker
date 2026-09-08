import { weekdayOf, addDays, dateRange } from "../dates.js";

// A habit's frequency decides which days it is actually "planned" for — the
// missing piece the original scaffold had no way to express. Everything
// downstream (completion rate, streaks, health, misses) divides by this.

export function isPlannedOn(habit, iso) {
  const created = habit.createdAt;
  if (iso < created) return false;

  switch (habit.frequency?.type) {
    case "weekdays": {
      const days = habit.frequency.days || [1, 2, 3, 4, 5];
      return days.includes(weekdayOf(iso));
    }
    case "timesPerWeek":
      // Not tied to specific days — see weeklyStats() instead of per-day checks.
      return false;
    case "daily":
    default:
      return true;
  }
}

export function isScheduledByDay(habit) {
  return habit.frequency?.type !== "timesPerWeek";
}

// All planned dates for a per-day-scheduled habit within [start, end] inclusive.
export function plannedDatesInRange(habit, start, end) {
  if (!isScheduledByDay(habit)) return [];
  const from = start > habit.createdAt ? start : habit.createdAt;
  if (from > end) return [];
  return dateRange(from, end).filter((d) => isPlannedOn(habit, d));
}

// ISO date of the Monday that starts the week containing `iso`.
export function weekStart(iso) {
  const day = weekdayOf(iso); // 0=Sun..6=Sat
  const offsetFromMonday = day === 0 ? 6 : day - 1;
  return addDays(iso, -offsetFromMonday);
}

export function weeksInRange(start, end) {
  const weeks = [];
  let cursor = weekStart(start);
  const lastWeek = weekStart(end);
  let guard = 0;
  while (cursor <= lastWeek && guard < 200) {
    weeks.push(cursor);
    cursor = addDays(cursor, 7);
    guard++;
  }
  return weeks;
}

export function humanFrequency(frequency) {
  if (!frequency) return "Daily";
  switch (frequency.type) {
    case "weekdays": {
      const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const days = [...(frequency.days || [])].sort();
      if (days.length === 5 && days.join(",") === "1,2,3,4,5") return "Weekdays";
      if (days.length === 2 && days.join(",") === "0,6") return "Weekends";
      return days.map((d) => labels[d]).join(", ");
    }
    case "timesPerWeek":
      return `${frequency.timesPerWeek}x / week`;
    case "daily":
    default:
      return "Daily";
  }
}
