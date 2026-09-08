import { useAtomic } from "../../store/AtomicContext.jsx";
import ProgressRing from "../primitives/ProgressRing.jsx";
import { AtomIcon } from "../icons.jsx";

// Level is derived entirely from Atomic Points, which are themselves derived
// from real logged actions (see lib/analytics/gamification.js) — this never
// shows a number that isn't backed by something the user actually did.
export default function LevelProgress({ compact = false }) {
  const { levelInfo } = useAtomic();

  if (compact) {
    return (
      <div className="card section level-row">
        <ProgressRing value={levelInfo.progress} size={48} stroke={5}>
          <AtomIcon width={18} height={18} style={{ color: "var(--accent)" }} />
        </ProgressRing>
        <div style={{ flex: 1 }}>
          <p className="text-body" style={{ fontWeight: 600 }}>
            {levelInfo.name}
          </p>
          <p className="text-small text-muted">
            {levelInfo.isMaxLevel ? `${levelInfo.points} atomic points` : `${levelInfo.pointsToNext} to ${levelInfo.nextName}`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card section">
      <div className="row" style={{ gap: "var(--space-4)" }}>
        <ProgressRing value={levelInfo.progress} size={88} stroke={8}>
          <AtomIcon width={28} height={28} style={{ color: "var(--accent)" }} />
        </ProgressRing>
        <div style={{ flex: 1 }}>
          <p className="text-heading" style={{ marginBottom: 2 }}>
            {levelInfo.name}
          </p>
          <p className="text-small text-muted">
            {levelInfo.points} atomic points
            {!levelInfo.isMaxLevel && ` · ${levelInfo.pointsToNext} to ${levelInfo.nextName}`}
          </p>
        </div>
      </div>
      <p className="text-small text-faint" style={{ marginTop: "var(--space-3)" }}>
        Every logged action earns points — even the smallest version of a habit still counts.
      </p>
    </div>
  );
}
