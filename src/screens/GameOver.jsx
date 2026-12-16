import { Logo, TierBadge } from "../components/ui.jsx";

export default function GameOver({ profile, session, onPlayAgain, onHome }) {
  const change = profile.rating - session.startRating;
  return (
    <main className="screen gameover">
      <Logo />
      <h1>Game over</h1>
      <p className="lede">Out of hearts. Even Rizz Gods have off nights.</p>

      <section className="rating-card">
        <span className="muted small">Final Rizz Score</span>
        <div className="rating-card__num">{profile.rating}</div>
        <TierBadge rating={profile.rating} size="lg" />
        <p className={`small ${change >= 0 ? "up" : "down"}`}>
          {change >= 0 ? "+" : ""}
          {change} this session · {session.wins}/{session.rounds} rounds won
        </p>
        <p className="muted small">Best ever: {profile.best}</p>
      </section>

      <div className="start-bar">
        <button className="btn btn--primary btn--block" onClick={onPlayAgain}>
          Play again
        </button>
        <button className="btn btn--ghost btn--block" onClick={onHome}>
          Home
        </button>
      </div>
    </main>
  );
}
