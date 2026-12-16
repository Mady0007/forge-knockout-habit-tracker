// A cheap pre-filter for clearly explicit messages. The model also flags
// sexual content; this just guarantees the obvious cases never reach it.
const EXPLICIT = [
  /\bsex(t|ting|ual|ually)?\b/i,
  /\bnudes?\b|\bnaked\b|\bnsfw\b/i,
  /\bboobs?\b|\btits?\b|\btitties\b|\bbooty\b|\bass\b/i,
  /\bdick\b|\bcock\b|\bpussy\b|\bpenis\b|\bvagina\b/i,
  /\bhorny\b|\bkinky\b|\borgasm|\bcum\b|\bblow ?job\b/i,
  /\bf+u+c+k+(ing)?\s+(you|u|me|her)\b/i,
  /\bhook\s?-?up\b|\bsleep with\b|\b(take|get) you (to|in) bed\b|\bclothes off\b/i,
];

export const isExplicit = (text) => EXPLICIT.some((re) => re.test(text));

export function deflection() {
  const lines = [
    "wow. no. that's not okay — i'm done here.",
    "yeah, that's gross. i'm leaving.",
    "excuse me?? absolutely not. bye.",
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}
