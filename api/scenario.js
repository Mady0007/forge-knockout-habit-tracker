import { generateJSON, hasKey } from "./_lib/gemini.js";
import { LOCATIONS, SCENARIO_SYSTEM, scenarioSchema } from "./_lib/prompts.js";
import { mockScenario } from "./_lib/mock.js";
import { cleanScenario, int, postOnly, str } from "./_lib/util.js";

const RANGES = { 1: [1, 3], 2: [4, 6], 3: [7, 10] };
const INTEREST = { 1: [45, 60], 2: [35, 50], 3: [25, 40] };

export default async function handler(req, res) {
  const body = postOnly(req, res);
  if (!body) return;
  const level = int(body.level, 1, 3, 1);
  const want = ["woman", "man"].includes(body.match) ? body.match : Math.random() < 0.5 ? "woman" : "man";
  const avoid = Array.isArray(body.avoidNames) ? body.avoidNames.slice(0, 10).map((n) => str(n, 30)) : [];

  let raw;
  let demo = false;
  if (!hasKey()) {
    raw = mockScenario(level, want, avoid);
    demo = true;
  } else {
    const spot = LOCATIONS[level][Math.floor(Math.random() * LOCATIONS[level].length)];
    const prompt = `Create a level ${level} scenario. The character is a ${want}. Setting idea: ${spot}.${avoid.length ? ` Do not use these names: ${avoid.join(", ")}.` : ""}`;
    try {
      raw = await generateJSON({ system: SCENARIO_SYSTEM, prompt, schema: scenarioSchema, temperature: 1.1 });
    } catch (err) {
      console.error("scenario:", err);
      return res.status(502).json({ error: "Couldn't set the scene. Try again." });
    }
  }

  const sc = cleanScenario({ ...raw, level, character: { ...raw.character, gender: want } });
  const [lo, hi] = RANGES[level];
  sc.difficulty = Math.min(hi, Math.max(lo, sc.difficulty));
  sc.character.age = Math.max(21, sc.character.age);
  if (level !== 3) sc.twist = "";
  const [ilo, ihi] = INTEREST[level];
  sc.opening_interest = int(raw.opening_interest, ilo, ihi, Math.round((ilo + ihi) / 2));

  res.status(200).json({ scenario: sc, demo });
}
