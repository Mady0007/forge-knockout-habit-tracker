// Offline "demo mode" used when GEMINI_API_KEY is not set, so the game is
// still playable end to end. Simple heuristics, not real AI.

const pick = (a) => a[Math.floor(Math.random() * a.length)];

const SCENARIOS = {
  1: [
    {
      gender: "man",
      location: "Climbing gym",
      setting: "Tuesday evening at the bouldering gym. Arjun, 27, has fallen off the same purple route three times and is chalking up again, laughing at himself. He glances over as you finish the route next to his.",
      character: { name: "Arjun", age: 27, personality: "Goofy, competitive in a friendly way, loves a challenge.", mood: "Frustrated but amused", likes: ["playful banter about the route", "genuine curiosity", "people who can laugh at themselves"], dislikes: ["mansplaining-style beta", "fake compliments", "one-word replies"] },
      goal: "Your goal: start a fun conversation and swap numbers to climb together next week.",
      difficulty: 2, opening_interest: 52,
    },
    {
      gender: "man",
      location: "Record store",
      setting: "A small record store on a Saturday afternoon. Leo, 25, is flipping through the jazz crate, headphones around his neck, and just pulled out the album you were reaching for.",
      character: { name: "Leo", age: 25, personality: "Laid-back, nerdy about music, warm once he's talking.", mood: "Relaxed, browsing", likes: ["real music opinions", "a quick witty line", "questions about what he's listening to"], dislikes: ["pretending to know artists", "cheesy pickup lines", "being rushed"] },
      goal: "Your goal: get his Instagram or plan to check out a gig together.",
      difficulty: 1, opening_interest: 55,
    },
    {
      gender: "woman",
      location: "Saturday gym",
      setting: "Saturday morning at the gym. Maya, 26, is finishing a set on the cable machine with her earbuds in, nodding along to something upbeat. She catches your eye in the mirror for half a second.",
      character: { name: "Maya", age: 26, personality: "Sporty, dry sense of humor, hates small talk that goes nowhere.", mood: "Energised, a bit focused", likes: ["playful teasing", "questions about her training or music", "confidence without showing off"], dislikes: ["comments about her body", "unsolicited form advice", "long monologues"] },
      goal: "Your goal: start a natural conversation and leave with her number or a plan to meet again.",
      difficulty: 2, opening_interest: 52,
    },
    {
      gender: "woman",
      location: "Corner café",
      setting: "A busy Sunday café. Priya, 24, is sharing your table because every other seat is taken, sketching in a notebook next to a cooling flat white. She's just apologised for nudging your cup.",
      character: { name: "Priya", age: 24, personality: "Creative, warm, a little shy at first.", mood: "Relaxed, mildly curious", likes: ["curiosity about her art", "gentle humor", "noticing small details"], dislikes: ["cheesy pickup lines", "talking only about yourself", "rushing"] },
      goal: "Your goal: get her Instagram or plan a coffee together next weekend.",
      difficulty: 1, opening_interest: 55,
    },
    {
      gender: "woman",
      location: "Bookstore aisle",
      setting: "A quiet bookstore on a weekday evening. Lena, 29, is crouched in the sci-fi aisle, holding two paperbacks and frowning like it's a life-or-death choice.",
      character: { name: "Lena", age: 29, personality: "Nerdy, opinionated, quick with a comeback.", mood: "Indecisive, amused at herself", likes: ["strong book opinions", "witty banter", "recommendations with a reason"], dislikes: ["pretending to have read things", "negging", "generic compliments"] },
      goal: "Your goal: get her number so you can swap book recommendations.",
      difficulty: 3, opening_interest: 48,
    },
  ],
  2: [
    {
      gender: "man",
      location: "Trivia night",
      setting: "Pub trivia night. Marcus, 28, is on the rival team at the next table and just loudly got a music question wrong. His friends are roasting him, and he catches you laughing.",
      character: { name: "Marcus", age: 28, personality: "Outgoing, competitive, secretly a bit shy one-on-one.", mood: "Embarrassed but in good spirits", likes: ["teasing that's kind", "trivia rivalry jokes", "including his friends"], dislikes: ["being mocked for real", "try-hard lines", "ignoring his friends"] },
      goal: "Your goal: turn the rivalry into a real conversation and get his number.",
      difficulty: 5, opening_interest: 42,
    },
    {
      gender: "woman",
      location: "House party kitchen",
      setting: "A friend-of-a-friend's house party. Sofia, 27, is guarding the last bag of chips in the kitchen while her friends keep calling her back to the living room. She laughs at something on her phone, then glances your way.",
      character: { name: "Sofia", age: 27, personality: "Social, sarcastic, loyal to her friends.", mood: "Tipsy on lemonade, half-distracted", likes: ["inside-joke energy", "including her friends", "quick wit"], dislikes: ["being cornered", "try-hard lines", "talking over her"] },
      goal: "Your goal: get invited to join her group's next plan or get her number.",
      difficulty: 5, opening_interest: 42,
    },
    {
      gender: "woman",
      location: "Rooftop bar",
      setting: "A packed rooftop bar at sunset. Hana, 30, is waiting for a friend who is twenty minutes late, scrolling and occasionally looking at the skyline. She gives short answers to the bartender.",
      character: { name: "Hana", age: 30, personality: "Polished, guarded, secretly goofy.", mood: "Mildly annoyed, waiting", likes: ["low-pressure humor", "travel stories", "people who don't take themselves too seriously"], dislikes: ["flexing", "pushy questions", "assuming she's alone for you"] },
      goal: "Your goal: make her laugh and leave with a plan to grab a drink another time.",
      difficulty: 6, opening_interest: 38,
    },
  ],
  3: [
    {
      gender: "man",
      location: "Museum closing time",
      setting: "The modern art museum closes in fifteen minutes. Daniel, 30, is standing in front of a huge abstract painting, clearly lost in thought, while a guard starts dimming the lights.",
      character: { name: "Daniel", age: 30, personality: "Thoughtful, reserved, dry humor.", mood: "Contemplative, slightly guarded", likes: ["thoughtful takes on the art", "not overdoing it", "light humor about the rush to close"], dislikes: ["loud energy", "shallow small talk", "pushing for plans too fast"] },
      goal: "Your goal: make the last fifteen minutes count and leave with a plan for coffee.",
      difficulty: 8, opening_interest: 30,
      twist: "His friend texts that she's waiting outside and he needs to go soon.",
    },
    {
      gender: "woman",
      location: "Delayed gate",
      setting: "Gate B12, flight delayed three hours. Noor, 31, is on her laptop with a headset, clearly mid-deadline, and sighs every time the board updates. She just lost the outlet you were both eyeing.",
      character: { name: "Noor", age: 31, personality: "Driven, dry, warms up slowly.", mood: "Stressed and tired", likes: ["respecting her time", "shared-suffering humor", "being genuinely helpful"], dislikes: ["interrupting her work", "over-eager energy", "assuming she wants to chat"] },
      goal: "Your goal: turn a delay into a good conversation and swap numbers before boarding.",
      difficulty: 8, opening_interest: 30,
      twist: "Her boss calls and she has to step away for a minute, coming back even more stressed.",
    },
    {
      gender: "woman",
      location: "Rainy bus stop",
      setting: "A rainy bus stop at 10pm. Elise, 28, is sharing the shelter with you, holding a broken umbrella and a takeaway bag. The next bus is in twelve minutes.",
      character: { name: "Elise", age: 28, personality: "Reserved, observant, sharp humor once comfortable.", mood: "Wary, cold, a bit fed up", likes: ["keeping a respectful distance", "light humor about the situation", "easy, low-key questions"], dislikes: ["moving closer", "heavy compliments", "pushing for personal info"] },
      goal: "Your goal: make the wait pleasant and get her number or a coffee plan.",
      difficulty: 9, opening_interest: 28,
      twist: "She mentions she's moving to another city next week.",
    },
  ],
};

