import { useEffect, useState } from "react";
import { api } from "./lib/api.js";
import { LEVELS, LIVES, decideOutcome, isUnlocked, ratingChange } from "./lib/game.js";
import { loadProfile, saveProfile } from "./lib/storage.js";
import Welcome from "./screens/Welcome.jsx";
import Lobby from "./screens/Lobby.jsx";
import Intro from "./screens/Intro.jsx";
import Chat from "./screens/Chat.jsx";
import Result from "./screens/Result.jsx";
import GameOver from "./screens/GameOver.jsx";

const newSession = (rating) => ({ lives: LIVES, streak: 0, hintUsed: false, rounds: 0, wins: 0, startRating: rating });

function Loading({ text, error, onRetry, onBack }) {
  return (
    <main className="screen loading">
      {error ? (
        <>
          <p className="error">{error}</p>
          <div className="btn-row">
            <button className="btn btn--primary" onClick={onRetry}>Try again</button>
            {onBack && <button className="btn btn--ghost" onClick={onBack}>Lobby</button>}
          </div>
        </>
      ) : (
        <>
          <div className="dots" aria-hidden="true"><i /><i /><i /></div>
          <p className="muted">{text}</p>
        </>
      )}
    </main>
  );
}

export default function App() {
  const [profile, setProfile] = useState(loadProfile);
  const [session, setSession] = useState(() => newSession(profile.rating));
  const [screen, setScreen] = useState("welcome");
  const [mode, setMode] = useState("ranked");
  const [level, setLevel] = useState(() => [...LEVELS].reverse().find((l) => isUnlocked(l, profile.best)).id);
  const [scenario, setScenario] = useState(null);
  const [chat, setChat] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  async function findScenario() {
    setError("");
    setScreen("loading");
    try {
      const r = await api.scenario(level, profile.match, profile.recentNames);
      if (r.demo) setDemo(true);
      setScenario(r.scenario);
      setProfile((p) => ({ ...p, recentNames: [r.scenario.character.name, ...p.recentNames].slice(0, 8) }));
      setScreen("intro");
    } catch (err) {
      setError(err.message);
    }
  }

  async function judgeChat(c = chat) {
    setError("");
    setScreen("judging");
    try {
      const judge = await api.judge({ scenario, chat: c });
      if (judge.demo) setDemo(true);
      const outcome = decideOutcome({ chat: c, judge });
      const streak = outcome.won ? session.streak + 1 : 0;
      const ranked = mode === "ranked";
      const change = ranked
        ? ratingChange({ rating: profile.rating, difficulty: scenario.difficulty, outcome, score: judge.score, streak })
        : { base: 0, streakBonus: 0, total: 0 };
      const ratingAfter = Math.max(100, profile.rating + change.total);

      setResult({ outcome, judge, change, chat: c, ratingBefore: profile.rating, ratingAfter, lostLife: !outcome.won });
      setSession((s) => ({
        ...s,
        lives: outcome.won ? s.lives : s.lives - 1,
        streak,
        rounds: s.rounds + 1,
        wins: s.wins + (outcome.won ? 1 : 0),
      }));
      setProfile((p) => ({
        ...p,
        rating: ratingAfter,
        best: Math.max(p.best, ratingAfter),
        rounds: p.rounds + 1,
        wins: p.wins + (outcome.won ? 1 : 0),
      }));
      setScreen("result");
    } catch (err) {
      setError(err.message);
    }
  }

  function finishChat(c) {
    setChat(c);
    judgeChat(c);
  }

  function startSession() {
    setSession(newSession(profile.rating));
    setScreen("lobby");
  }

  switch (screen) {
    case "welcome":
      return (
        <Welcome
          confirmed={profile.confirmed18}
          onStart={() => {
            setProfile((p) => ({ ...p, confirmed18: true }));
            setScreen("lobby");
          }}
        />
      );
    case "lobby":
      return (
        <Lobby
          profile={profile}
          session={session}
          mode={mode}
          level={level}
          onMode={setMode}
          onMatch={(match) => setProfile((p) => ({ ...p, match }))}
          onLevel={setLevel}
          onPlay={findScenario}
          onRules={() => setScreen("welcome")}
        />
      );
    case "loading":
      return <Loading text="Setting the scene…" error={error} onRetry={findScenario} onBack={() => setScreen("lobby")} />;
    case "intro":
      return <Intro scenario={scenario} mode={mode} lives={session.lives} onBegin={() => setScreen("chat")} onBack={() => setScreen("lobby")} />;
    case "chat":
      return (
        <>
          {demo && <DemoBanner />}
          <Chat
            key={scenario.setting}
            scenario={scenario}
            lives={session.lives}
            hintAvailable={!session.hintUsed}
            onUseHint={() => setSession((s) => ({ ...s, hintUsed: true }))}
            onFinish={finishChat}
            onDemo={() => setDemo(true)}
          />
        </>
      );
    case "judging":
      return <Loading text="The judge is reading your texts…" error={error} onRetry={() => judgeChat()} />;
    case "result":
      return (
        <Result
          result={result}
          scenario={scenario}
          mode={mode}
          lives={session.lives}
          onNext={findScenario}
          onLobby={() => setScreen("lobby")}
          onGameOver={() => setScreen("gameover")}
        />
      );
    case "gameover":
      return <GameOver profile={profile} session={session} onPlayAgain={startSession} onHome={() => { setSession(newSession(profile.rating)); setScreen("welcome"); }} />;
    default:
      return null;
  }
}

function DemoBanner() {
  return <div className="demo">Demo mode · set GEMINI_API_KEY for real AI</div>;
}
