import { useState } from "react";
import { CloseIcon } from "../icons.jsx";

const FREQUENCIES = [
  { key: "daily", label: "Daily" },
  { key: "weekdays", label: "Weekdays" },
  { key: "timesPerWeek", label: "3x / week" },
];

const TIMES = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
  { key: "anytime", label: "Anytime" },
];

export default function AddHabitForm({ onAdd, onClose, initialGoalId = null }) {
  const [name, setName] = useState("");
  const [frequencyKey, setFrequencyKey] = useState("daily");
  const [timesPerWeek, setTimesPerWeek] = useState(3);
  const [preferredTime, setPreferredTime] = useState("anytime");
  const [difficulty, setDifficulty] = useState(5);
  const [showMore, setShowMore] = useState(false);
  const [stackAfter, setStackAfter] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    let frequency = { type: "daily" };
    if (frequencyKey === "weekdays") frequency = { type: "weekdays", days: [1, 2, 3, 4, 5] };
    if (frequencyKey === "timesPerWeek") frequency = { type: "timesPerWeek", timesPerWeek };

    onAdd({
      name: trimmed,
      frequency,
      preferredTime,
      difficulty,
      stackAfter: stackAfter.trim() || null,
      goalId: initialGoalId,
    });
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="row-between" style={{ marginBottom: "var(--space-4)" }}>
          <h2 className="text-heading">New atomic habit</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="field">
          <label htmlFor="habit-name">What do you want to do?</label>
          <input
            id="habit-name"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            placeholder="e.g. Read, Exercise, Drink water"
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label>How often?</label>
          <div className="chip-row">
            {FREQUENCIES.map((f) => (
              <button
                type="button"
                key={f.key}
                className={`chip ${frequencyKey === f.key ? "selected" : ""}`}
                onClick={() => setFrequencyKey(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          {frequencyKey === "timesPerWeek" && (
            <div style={{ marginTop: "var(--space-2)" }}>
              <input
                type="range"
                min="1"
                max="6"
                value={timesPerWeek}
                className="slider"
                onChange={(e) => setTimesPerWeek(Number(e.target.value))}
              />
              <span className="text-small text-muted">{timesPerWeek} times per week</span>
            </div>
          )}
        </div>

        <div className="field">
          <label>Preferred time</label>
          <div className="chip-row">
            {TIMES.map((t) => (
              <button
                type="button"
                key={t.key}
                className={`chip ${preferredTime === t.key ? "selected" : ""}`}
                onClick={() => setPreferredTime(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {!showMore && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowMore(true)}>
            More options
          </button>
        )}

        {showMore && (
          <>
            <div className="field">
              <label>Difficulty ({difficulty}/10)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={difficulty}
                className="slider"
                onChange={(e) => setDifficulty(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="stack-after">Stack after (optional)</label>
              <input
                id="stack-after"
                type="text"
                value={stackAfter}
                onChange={(e) => setStackAfter(e.target.value)}
                placeholder="e.g. After brushing teeth"
              />
            </div>
          </>
        )}

        <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: "var(--space-2)" }}>
          Add habit
        </button>
      </form>
    </div>
  );
}