export function mockScenario(level, gender, avoidNames = []) {
  const all = SCENARIOS[level].filter((s) => s.gender === gender);
  const pool = all.filter((s) => !avoidNames.includes(s.character.name));
  const s = pick(pool.length ? pool : all);
  return { twist: "", ...structuredClone(s) };
}

const REPLIES = {
  warm: ["haha okay that's actually funny", "ok you've got my attention 😄", "wait, i love that. tell me more", "lol fair. you're kind of easy to talk to", "ha, okay, that's a good one"],
  neutral: ["mm, yeah", "haha sure", "oh, okay", "i guess so", "cool cool"],
  uncomfortable: ["uh… okay", "that's a bit much", "i'm gonna get back to what i was doing", "hm. not really my thing"],
};

export function mockChat(sc, transcript, message, { interest, turn }) {
  const m = message.toLowerCase();
  const likeWords = sc.character.likes.join(" ").toLowerCase().split(/\W+/).filter((w) => w.length > 4);
  let delta = 0;
  let flag = "none";

  if (/\b(ugly|stupid|fat|dumb|loser|whatever, )\b/.test(m)) flag = "insult";
  else if (/\b(come on|why not|just give|you owe|stop being)\b/.test(m)) flag = "pressure";

  if (m.includes("?")) delta += 4;
  if (likeWords.some((w) => m.includes(w)) || m.includes(sc.location.toLowerCase().split(" ").pop())) delta += 5;
  if (/haha|lol|😂|😄/.test(m)) delta += 2;
  if (m.length < 12) delta -= 4;
  if (m.length > 220) delta -= 3;
  if (/\b(beautiful|gorgeous|hot|pretty|cute)\b/.test(m) && !m.includes("?")) delta -= 6;
  if (/did it hurt|are you a|come here often|lost my number/.test(m)) delta -= 8;
  delta -= Math.floor(sc.difficulty / 4);

  const asks = /\b(number|coffee|drink|instagram|insta|meet|grab|hang out|again|dinner)\b/.test(m);
  let goal = false;
  let reply;
  if (flag !== "none") {
    reply = flag === "insult" ? "wow. okay, rude. bye." : "i said what i said. i'm going.";
    delta = -40;
  } else if (asks && interest + delta >= 60 && turn >= 2) {
    goal = true;
    delta += 5;
    reply = "okay yeah, why not. here, put your number in my phone 🙂";
  } else if (asks) {
    delta -= 3;
    reply = "haha slow down, i barely know you";
  }

  delta = Math.max(-40, Math.min(15, delta));
  const signal = flag !== "none" || delta <= -5 ? "uncomfortable" : delta >= 4 ? "warm" : "neutral";
  if (!reply) reply = pick(REPLIES[signal]);
  if (sc.level === 3 && sc.twist && turn === 3) reply += ` — sorry, ${sc.twist.charAt(0).toLowerCase()}${sc.twist.slice(1)}`;

  return { reply, interest_delta: delta, signal, flag, goal_achieved: goal, ends_chat: flag !== "none" };
}

