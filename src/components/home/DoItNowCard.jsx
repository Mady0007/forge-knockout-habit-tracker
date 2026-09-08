import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { pickNextAction } from "../../lib/analytics/doItNow.js";
import { todayISO } from "../../lib/dates.js";
import { BoltIcon, CheckIcon } from "../icons.jsx";

export default function DoItNowCard() {
  const { habits, settings, logHabit } = useAtomic();
  const [justDone, setJustDone] = useState(false);

  const action = pickNextAction(habits, { energyMode: settings.energyMode });

  if (justDone) {
    return (
      <div className="card section" style={{ textAlign: "center", padding: "var(--space-6)" }}>
        <CheckIcon width={28} height={28} style={{ color: "var(--success)" }} />
        <p className="text-heading" style={{ marginTop: "var(--space-2)" }}>
          Atomic win.
        </p>
      </div>
    );
  }

  if (!action.habit) {
    return (
      <div className="card section" style={{ textAlign: "center", padding: "var(--space-5)" }}>
        <p className="text-body text-muted">{action.message}</p>
      </div>
    );
  }

  function handleStart() {
    logHabit(action.habit.id, todayISO(), { status: "done", size: action.size, time: null, reason: null });
    setJustDone(true);
  }

  return (
    <div className="card section" style={{ background: "var(--accent)", color: "var(--accent-contrast)", border: "none" }}>
      <div className="row" style={{ marginBottom: "var(--space-2)" }}>
        <BoltIcon width={16} height={16} />
        <span className="text-micro" style={{ color: "rgba(255,255,255,0.85)" }}>
          Do this now
        </span>
      </div>
      <p className="text-title" style={{ marginBottom: 4 }}>
        {action.sizeLabel || action.habit.name}
      </p>
      <p className="text-small" style={{ color: "rgba(255,255,255,0.85)", marginBottom: "var(--space-4)" }}>
        {action.reason}
      </p>
      <button
        className="btn btn-block"
        style={{ background: "#fff", color: "var(--accent-strong)" }}
        onClick={handleStart}
      >
        Start
      </button>
    </div>
  );
}
