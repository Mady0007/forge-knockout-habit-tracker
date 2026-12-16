import { START_RATING } from "./game.js";

const KEY = "rizz:profile";

const DEFAULT = {
  rating: START_RATING,
  best: START_RATING,
  confirmed18: false,
  match: "any",
  rounds: 0,
  wins: 0,
  recentNames: [],
};

export function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved ? { ...DEFAULT, ...saved } : { ...DEFAULT };
  } catch {
    return { ...DEFAULT };
  }
}

export function saveProfile(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // storage unavailable (private mode); the session still works
  }
}
