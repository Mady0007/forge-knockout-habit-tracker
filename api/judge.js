import { BlockedError, generateJSON, hasKey } from "./_lib/gemini.js";
import { JUDGE_SYSTEM, judgePrompt, judgeSchema } from "./_lib/prompts.js";
import { mockJudge } from "./_lib/mock.js";
import { FLAGS, cleanScenario, cleanTranscript, formatTranscript, int, postOnly, str } from "./_lib/util.js";

const END_NOTES = {
  goal: "They agreed to the goal.",
  turns: "The player ran out of messages.",
  interest: "Their interest dropped to zero and they left.",
  left: "They left the conversation.",
  flag: "They ended the chat because the player crossed a boundary.",
  quit: "The player walked away.",
};

const CATS = ["confidence", "humor", "respect", "originality", "reading_signals"];

export default async function handler(req, res) {
  const body = postOnly(req, res);
  if (!body) return;

  const sc = cleanScenario(body.scenario);
  const transcript = cleanTranscript(body.transcript);
  const chatFlag = FLAGS.includes(body.flag) ? body.flag : "none";
  const goal = Boolean(body.goal);
  const endNote = END_NOTES[body.endReason] || "The chat ended.";

  let out;
  let demo = false;
  if (!hasKey()) {
    out = mockJudge(sc, transcript, { flag: chatFlag, goal });
    demo = true;
  } else {
    try {
      out = await generateJSON({
        system: JUDGE_SYSTEM,
        prompt: judgePrompt(sc, formatTranscript(transcript, sc.character.name), endNote),
        schema: judgeSchema,
        temperature: 0.3,
      });
    } catch (err) {
      if (err instanceof BlockedError) {
        out = mockJudge(sc, transcript, { flag: "sexual", goal: false });
      } else {
        console.error("judge:", err);
        return res.status(502).json({ error: "The judge is stuck. Try again." });
      }
    }
  }

  const categories = Object.fromEntries(CATS.map((k) => [k, int(out.categories?.[k], 0, 100, 50)]));
  let flag = ["none", "sexual", "boundary"].includes(out.flag) ? out.flag : "none";
  // A boundary the character already flagged always sticks.
  if (chatFlag === "sexual") flag = "sexual";
  else if (chatFlag !== "none" && flag === "none") flag = "boundary";

  let score = int(out.score, 0, 100, 40);
  if (flag === "sexual") score = Math.min(score, 10);
  else if (flag === "boundary") score = Math.min(score, 25);

  res.status(200).json({
    score,
    categories,
    best_message: flag === "none" ? str(out.best_message, 300) : "",
    worst_message: str(out.worst_message, 300),
    feedback: str(out.feedback, 600),
    goal_achieved: (Boolean(out.goal_achieved) || goal) && flag === "none",
    flag,
    demo,
  });
}
