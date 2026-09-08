import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { CloseIcon } from "../icons.jsx";

const TEMPLATES = [
  { title: "7-Day Study Challenge", durationDays: 7, targetCount: 7 },
  { title: "5 Workout Challenge", durationDays: 14, targetCount: 5 },
  { title: "Sleep Improvement Challenge", durationDays: 7, targetCount: 7 },
  { title: "Screen-Time Reduction Challenge", durationDays: 7, targetCount: 7 },
];

export default function ChallengeForm({ onClose }) {
  const { addChallenge } = useAtomic();
  const [title, setTitle] = useState("");
  const [durationDays, setDurationDays] = useState(7);
  const [targetCount, setTargetCount] = useState(7);

  function applyTemplate(t) {
    setTitle(t.title);
    setDurationDays(t.durationDays);
    setTargetCount(t.targetCount);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    addChallenge({ title: title.trim(), durationDays, targetCount });
    onClose();
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="row-between" style={{ marginBottom: "var(--space-4)" }}>
          <h2 className="text-heading">New challenge</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="chip-row" style={{ marginBottom: "var(--space-3)" }}>
          {TEMPLATES.map((t) => (
            <button type="button" key={t.title} className="chip" onClick={() => applyTemplate(t)}>
              {t.title}
            </button>
          ))}
        </div>

        <div className="field">
          <label htmlFor="challenge-title">Title</label>
          <input id="challenge-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="duration">Duration (days)</label>
            <input id="duration" type="number" min="1" value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="target">Target count</label>
            <input id="target" type="number" min="1" value={targetCount} onChange={(e) => setTargetCount(Number(e.target.value))} />
          </div>
        </div>
        <button className="btn btn-primary btn-block" type="submit">
          Create challenge
        </button>
      </form>
    </div>
  );
}
