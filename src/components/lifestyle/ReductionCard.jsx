import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { reductionProgress, reductionSummaryText } from "../../lib/analytics/reduction.js";
import { todayISO } from "../../lib/dates.js";
import ProgressRing from "../primitives/ProgressRing.jsx";
import { TrashIcon } from "../icons.jsx";

export default function ReductionCard({ reduction }) {
  const { logReductionEntry, deleteReduction } = useAtomic();
  const today = todayISO();
  const todayEntry = reduction.entries.find((e) => e.date === today);
  const [count, setCount] = useState(todayEntry?.quantity ?? 0);

  const progress = reductionProgress(reduction);
  const ringValue = progress.sufficient && progress.baseline > 0 ? Math.max(0, Math.min(1, 1 - progress.current / progress.baseline)) : 0;

  function updateCount(next) {
    const value = Math.max(0, next);
    setCount(value);
    logReductionEntry(reduction.id, today, value);
  }

  return (
    <div className="card">
      <div className="row-between" style={{ marginBottom: "var(--space-3)" }}>
        <div className="row">
          <ProgressRing value={ringValue} size={48} stroke={5} color="var(--success)">
            <span className="text-micro" style={{ fontSize: "0.62rem" }}>
              {progress.sufficient ? `${Math.max(0, Math.round(progress.percent || 0))}%` : "—"}
            </span>
          </ProgressRing>
          <div>
            <p className="text-body" style={{ fontWeight: 600 }}>
              {reduction.name}
            </p>
            <p className="text-small text-muted">{reductionSummaryText(reduction)}</p>
          </div>
        </div>
        <button className="icon-btn" aria-label={`Remove ${reduction.name} tracker`} onClick={() => deleteReduction(reduction.id)}>
          <TrashIcon width={16} height={16} />
        </button>
      </div>
      <div className="row-between">
        <span className="text-small text-muted">Today</span>
        <div className="row">
          <button className="icon-btn" onClick={() => updateCount(count - 1)} aria-label="Decrease">
            −
          </button>
          <span className="text-body" style={{ minWidth: 24, textAlign: "center" }}>
            {count}
          </span>
          <button className="icon-btn" onClick={() => updateCount(count + 1)} aria-label="Increase">
            +
          </button>
        </div>
      </div>
    </div>
  );
}
