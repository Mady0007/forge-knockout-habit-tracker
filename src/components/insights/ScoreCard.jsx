import { useAtomic } from "../../store/AtomicContext.jsx";
import { atomicScore } from "../../lib/analytics/score.js";
import ProgressRing from "../primitives/ProgressRing.jsx";

export default function ScoreCard({ compact = false }) {
  const { habits, lifestyle, reductions } = useAtomic();
  const result = atomicScore(habits, lifestyle, reductions);

  if (!result.sufficient) {
    return (
      <div className="card section">
        <h2 className="text-heading" style={{ marginBottom: 4 }}>
          Atomic Score
        </h2>
        <p className="text-small text-muted">Not enough data yet — track a few habits and lifestyle entries to unlock your score.</p>
      </div>
    );
  }

  return (
    <div className="card section">
      <div className="row" style={{ gap: "var(--space-4)" }}>
        <ProgressRing value={result.score / 100} size={compact ? 64 : 88} stroke={compact ? 6 : 8}>
          <span className={compact ? "text-heading" : "text-title"}>{result.score}</span>
        </ProgressRing>
        <div style={{ flex: 1 }}>
          <p className="text-heading" style={{ marginBottom: 2 }}>
            Atomic Score
          </p>
          <p className="text-small text-muted">Your personal consistency indicator — not a medical score.</p>
        </div>
      </div>
      {!compact && (
        <div className="stack" style={{ marginTop: "var(--space-4)" }}>
          {result.breakdown.map((d) => (
            <div key={d.key} className="row-between">
              <span className="text-small text-muted">{d.label}</span>
              <span className="text-small" style={{ fontWeight: 700, color: d.contribution >= 0 ? "var(--success)" : "var(--danger)" }}>
                {d.contribution >= 0 ? "+" : ""}
                {d.contribution}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
