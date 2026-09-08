import { useState } from "react";
import { useAtomic } from "../store/AtomicContext.jsx";
import ChallengeCard from "../components/challenges/ChallengeCard.jsx";
import ChallengeForm from "../components/challenges/ChallengeForm.jsx";
import { PlusIcon, FlagIcon } from "../components/icons.jsx";

export default function ChallengesPage() {
  const { challenges } = useAtomic();
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <div className="row-between section">
        <h1 className="text-title">Challenges</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
          <PlusIcon width={16} height={16} /> New
        </button>
      </div>

      {challenges.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FlagIcon width={28} height={28} style={{ color: "var(--text-faint)" }} />
          </div>
          <p className="text-body">No challenges yet</p>
          <p className="text-small">Start a short challenge and invite a friend to join.</p>
        </div>
      ) : (
        <div className="stack">
          {challenges.map((c) => (
            <ChallengeCard key={c.id} challenge={c} />
          ))}
        </div>
      )}

      {showForm && <ChallengeForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
