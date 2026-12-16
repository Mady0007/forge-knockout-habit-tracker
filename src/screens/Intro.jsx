import { Hearts } from "../components/ui.jsx";
import { LEVELS } from "../lib/game.js";

export default function Intro({ scenario, mode, lives, onBegin, onBack }) {
  const c = scenario.character;
  const level = LEVELS.find((l) => l.id === scenario.level);
  return (
    <main className="screen intro">
      <header className="topbar">
        <button className="btn btn--icon" onClick={onBack} aria-label="Back to lobby">←</button>
        <span className="pill">
          L{level.id} {level.name} · {mode === "ranked" ? "Ranked" : "Practice"}
        </span>
        <Hearts lives={lives} />
      </header>

      <section className="scene">
        <span className="muted small">{scenario.location}</span>
        <p className="scene__text">{scenario.setting}</p>
      </section>

      <section className="card who">
        <div className="who__head">
          <span className="initial">{c.name[0]}</span>
          <div>
            <b>{c.name}, {c.age}</b>
            <span className="muted small">Mood: {c.mood}</span>
          </div>
        </div>
        <p className="muted">{c.personality}</p>
      </section>

      <section className="card goal">
        <p>{scenario.goal}</p>
        <div className="diff" aria-label={`Difficulty ${scenario.difficulty} of 10`}>
          <span className="muted small">Difficulty</span>
          <span className="diff__bars">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} className={i < scenario.difficulty ? "on" : ""} />
            ))}
          </span>
          <b>{scenario.difficulty}/10</b>
        </div>
      </section>

      <div className="start-bar">
        <button className="btn btn--primary btn--block" onClick={onBegin}>
          Start chatting
        </button>
        <p className="muted small center">You send the first message. Your reply timer starts when the chat opens.</p>
      </div>
    </main>
  );
}
