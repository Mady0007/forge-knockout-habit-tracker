import { useEffect, useRef, useState } from "react";
import { Bubble, Hearts, InterestMeter, TimerRing } from "../components/ui.jsx";
import { api } from "../lib/api.js";
import { MAX_CHARS, MAX_TURNS, REPLY_SECONDS, SILENCE_PENALTY, pronouns, wingmanHint } from "../lib/game.js";

let seq = 0;
const uid = () => `m${++seq}`;
const clamp = (n) => Math.max(0, Math.min(100, n));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Chat({ scenario, lives, hintAvailable, onUseHint, onFinish, onDemo }) {
  const name = scenario.character.name;
  const p = pronouns(scenario);
  const [messages, setMessages] = useState([]);
  const [interest, setInterest] = useState(scenario.opening_interest);
  const [lastDelta, setLastDelta] = useState(0);
  const [turn, setTurn] = useState(0);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [timeLeft, setTimeLeft] = useState(REPLY_SECONDS);
  const [ended, setEnded] = useState(null);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [lastSignal, setLastSignal] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const paused = typing || Boolean(ended);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    if (timeLeft <= 0 && !paused) silence();
  }, [timeLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, hint]);

  function finish(result) {
    setEnded(result.endReason);
    setTimeout(() => onFinish(result), 1600);
  }

  function nextEndReason({ flag = "none", interest: i, goal, endsChat, turn: t }) {
    if (flag !== "none") return "flag";
    if (i <= 0) return "interest";
    if (goal) return "goal";
    if (endsChat) return "left";
    if (t >= MAX_TURNS) return "turns";
    return null;
  }

  function silence() {
    const all = [...messages, { id: uid(), from: "system", text: `…awkward silence. ${name} looks back at ${p.their} phone.` }];
    const i = clamp(interest - SILENCE_PENALTY);
    const t = turn + 1;
    setMessages(all);
    setInterest(i);
    setLastDelta(-SILENCE_PENALTY);
    setTurn(t);
    setTimeLeft(REPLY_SECONDS);
    const reason = nextEndReason({ interest: i, turn: t });
    if (reason) finish({ messages: all, interest: i, flag: "none", goal: false, endReason: reason });
  }

  async function send(e) {
    e?.preventDefault();
    const text = draft.trim().slice(0, MAX_CHARS);
    if (!text || paused) return;
    const playerMsg = { id: uid(), from: "player", text };
    const before = messages;
    setMessages([...before, playerMsg]);
    setDraft("");
    setHint("");
    setError("");
    setTyping(true);

    try {
      const [r] = await Promise.all([
        api.chat({ scenario, messages: before, message: text, interest, turn: turn + 1 }),
        wait(700 + Math.random() * 600),
      ]);
      if (r.demo) onDemo();
      const i = clamp(interest + r.interest_delta);
      const t = turn + 1;
      const all = [...before, { ...playerMsg, delta: r.interest_delta }, { id: uid(), from: "her", text: r.reply, signal: r.signal }];
      setMessages(all);
      setInterest(i);
      setLastDelta(r.interest_delta);
      setLastSignal(r.signal);
      setTurn(t);
      setTyping(false);
      setTimeLeft(REPLY_SECONDS);
      const reason = nextEndReason({ flag: r.flag, interest: i, goal: r.goal_achieved, endsChat: r.ends_chat, turn: t });
      if (reason) finish({ messages: all, interest: i, flag: r.flag, goal: r.goal_achieved, endReason: reason });
      else inputRef.current?.focus();
    } catch (err) {
      setMessages(before);
      setDraft(text);
      setTyping(false);
      setError(err.message);
    }
  }

  function askWingman() {
    if (!hintAvailable || paused) return;
    onUseHint();
    setHint(wingmanHint(scenario, messages, interest, lastSignal));
  }

  function quit() {
    if (paused) return;
    if (!window.confirm("Walk away? This counts as a lost round.")) return;
    finish({ messages, interest, flag: "none", goal: false, endReason: "quit" });
  }

  const endText = {
    goal: `🎉 ${name} said yes!`,
    turns: "That's all your messages.",
    interest: `${name} has checked out.`,
    left: `${name} left.`,
    flag: `${name} ended the chat.`,
    quit: "You walked away.",
  };

  return (
    <main className="screen chat">
      <header className="chat__head">
        <div className="chat__row">
          <span className="initial initial--sm">{name[0]}</span>
          <div className="chat__who">
            <b>{name}, {scenario.character.age}</b>
            <span className="muted small">{typing ? "typing…" : scenario.location}</span>
          </div>
          <Hearts lives={lives} />
          <TimerRing seconds={timeLeft} paused={paused} />
        </div>
        <div className="chat__row chat__row--meter">
          <InterestMeter value={interest} delta={lastDelta} />
          <span className="turns" aria-label={`Message ${Math.min(turn + 1, MAX_TURNS)} of ${MAX_TURNS}`}>
            {Math.min(turn + (ended ? 0 : 1), MAX_TURNS)}/{MAX_TURNS}
          </span>
        </div>
      </header>

      <div className="chat__list" ref={listRef}>
        <div className="sys sys--goal">{scenario.goal}</div>
        {messages.map((m) => (
          <Bubble key={m.id} m={m} name={name} />
        ))}
        {typing && (
          <div className="bubble bubble--her typing" aria-label={`${name} is typing`}>
            <i />
            <i />
            <i />
          </div>
        )}
        {hint && (
          <div className="hint">
            <b>Wingman:</b> {hint}
          </div>
        )}
        {ended && <div className={`ended ended--${ended}`}>{endText[ended]} Scoring the chat…</div>}
      </div>

      <form className="composer" onSubmit={send}>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="composer__tools">
          <button type="button" className="btn btn--chip" onClick={askWingman} disabled={!hintAvailable || paused}>
            Wingman hint{hintAvailable ? "" : " (used)"}
          </button>
          <span className={`count${draft.length > MAX_CHARS - 30 ? " count--warn" : ""}`}>
            {draft.length}/{MAX_CHARS}
          </span>
          <button type="button" className="btn btn--chip btn--quiet" onClick={quit} disabled={paused}>
            End
          </button>
        </div>
        <div className="composer__row">
          <textarea
            ref={inputRef}
            value={draft}
            maxLength={MAX_CHARS}
            rows={1}
            placeholder={ended ? "Chat over" : `Message ${name}…`}
            disabled={Boolean(ended)}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e);
            }}
          />
          <button className="btn btn--send" disabled={!draft.trim() || paused} aria-label="Send">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" />
            </svg>
          </button>
        </div>
      </form>
    </main>
  );
}
