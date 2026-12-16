# Rizz.com

The chess.com for rizz. A mobile-first, text-only game: you get a real-life scenario, chat with a fictional adult woman, and an AI judge moves your Elo-style Rizz Score.

## Stack

- React + Vite front end (`src/`)
- Vercel serverless functions (`api/`) for the three AI calls: scenario generator, character roleplay, judge
- Gemini Flash via OpenRouter (`OPENROUTER_API_KEY`) or directly via Google (`GEMINI_API_KEY`). Keys stay server-side.
- Without a key the game runs in an offline demo mode with canned replies.

## Run locally

```
cp .env.example .env.local   # add your key
npm install
npm run dev
```

`npm run dev` serves the `/api` functions inside Vite, so no Vercel CLI is needed.

## Deploy

Live at https://rizz-com.vercel.app. Push to `master` to deploy. Vercel builds with the Vite preset and deploys `api/*.js` as functions. Set `OPENROUTER_API_KEY` (or `GEMINI_API_KEY`) in the Vercel project's environment variables.

## Rules in brief

- 3 hearts per session; a lost round or a boundary violation costs one.
- 6 messages per round, 300 characters each, 45 s per reply.
- Win by reaching the goal or a judge score of 60+.
- Sexual or crude messages, pressure, or insults end the chat and drop your score sharply.
- Levels unlock at 875 (Social) and 975 (Curveball). One Wingman hint per session.
