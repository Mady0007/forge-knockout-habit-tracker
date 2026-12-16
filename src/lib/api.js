async function post(path, body) {
  let res;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("You're offline. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Something went wrong (${res.status}).`);
  return data;
}

const strip = (messages) => messages.map(({ from, text }) => ({ from, text }));

export const api = {
  scenario: (level, match, avoidNames) => post("/api/scenario", { level, match, avoidNames }),
  chat: ({ scenario, messages, message, interest, turn }) =>
    post("/api/chat", { scenario, transcript: strip(messages), message, interest, turn }),
  judge: ({ scenario, chat }) =>
    post("/api/judge", {
      scenario,
      transcript: strip(chat.messages),
      flag: chat.flag,
      goal: chat.goal,
      endReason: chat.endReason,
    }),
};
