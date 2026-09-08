import { useState } from "react";
import { ChevronRight } from "../icons.jsx";

export default function CorrelationList({ correlations }) {
  const sufficient = correlations.filter((c) => c.sufficient);
  const insufficient = correlations.filter((c) => !c.sufficient);

  if (sufficient.length === 0) {
    return (
      <div className="card">
        <p className="text-body text-muted">
          Not enough data yet to detect reliable lifestyle patterns. Log a few more days of sleep, mood, and habits to unlock this.
        </p>
      </div>
    );
  }

  return (
    <div className="stack">
      {sufficient.map((c) => (
        <CorrelationRow key={c.id} correlation={c} />
      ))}
      {insufficient.length > 0 && (
        <p className="text-small text-faint">
          {insufficient.length} more pattern{insufficient.length === 1 ? "" : "s"} being watched — not enough data yet.
        </p>
      )}
    </div>
  );
}

function CorrelationRow({ correlation }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card">
      <button
        className="row-between"
        style={{ width: "100%", background: "none", border: "none", padding: 0, textAlign: "left" }}
        onClick={() => setOpen((v) => !v)}
      >
        <div>
          <p className="text-body">{correlation.buildText(correlation)}</p>
          <p className="text-small text-faint" style={{ marginTop: 2 }}>
            Based on {correlation.n} recorded days
          </p>
        </div>
        <ChevronRight width={16} height={16} style={{ transform: open ? "rotate(90deg)" : "none", flexShrink: 0 }} />
      </button>
      {open && (
        <div className="correlation-evidence">
          On days with more {correlation.metricLabel}: {correlation.outcomeLabel} averaged {formatNum(correlation.upperY)}.
          <br />
          On days with less {correlation.metricLabel}: it averaged {formatNum(correlation.lowerY)}.
          <br />
          This is an association observed in your own data, not a proven cause.
        </div>
      )}
    </div>
  );
}

function formatNum(n) {
  if (n == null) return "—";
  return Math.abs(n) < 5 ? n.toFixed(2) : n.toFixed(1);
}
