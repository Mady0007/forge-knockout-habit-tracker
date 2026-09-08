// All date helpers work off the device's local clock and local calendar day,
// matching the original scaffold's todayISO(). Kept dependency-free on purpose.

export function todayISO() {
  return toISO(new Date());
}

export function toISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso, delta) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + delta);
  return toISO(d);
}

// 0 = Sunday ... 6 = Saturday, matching Date#getDay()
export function weekdayOf(iso) {
  return fromISO(iso).getDay();
}

export function isWeekend(iso) {
  const day = weekdayOf(iso);
  return day === 0 || day === 6;
}

export function daysBetween(fromIso, toIsoStr) {
  const a = fromISO(fromIso);
  const b = fromISO(toIsoStr);
  return Math.round((b - a) / 86400000);
}

// Inclusive list of ISO date strings from `start` to `end`.
export function dateRange(start, end) {
  const out = [];
  let cursor = start;
  let guard = 0;
  while (cursor <= end && guard < 3660) {
    out.push(cursor);
    cursor = addDays(cursor, 1);
    guard++;
  }
  return out;
}

// Last N days ending today (inclusive), oldest first.
export function lastNDays(n, endIso = todayISO()) {
  return dateRange(addDays(endIso, -(n - 1)), endIso);
}

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEKDAY_LABELS_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function formatShort(iso) {
  const d = fromISO(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatWeekday(iso) {
  return WEEKDAY_LABELS[weekdayOf(iso)];
}

export function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function hourOf(hhmm) {
  if (!hhmm) return null;
  const [h] = hhmm.split(":").map(Number);
  return h;
}

// Coarse time-of-day bucket, used by scheduling + "Do It Now" + autopsy grouping.
export function timeBucket(hhmm) {
  const h = hourOf(hhmm);
  if (h == null) return "anytime";
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  if (h < 21) return "evening";
  return "night";
}
