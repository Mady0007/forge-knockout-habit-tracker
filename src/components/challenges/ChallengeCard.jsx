import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { todayISO, addDays, daysBetween } from "../../lib/dates.js";
import ProgressRing from "../primitives/ProgressRing.jsx";
import { TrashIcon } from "../icons.jsx";

export default function ChallengeCard({ challenge }) {
  const { logChallengeProgress, addChallengeParticipant, deleteChallenge } = useAtomic();
  const [newName, setNewName] = useState("");
  const today = todayISO();
  const elapsed = daysBetween(challenge.startDate, today) + 1;
  const endDate = addDays(challenge.startDate, challenge.durationDays - 1);
  const isOver = today > endDate;

  const ranked = [...challenge.participants]
    .map((p) => ({ ...p, count: p.entries.length, rate: Math.min(1, p.entries.length / challenge.targetCount) }))
    .sort((a, b) => b.count - a.count);
  const winner = isOver && ranked.length > 1 ? ranked[0] : null;

  function addParticipant() {
    if (!newName.trim()) return;
    addChallengeParticipant(challenge.id, newName.trim());
    setNewName("");
  }

  return (
    <div className="card">
      <div className="row-between" style={{ marginBottom: "var(--space-2)" }}>
        <div>
          <p className="text-body" style={{ fontWeight: 600 }}>
            {challenge.title}
          </p>
          <p className="text-small text-muted">
            Day {Math.min(elapsed, challenge.durationDays)} of {challenge.durationDays} · target {challenge.targetCount}x
          </p>
        </div>
        <button className="icon-btn" onClick={() => deleteChallenge(challenge.id)} aria-label="Delete challenge">
          <TrashIcon width={16} height={16} />
        </button>
      </div>

      <div className="stack">
        {ranked.map((p) => (
          <div key={p.name} className="row-between">
            <div className="row">
              <ProgressRing value={p.rate} size={36} stroke={4}>
                <span className="text-micro" style={{ fontSize: "0.58rem" }}>
                  {p.count}
                </span>
              </ProgressRing>
              <span className="text-small">
                {p.name}
                {winner?.name === p.name && " 🏆"}
              </span>
            </div>
            {p.name === "You" && !isOver && (
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => logChallengeProgress(challenge.id, "You", today)}
              >
                {p.entries.includes(today) ? "Logged today" : "Log today"}
              </button>
            )}
          </div>
        ))}
      </div>

      {!isOver && (
        <div className="row" style={{ marginTop: "var(--space-3)" }}>
          <input type="text" placeholder="Add a friend by name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <button className="btn btn-sm btn-secondary" onClick={addParticipant}>
            Add
          </button>
        </div>
      )}

      <p className="text-small text-faint" style={{ marginTop: "var(--space-3)" }}>
        Friends log their own progress on this device — ATOMIC has no server accounts yet, so this works best shared or over a quick message.
      </p>
    </div>
  );
}
