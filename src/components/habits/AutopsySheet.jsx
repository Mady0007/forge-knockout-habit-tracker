import { useState } from "react";
import { MISS_REASONS } from "../../lib/analytics/autopsy.js";
import { CloseIcon } from "../icons.jsx";

// Habit Autopsy: the moment a miss gets recorded with a real reason instead
// of just vanishing. This is what makes every later pattern-finding feature
// possible.
export default function AutopsySheet({ habit, onSubmit, onClose }) {
  const [reason, setReason] = useState(null);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: "var(--space-4)" }}>
          <h2 className="text-heading">Why didn't it happen?</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        <p className="text-small text-muted" style={{ marginBottom: "var(--space-4)" }}>
          No judgment — this just helps ATOMIC find what actually makes "{habit.name}" harder.
        </p>
        <div className="reason-grid" style={{ marginBottom: "var(--space-4)" }}>
          {MISS_REASONS.map((r) => (
            <button
              key={r.key}
              className={`reason-chip ${reason === r.key ? "selected" : ""}`}
              onClick={() => setReason(r.key)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary btn-block" disabled={!reason} onClick={() => onSubmit(reason)}>
          Save
        </button>
      </div>
    </div>
  );
}
