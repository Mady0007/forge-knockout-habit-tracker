import { useState } from "react";
import { Logo } from "../components/ui.jsx";
import { LIVES, MAX_CHARS, MAX_TURNS, REPLY_SECONDS, START_RATING, TIERS, WIN_SCORE } from "../lib/game.js";

export default function Welcome({ confirmed, onStart }) {
  const [ok, setOk] = useState(confirmed);

  return (
    <main className="screen welcome">
      <header className="hero">
        <Logo />
        <h1>
          The chess.com
          <br />
          <span className="grad">for rizz.</span>
        </h1>
        <p className="stereo">
          Break the stereotype. <span className="grad">Girls have rizz too.</span>
        </p>
        <p className="lede">
          Rizz isn't just a guy thing. Pick who you want to talk to, a guy or a girl, and text your way through a real-life situation. Be charming and your Rizz Score climbs. Be weird and it tanks.
        </p>
      </header>

      <section className="card">
        <h2>How a round works</h2>
        <ol className="steps">
          <li>You get a scene, who you're talking to, and a goal, such as getting their number.</li>
          <li>You get up to <b>{MAX_TURNS} messages</b> of {MAX_CHARS} characters each, and <b>{REPLY_SECONDS}s</b> per reply. If you stall, there's an awkward silence.</li>
          <li>Their <b>interest meter</b> (0–100) moves after every message.</li>
          <li>An AI judge scores the whole chat. You win if you reach the goal or score <b>{WIN_SCORE}+</b>.</li>
        </ol>
      </section>

      <section className="card">
        <h2>Scoring</h2>
        <p>
          Your Rizz Score starts at <b>{START_RATING}</b> and moves like chess Elo. Harder scenarios are worth more, a win streak adds a bonus, and <b>Practice</b> mode never changes your score.
        </p>
        <div className="tier-row">
          {TIERS.map((t) => (
            <span key={t.name} className="tier tier--sm" style={{ "--tier": t.color }}>
              {t.name}
            </span>
          ))}
        </div>
        <p className="muted">You have {LIVES} hearts per session, and a lost round costs one. You also get one Wingman hint per session.</p>
      </section>

      <section className="card card--rules">
        <h2>House rules</h2>
        <ul className="rules">
          <li>Be playful, witty, confident and respectful.</li>
          <li><b>No sexual or crude messages, ever.</b> They'll leave, your score drops hard and you lose a heart.</li>
          <li>Pushing after a "no", insulting or pressuring them also tanks your score.</li>
          <li>All characters are fictional adults.</li>
        </ul>
      </section>

      <section className="card">
        <h2>Controls</h2>
        <p className="muted">
          Type your message and tap <b>Send</b> (or press Enter). Tap <b>Wingman</b> for a hint, or <b>End</b> to walk away, which counts as a loss.
        </p>
      </section>

      <div className="start-bar">
        <label className="check">
          <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
          <span>I'm 18 or older and I'll keep it respectful.</span>
        </label>
        <button className="btn btn--primary btn--block" disabled={!ok} onClick={onStart}>
          Let's go
        </button>
      </div>
    </main>
  );
}
