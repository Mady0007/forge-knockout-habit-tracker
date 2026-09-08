import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { todayISO } from "../../lib/dates.js";

const SCALE = [1, 2, 3, 4, 5];

export default function DailyLogForm() {
  const { lifestyle, saveLifestyleEntry } = useAtomic();
  const today = todayISO();
  const existing = lifestyle[today] || {};

  const [mood, setMood] = useState(existing.mood ?? null);
  const [stress, setStress] = useState(existing.stress ?? null);
  const [sleepHours, setSleepHours] = useState(
    existing.sleep?.durationMin ? Math.round((existing.sleep.durationMin / 60) * 4) / 4 : "",
  );
  const [showMore, setShowMore] = useState(false);
  const [exerciseMin, setExerciseMin] = useState(existing.exercise?.durationMin ?? "");
  const [lateScreenMin, setLateScreenMin] = useState(existing.screen?.lateNightMin ?? "");
  const [hydration, setHydration] = useState(existing.hydration ?? "");
  const [napMin, setNapMin] = useState(existing.nap?.durationMin ?? "");
  const [focusMin, setFocusMin] = useState(existing.focus?.durationMin ?? "");
  const [savedFlash, setSavedFlash] = useState(false);

  function handleSave() {
    const patch = {};
    if (mood != null) patch.mood = mood;
    if (stress != null) patch.stress = stress;
    if (sleepHours !== "") patch.sleep = { ...existing.sleep, durationMin: Math.round(Number(sleepHours) * 60) };
    if (exerciseMin !== "") patch.exercise = { ...existing.exercise, durationMin: Number(exerciseMin) };
    if (lateScreenMin !== "") patch.screen = { ...existing.screen, lateNightMin: Number(lateScreenMin) };
    if (hydration !== "") patch.hydration = Number(hydration);
    if (napMin !== "") patch.nap = { ...existing.nap, durationMin: Number(napMin) };
    if (focusMin !== "") patch.focus = { ...existing.focus, durationMin: Number(focusMin) };

    saveLifestyleEntry(today, patch);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  }

  return (
    <div className="card">
      <h2 className="text-heading" style={{ marginBottom: "var(--space-3)" }}>
        Today's lifestyle
      </h2>

      <div className="field">
        <label>Mood</label>
        <div className="chip-row">
          {SCALE.map((n) => (
            <button key={n} className={`chip ${mood === n ? "selected" : ""}`} onClick={() => setMood(n)}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Stress</label>
        <div className="chip-row">
          {SCALE.map((n) => (
            <button key={n} className={`chip ${stress === n ? "selected" : ""}`} onClick={() => setStress(n)}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="sleep-hours">Sleep (hours)</label>
        <input id="sleep-hours" type="number" step="0.5" min="0" max="14" value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} />
      </div>

      {!showMore && (
        <button className="btn btn-ghost btn-sm" onClick={() => setShowMore(true)}>
          + Track more (exercise, screen, hydration, focus, nap)
        </button>
      )}

      {showMore && (
        <div className="field-row" style={{ marginTop: "var(--space-2)" }}>
          <div className="field">
            <label htmlFor="exercise-min">Exercise (min)</label>
            <input id="exercise-min" type="number" min="0" value={exerciseMin} onChange={(e) => setExerciseMin(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="screen-min">Late screen (min)</label>
            <input id="screen-min" type="number" min="0" value={lateScreenMin} onChange={(e) => setLateScreenMin(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="hydration">Water (cups)</label>
            <input id="hydration" type="number" min="0" value={hydration} onChange={(e) => setHydration(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="nap-min">Nap (min)</label>
            <input id="nap-min" type="number" min="0" value={napMin} onChange={(e) => setNapMin(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="focus-min">Focus time (min)</label>
            <input id="focus-min" type="number" min="0" value={focusMin} onChange={(e) => setFocusMin(e.target.value)} />
          </div>
        </div>
      )}

      <button className="btn btn-primary btn-block" style={{ marginTop: "var(--space-3)" }} onClick={handleSave}>
        {savedFlash ? "Saved ✓" : "Save today's log"}
      </button>
    </div>
  );
}