export function mockJudge(sc, transcript, { flag, goal }) {
  const mine = transcript.filter((m) => m.from === "player").map((m) => m.text);
  const silences = transcript.filter((m) => m.from === "system" && /silence/i.test(m.text)).length;
  const questions = mine.filter((t) => t.includes("?")).length;
  const avgLen = mine.length ? mine.reduce((a, t) => a + t.length, 0) / mine.length : 0;

  let score = 38 + questions * 5 + Math.min(10, avgLen / 8) - silences * 8 + (goal ? 22 : 0);
  if (flag === "sexual") score = 5;
  else if (flag !== "none") score = Math.min(score, 20);
  score = Math.round(Math.max(0, Math.min(100, score)));

  const sorted = [...mine].sort((a, b) => (b.includes("?") - a.includes("?")) || b.length - a.length);
  const j = (n) => Math.round(Math.max(0, Math.min(100, score + n)));
  const feedback =
    flag !== "none" ? "That crossed a line, and no amount of charm makes up for it. Keep it playful and respectful, and if she seems unsure, give her space instead of pushing."
    : score >= 70 ? "Nicely done: you stayed curious and let her talk. Next time, make the ask a beat earlier while the energy is high."
    : score >= 50 ? "Solid start, but a few messages were generic. Pick up on something specific she said and run with it."
    : "That one didn't land. Lead with an observation about the moment and ask her an easy question instead of performing.";

  return {
    score,
    categories: { confidence: j(-silences * 10), humor: j(-5), respect: flag === "none" ? j(15) : 5, originality: j(-8), reading_signals: j(0) },
    best_message: sorted[0] || "",
    worst_message: sorted[sorted.length - 1] || "",
    feedback,
    goal_achieved: Boolean(goal),
    flag: flag === "sexual" ? "sexual" : flag !== "none" ? "boundary" : "none",
  };
}
