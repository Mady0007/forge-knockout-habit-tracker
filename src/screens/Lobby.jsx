import { Hearts, Logo, TierBadge } from "../components/ui.jsx";
import { LEVELS, MATCHES, isUnlocked, nextTier } from "../lib/game.js";

export default function Lobby({ profile, session, mode, level, onMode, onMatch, onLevel, onPlay, onRules }) {
  const next = nextTier(profile.rating);

  return (
    <main className="screen lobby">
      <header className="topbar">
        <Logo small />
        <Hearts lives={session.lives} />
      </header>

      <section className="rating-card">
        <span className="muted small">Rizz Score</span>
        <div className="rating-card__num">{profile.rating}</div>
        <TierBadge rating={profile.rating} size="lg" />
        <p className="muted small">
          {next ? `${next.min - profile.rating} to ${next.name}` : "Top of the ladder."} · {profile.wins}/{profile.rounds} won
          {session.streak >= 2 ? ` · 🔥 ${session.streak} streak` : ""}
        </p>
      </section>

      <section>
        <h2 className="label">Mode</h2>
        <div className="seg" role="radiogroup" aria-label="Mode">
          {[
            ["ranked", "Ranked", "Score on the line"],
            ["practice", "Practice", "No score change"],
          ].map(([id, name, sub]) => (
            <button key={id} role="radio" aria-checked={mode === id} className={`seg__opt${mode === id ? " on" : ""}`} onClick={() => onMode(id)}>
              <b>{name}</b>
              <span>{sub}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="label">Chat with</h2>
        <div className="seg seg--3" role="radiogroup" aria-label="Chat with">
          {MATCHES.map((m) => (
            <button key={m.id} role="radio" aria-checked={profile.match === m.id} className={`seg__opt seg__opt--center${profile.match === m.id ? " on" : ""}`} onClick={() => onMatch(m.id)}>
              <b>{m.label}</b>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="label">Level</h2>
        <div className="levels">
          {LEVELS.map((l) => {
            const open = isUnlocked(l, profile.best);
            return (
              <button key={l.id} className={`level${level === l.id ? " on" : ""}`} disabled={!open} onClick={() => onLevel(l.id)}>
                <span className="level__num">{l.id}</span>
                <span className="level__body">
                  <b>{l.name}</b>
                  <span>{open ? l.blurb : `Unlocks at ${l.unlock} Rizz Score`}</span>
                </span>
                {!open && (
                  <svg viewBox="0 0 24 24" className="lock" aria-hidden="true">
                    <path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <div className="start-bar">
        <button className="btn btn--primary btn--block" onClick={onPlay}>
          Find a scenario
        </button>
        <button className="btn btn--ghost btn--block" onClick={onRules}>
          Rules
        </button>
      </div>
    </main>
  );
}
