import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { CloseIcon } from "../icons.jsx";

const COMMON = ["Smoking", "Vaping", "Alcohol", "Junk food", "Social media", "Caffeine"];

export default function ReductionForm({ onClose }) {
  const { addReduction } = useAtomic();
  const [name, setName] = useState("");
  const [baseline, setBaseline] = useState("");
  const [target, setTarget] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || baseline === "") return;
    addReduction({
      name: name.trim(),
      unit: "times / week",
      baseline: Number(baseline),
      target: target !== "" ? Number(target) : null,
    });
    onClose();
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="row-between" style={{ marginBottom: "var(--space-4)" }}>
          <h2 className="text-heading">Track a reduction goal</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        <div className="field">
          <label htmlFor="reduction-name">What are you reducing?</label>
          <input id="reduction-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vaping" />
        </div>
        <div className="chip-row" style={{ marginBottom: "var(--space-3)" }}>
          {COMMON.map((c) => (
            <button type="button" key={c} className="chip" onClick={() => setName(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="baseline">Current, per week</label>
            <input id="baseline" type="number" min="0" value={baseline} onChange={(e) => setBaseline(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="target">Target, per week (optional)</label>
            <input id="target" type="number" min="0" value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
        </div>
        <p className="text-small text-muted" style={{ marginBottom: "var(--space-3)" }}>
          Your current number becomes the baseline ATOMIC measures progress against — no judgment, just a starting point.
        </p>
        <button className="btn btn-primary btn-block" type="submit">
          Start tracking
        </button>
      </form>
    </div>
  );
}
