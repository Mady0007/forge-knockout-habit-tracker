export const MAX_CHARS = 300;
export const MAX_TURNS = 6;
export const FLAGS = ["none", "sexual", "pressure", "insult"];

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function int(v, lo, hi, fallback) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
}

export const str = (v, max = 400) => (typeof v === "string" ? v.slice(0, max) : "");

export function readBody(req) {
  const b = req.body;
  if (!b) return {};
  if (typeof b === "string") {
    try {
      return JSON.parse(b);
    } catch {
      return {};
    }
  }
  return b;
}

// Only POST with a JSON body is allowed. Returns the parsed body or null
// (after already sending the error response).
export function postOnly(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Use POST." });
    return null;
  }
  return readBody(req);
}

// The client round-trips the scenario, so re-validate everything we put
// into a prompt.
export function cleanScenario(s = {}) {
  const c = s.character || {};
  const list = (a) => (Array.isArray(a) ? a.slice(0, 6).map((x) => str(x, 80)).filter(Boolean) : []);
  return {
    level: int(s.level, 1, 3, 1),
    location: str(s.location, 60),
    setting: str(s.setting, 600),
    goal: str(s.goal, 200),
    difficulty: int(s.difficulty, 1, 10, 3),
    twist: str(s.twist, 240),
    character: {
      name: str(c.name, 30) || "Maya",
      gender: c.gender === "man" ? "man" : "woman",
      age: int(c.age, 18, 60, 25),
      personality: str(c.personality, 200),
      mood: str(c.mood, 120),
      likes: list(c.likes),
      dislikes: list(c.dislikes),
    },
  };
}

export function cleanTranscript(t) {
  if (!Array.isArray(t)) return [];
  return t
    .slice(-20)
    .filter((m) => m && ["player", "her", "system"].includes(m.from))
    .map((m) => ({ from: m.from, text: str(m.text, 600) }));
}

export function formatTranscript(t, name) {
  if (!t.length) return "(no messages yet)";
  return t
    .map((m) => (m.from === "player" ? `PLAYER: ${m.text}` : m.from === "her" ? `${name.toUpperCase()}: ${m.text}` : `[${m.text}]`))
    .join("\n");
}
