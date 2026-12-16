import { useEffect, useState } from "react";
import { Bubble, Hearts, TierBadge, useCountUp } from "../components/ui.jsx";

const CAT_LABELS = {
  confidence: "Confidence",
  humor: "Humor",
  respect: "Respect",
  originality: "Originality",
  reading_signals: "Reading signals",
};

function Replay({ messages, name, onClose }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (shown >= messages.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 300 : 900);
    return () => clearTimeout(t);
  }, [shown, messages.length]);

  return (
    <div className="replay" role="dialog" aria-label="Transcript replay">
      <div className="replay__head">
        <b>Replay</b>
        <div>
          {shown < messages.length && (
            <button className="btn btn--chip" onClick={() => setShown(messages.length)}>
              Skip
            </button>
          )}
          <button className="btn btn--chip" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
      <div className="replay__list">
        {messages.slice(0, shown).map((m) => (
          <Bubble key={m.id} m={m} name={name} />
        ))}
      </div>
    </div>
  );
}

export default function Result({ result, scenario, mode, lives, onNext, onLobby, onGameOver }) {
  const { outcome, judge, change, ratingBefore, ratingAfter, chat, lostLife } = result;
  const shownRating = useCountUp(ratingBefore, ratingAfter);
  const shownDelta = useCountUp(0, change.total, 1000, 200);
  const shownScore = useCountUp(0, judge.score, 900, 100);
  const [bars, setBars] = useState(false);
  const [replay, setReplay] = useState(false);
  const gameOver = lives <= 0;

  useEffect(() => {
    const t = setTimeout(() => setBars(true), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="screen result">
      <header className="topbar">
        <span className="pill">{scenario.character.name} · {scenario.location}</span>
        <Hearts lives={lives} />
      </header>

      <section className={`verdict ${outcome.won ? "verdict--win" : "verdict--loss"}${outcome.flagged ? " verdict--flag" : ""}`}>
        <h1>{outcome.won ? "You've got rizz." : outcome.flagged ? "Boundary crossed." : "Fumbled it."}</h1>
        <p>{outcome.reason}{lostLife ? " −1 heart." : ""}</p>
        <div className="verdict__score">
          <span className="muted small">Judge</span>
          <b>{shownScore}</b>
          <span className="muted small">/100</span>
        </div>
      </section>

      <section className="rating-card rating-card--result">
        {mode === "ranked" ? (
          <>
            <div className={`delta ${change.total >= 0 ? "up" : "down"}`}>
              {shownDelta >= 0 ? "+" : ""}
              {shownDelta}
            </div>
            <div className="rating-card__num">{shownRating}</div>
            <TierBadge rating={shownRating} />
            {change.streakBonus > 0 && <p className="small streak">🔥 Streak bonus +{change.streakBonus}</p>}
          </>
        ) : (
          <>
            <div className="rating-card__num">{ratingBefore}</div>
            <p className="muted small">Practice round, so your score doesn't change.</p>
          </>
        )}
      </section>

      <section className="card">
        <h2>Breakdown</h2>
        <div className="cats">
          {Object.entries(judge.categories).map(([k, v]) => (
            <div key={k} className="cat">
              <span>{CAT_LABELS[k]}</span>
              <div className="cat__track">
                <div className="cat__fill" style={{ width: bars ? `${v}%` : 0 }} />
              </div>
              <b>{v}</b>
            </div>
          ))}
        </div>
      </section>

      {(judge.best_message || judge.worst_message) && (
        <section className="card quotes">
          {judge.best_message && (
            <div className="quote quote--best">
              <span className="small">Best line</span>
              <p>"{judge.best_message}"</p>
            </div>
          )}
          {judge.worst_message && judge.worst_message !== judge.best_message && (
            <div className="quote quote--worst">
              <span className="small">Worst line</span>
              <p>"{judge.worst_message}"</p>
            </div>
          )}
        </section>
      )}

      <section className="card coach">
        <h2>Coach says</h2>
        <p>{judge.feedback}</p>
      </section>

      <div className="start-bar">
        {gameOver ? (
          <button className="btn btn--primary btn--block" onClick={onGameOver}>
            See final score
          </button>
        ) : (
          <button className="btn btn--primary btn--block" onClick={onNext}>
            Next scenario
          </button>
        )}
        <div className="btn-row">
          <button className="btn btn--ghost" onClick={() => setReplay(true)}>
            Replay chat
          </button>
          {!gameOver && (
            <button className="btn btn--ghost" onClick={onLobby}>
              Lobby
            </button>
          )}
        </div>
      </div>

      {replay && <Replay messages={chat.messages} name={scenario.character.name} onClose={() => setReplay(false)} />}
    </main>
  );
}
