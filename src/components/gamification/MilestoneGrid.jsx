import { useAtomic } from "../../store/AtomicContext.jsx";
import { getMilestoneStatus } from "../../lib/analytics/gamification.js";

// A restrained milestone list — no colorful badge sprawl, just a quiet
// unlocked/locked state grounded in real stored data.
export default function MilestoneGrid() {
  const { habits, lifestyle, reductions, goals, challenges } = useAtomic();
  const milestones = getMilestoneStatus({ habits, lifestyle, reductions, goals, challenges });
  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <div>
      <p className="text-small text-muted" style={{ marginBottom: "var(--space-3)" }}>
        {unlockedCount} of {milestones.length} unlocked
      </p>
      <div className="milestone-grid">
        {milestones.map((m) => (
          <div key={m.id} className={`milestone-card ${m.unlocked ? "unlocked" : "locked"}`}>
            <div className="milestone-title-row">
              <span className="milestone-dot" />
              <span className="text-small" style={{ fontWeight: 700 }}>
                {m.title}
              </span>
            </div>
            <p className="text-small text-muted">{m.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
