import { useAtomic } from "../../store/AtomicContext.jsx";

// A single quiet acknowledgement when the user crosses a level threshold —
// no confetti, no popup, just a dismissible line consistent with the rest
// of ATOMIC's restrained tone.
export default function LevelUpBanner() {
  const { justLeveledUp, levelInfo, acknowledgeLevelUp } = useAtomic();
  if (!justLeveledUp) return null;

  return (
    <div className="level-up-banner">
      <span>
        You've reached <strong>{levelInfo.name}</strong> — {levelInfo.points} atomic points.
      </span>
      <button className="btn btn-sm" style={{ background: "#fff", color: "var(--accent-strong)" }} onClick={acknowledgeLevelUp}>
        Nice
      </button>
    </div>
  );
}
