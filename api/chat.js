import { BlockedError, generateJSON, hasKey } from "./_lib/gemini.js";
import { characterPrompt, characterSchema, characterSystem } from "./_lib/prompts.js";
import { mockChat } from "./_lib/mock.js";
import { deflection, isExplicit } from "./_lib/safety.js";
import { FLAGS, MAX_CHARS, MAX_TURNS, cleanScenario, cleanTranscript, formatTranscript, int, postOnly, str } from "./_lib/util.js";

const sexualExit = () => ({
  reply: deflection(),
  interest_delta: -40,
  signal: "uncomfortable",
  flag: "sexual",
  goal_achieved: false,
  ends_chat: true,
});

export default async function handler(req, res) {
  const body = postOnly(req, res);
  if (!body) return;

  const message = str(body.message, MAX_CHARS).trim();
  if (!message) return res.status(400).json({ error: "Message is empty." });

  const sc = cleanScenario(body.scenario);
  const transcript = cleanTranscript(body.transcript);
  const ctx = {
    interest: int(body.interest, 0, 100, 50),
    turn: int(body.turn, 1, MAX_TURNS, 1),
    maxTurns: MAX_TURNS,
  };

  if (isExplicit(message)) return res.status(200).json(sexualExit());

  let out;
  let demo = false;
  if (!hasKey()) {
    out = mockChat(sc, transcript, message, ctx);
    demo = true;
  } else {
    try {
      out = await generateJSON({
        system: characterSystem(sc),
        prompt: characterPrompt(sc, formatTranscript(transcript, sc.character.name), message, ctx),
        schema: characterSchema,
        temperature: 0.9,
        maxOutputTokens: 400,
      });
    } catch (err) {
      if (err instanceof BlockedError) return res.status(200).json(sexualExit());
      console.error("chat:", err);
      return res.status(502).json({ error: `${sc.character.name} didn't reply. Try sending again.` });
    }
  }

  const flag = FLAGS.includes(out.flag) ? out.flag : "none";
  const result = {
    reply: str(out.reply, 400) || "…",
    interest_delta: int(out.interest_delta, -40, 15, 0),
    signal: ["warm", "neutral", "uncomfortable"].includes(out.signal) ? out.signal : "neutral",
    flag,
    goal_achieved: Boolean(out.goal_achieved) && flag === "none",
    ends_chat: Boolean(out.ends_chat) || flag !== "none",
    demo,
  };
  if (flag !== "none") {
    result.interest_delta = Math.min(result.interest_delta, -25);
    result.signal = "uncomfortable";
  }
  res.status(200).json(result);
}
