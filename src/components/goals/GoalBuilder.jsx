import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { recommendHabits } from "../../lib/analytics/recommend.js";
import { humanFrequency } from "../../lib/analytics/schedule.js";

const EXAMPLES = ["I want to become healthier", "I want to study more", "I want to sleep better", "I want to stop wasting time"];

export default function GoalBuilder() {
  const { addGoal, addHabit, linkHabitsToGoal } = useAtomic();
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState(null);
  const [added, setAdded] = useState({});

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSuggestions(recommendHabits(text));
  }

  function handleAdd(suggestion) {
    const goal = addGoal(text.trim());
    const habit = addHabit({
      name: suggestion.habitName,
      frequency: suggestion.frequency,
      preferredTime: suggestion.preferredTime,
      difficulty: suggestion.difficulty,
      goalId: goal.id,
    });
    linkHabitsToGoal(goal.id, [habit.id]);
    setAdded((prev) => ({ ...prev, [suggestion.habitName]: true }));
  }

  return (
    <div className="card">
      <h2 className="text-heading" style={{ marginBottom: "var(--space-2)" }}>
        Turn a goal into atomic habits
      </h2>
      <form onSubmit={handleSubmit} className="row" style={{ marginBottom: "var(--space-3)" }}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. I want to become healthier"
        />
        <button className="btn btn-primary" type="submit">
          Suggest
        </button>
      </form>
      {!suggestions && (
        <div className="chip-row">
          {EXAMPLES.map((ex) => (
            <button key={ex} className="chip" type="button" onClick={() => setText(ex)}>
              {ex}
            </button>
          ))}
        </div>
      )}
      {suggestions && (
        <div className="stack">
          {suggestions.map((s) => (
            <div key={s.habitName} className="card" style={{ background: "var(--surface-2)" }}>
              <div className="row-between">
                <span className="text-body" style={{ fontWeight: 600 }}>
                  {s.habitName}
                </span>
                <button
                  className="btn btn-sm btn-primary"
                  disabled={added[s.habitName]}
                  onClick={() => handleAdd(s)}
                >
                  {added[s.habitName] ? "Added" : "Add"}
                </button>
              </div>
              <p className="text-small text-muted">
                {humanFrequency(s.frequency)} · {s.durationMin} min · Difficulty {s.difficulty}/10 · {s.preferredTime}
              </p>
              <p className="text-small" style={{ marginTop: 4 }}>
                {s.reason}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
