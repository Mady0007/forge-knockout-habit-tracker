// Game rules: constants, Elo math, tiers, outcomes and the wingman hint.

export const START_RATING = 800;
export const LIVES = 3;
export const MAX_TURNS = 6;
export const MAX_CHARS = 300;
export const REPLY_SECONDS = 45;
export const SILENCE_PENALTY = 12;
export const WIN_SCORE = 60;
const K = 32;

export const TIERS = [
  { name: "Awkward", min: -Infinity, color: "#8b8794" },
  { name: "Rookie", min: 700, color: "#6fb5ff" },
  { name: "Smooth", min: 850, color: "#4fd1a5" },
  { name: "Charmer", min: 1000, color: "#ffc247" },
  { name: "Rizzler", min: 1150, color: "#ff8a3d" },
  { name: "Rizz God", min: 1300, color: "#ff3d7f" },
];

export const LEVELS = [
  { id: 1, name: "Everyday", blurb: "Gym, café, bookstore. They're open — don't fumble it.", unlock: 0 },
  { id: 2, name: "Social", blurb: "Parties, nights out, mixed signals.", unlock: 875 },
  { id: 3, name: "Curveball", blurb: "They're guarded, and something changes mid-chat.", unlock: 975 },
];

export const MATCHES = [
  { id: "woman", label: "Girls" },
  { id: "man", label: "Guys" },
  { id: "any", label: "Either" },
];

export function pronouns(scenario) {
  return scenario.character.gender === "man"
    ? { they: "he", them: "him", their: "his", They: "He", Their: "His" }
    : { they: "she", them: "her", their: "her", They: "She", Their: "Her" };
}

export const tierFor = (rating) => [...TIERS].reverse().find((t) => rating >= t.min);

export function nextTier(rating) {
  return TIERS.find((t) => t.min > rating) || null;
}

// Levels unlock by peak rating so a bad night doesn't lock you out again.
export const isUnlocked = (level, best) => best >= level.unlock;

// Each scenario is an "opponent" whose rating scales with difficulty.
export const opponentRating = (difficulty) => 600 + difficulty * 100;

export function decideOutcome({ chat, judge }) {
  const flagged = chat.flag !== "none" || judge.flag !== "none";
  if (flagged) {
    const sexual = chat.flag === "sexual" || judge.flag === "sexual";
    return { won: false, flagged: true, reason: sexual ? "Sexual or crude message — instant loss." : "Crossed a boundary — instant loss." };
  }
  if (chat.endReason === "quit") return { won: false, flagged: false, reason: "You walked away." };
  if (chat.interest <= 0) return { won: false, flagged: false, reason: "Their interest hit zero." };
  if (chat.goal || judge.goal_achieved) return { won: true, flagged: false, reason: "Goal achieved." };
  if (judge.score >= WIN_SCORE) return { won: true, flagged: false, reason: `Judge score ${WIN_SCORE}+.` };
  if (chat.endReason === "left") return { won: false, flagged: false, reason: "They left the conversation." };
  return { won: false, flagged: false, reason: "Out of messages without closing." };
}

export function ratingChange({ rating, difficulty, outcome, score, streak }) {
  const expected = 1 / (1 + 10 ** ((opponentRating(difficulty) - rating) / 400));
  // A win scores 0.8–1.0 depending on how well it went; a loss 0–0.3.
  const actual = outcome.won ? 0.5 + score / 200 : Math.min(0.3, score / 200);
  let base = Math.round(K * (actual - expected));
  if (outcome.won) base = Math.max(base, 4);
  if (outcome.flagged) base = Math.min(base, 0) - 30;
  const streakBonus = outcome.won && streak >= 2 ? Math.min(10, (streak - 1) * 2) : 0;
  return { base, streakBonus, total: base + streakBonus };
}

export function wingmanHint(scenario, messages, interest, lastSignal) {
  const c = scenario.character;
  const p = pronouns(scenario);
  const turns = messages.filter((m) => m.from === "player").length;
  const like = c.likes[turns % c.likes.length] || "the moment you're both in";
  if (turns === 0) {
    return `Open with a light observation about what's happening right now at the ${scenario.location.toLowerCase()}, then hand ${p.them} an easy question. Skip compliments on looks.`;
  }
  if (lastSignal === "uncomfortable") {
    return `${p.They} cooled off. Don't double down — lighten up, own it with a bit of self-aware humor, and steer back to something ${p.they} said.`;
  }
  if (interest >= 62 && turns >= 2) {
    return `${p.They}'s warm. Make a relaxed, specific ask that fits the goal — and give ${p.them} an easy out so there's zero pressure.`;
  }
  return `${p.They} responds well to: ${like.toLowerCase()}. Lean into that with a curious question or a quick, specific take — then pass the ball back.`;
}
