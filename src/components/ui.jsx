import { useEffect, useRef, useState } from "react";
import { LIVES, REPLY_SECONDS, tierFor } from "../lib/game.js";

export function Logo({ small }) {
  return (
    <span className={`logo${small ? " logo--small" : ""}`}>
      rizz<span className="logo__dot">.</span>com
    </span>
  );
}

export function Hearts({ lives }) {
  return (
    <span className="hearts" aria-label={`${lives} of ${LIVES} lives left`}>
      {Array.from({ length: LIVES }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={`heart${i < lives ? "" : " heart--lost"}`} aria-hidden="true">
          <path d="M12 21s-8-5.2-8-11.2A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 8 2.8C20 15.8 12 21 12 21z" />
        </svg>
      ))}
    </span>
  );
}

export function TierBadge({ rating, size = "md" }) {
  const tier = tierFor(rating);
  return (
    <span className={`tier tier--${size}`} style={{ "--tier": tier.color }}>
      {tier.name}
    </span>
  );
}

export function InterestMeter({ value, delta }) {
  const mood = value >= 65 ? "warm" : value >= 35 ? "neutral" : "cold";
  return (
    <div className={`meter meter--${mood}`} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label="Her interest">
      <div className="meter__label">
        <span>Interest</span>
        <span className="meter__value">
          {value}
          {delta ? (
            <em key={`${value}-${delta}`} className={`meter__delta ${delta > 0 ? "up" : "down"}`}>
              {delta > 0 ? `+${delta}` : delta}
            </em>
          ) : null}
        </span>
      </div>
      <div className="meter__track">
        <div className="meter__fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function TimerRing({ seconds, paused }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, seconds) / REPLY_SECONDS;
  return (
    <div className={`timer${seconds <= 10 && !paused ? " timer--low" : ""}${paused ? " timer--paused" : ""}`} aria-label={`${seconds} seconds to reply`}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r={r} className="timer__bg" />
        <circle cx="20" cy="20" r={r} className="timer__fg" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />
      </svg>
      <span>{Math.max(0, seconds)}</span>
    </div>
  );
}

export function useCountUp(from, to, ms = 1200, delay = 300) {
  const [v, setV] = useState(from);
  const raf = useRef();
  useEffect(() => {
    let start;
    const t = setTimeout(() => {
      const step = (now) => {
        start ??= now;
        const p = Math.min(1, (now - start) / ms);
        const eased = 1 - (1 - p) ** 3;
        setV(Math.round(from + (to - from) * eased));
        if (p < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf.current);
    };
  }, [from, to, ms, delay]);
  return v;
}

export function Bubble({ m, name }) {
  if (m.from === "system") return <div className="sys">{m.text}</div>;
  return (
    <div className={`bubble bubble--${m.from}${m.signal ? ` sig--${m.signal}` : ""}`}>
      {m.from === "her" && <span className="bubble__who">{name}</span>}
      <p>{m.text}</p>
      {m.delta != null && m.from === "player" && (
        <span className={`bubble__delta ${m.delta > 0 ? "up" : m.delta < 0 ? "down" : ""}`}>
          {m.delta > 0 ? `+${m.delta}` : m.delta} interest
        </span>
      )}
    </div>
  );
}
