import { useAtomic } from "../../store/AtomicContext.jsx";
import { recoveryStatus, comebackPlan } from "../../lib/analytics/recovery.js";
import { todayISO } from "../../lib/dates.js";

export default function RecoveryBanner({ habits }) {
  const { logHabit } = useAtomic();
  const status = recoveryStatus(habits);
  if (!status.inRecovery) return null;

  const plan = comebackPlan(habits);

  return (
    <div className="card section" style={{ borderColor: "var(--warning)" }}>
      <p className="text-body" style={{ fontWeight: 600, marginBottom: 4 }}>
        Your routine slipped. Let's make the next action smaller.
      </p>
      <p className="text-small text-muted" style={{ marginBottom: "var(--space-3)" }}>
        Don't restart your life — just restart the next action.
      </p>
      <div className="stack">
        {plan.map(({ habit, label }) => (
          <div key={habit.id} className="row-between">
            <span className="text-small">{label}</span>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => logHabit(habit.id, todayISO(), { status: "done", size: "emergency", reason: null })}
            >
              Do it
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
