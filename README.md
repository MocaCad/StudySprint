# StudySprint

The App that makes you remember the classes you forgot long ago..

StudySprint is an O-level revision coach for Cambridge students. It schedules spaced reviews of concept questions, finds your weakest topics, and gives you vocabulary and missing-word practice for English and Urdu.

## Get the app

StudySprint is a web app you can install on a phone or tablet, with an icon on your home screen and its own full-screen window:

1. Open the app's link in your browser.
2. Open the browser menu (⋮) and tap **Install app** or **Add to home screen**. On iPhone/iPad, use Safari's Share button → **Add to Home Screen**.
3. Open StudySprint from your home screen.

Your progress is saved on the server, so it's the same on every device you use.

## What it does

- **Today:** your streak, the reviews due, daily study goal, overall mastery, your weakest subject and topic, and recent activity. All of it is calculated from what you actually do.
- **Review queue:** about 90 questions for Physics 5054, Chemistry 5070, Mathematics 4024 and Computer Science 2210. Rate each answer *Again / Hard / Good / Easy* and it comes back in 10 minutes, 1 day, 4 days or 10 days. Overdue reviews come first, then up to 10 new questions a day. You can filter by subject, topic or difficulty. Keyboard: Space reveals the answer, 1–4 rate it.
- **Subjects:** mastery for every syllabus topic, a link to practise each one, and your own definitions bank filed by topic.
- **Language lab:** English 1123 and Urdu B 3248 vocabulary and missing-word questions. Ones you miss come back first. Urdu reads right to left.
- **Past papers:** links to the official Cambridge past-paper pages, with practice items broken down by Bloom's levels.
- **Preferences:** your name, daily goal and in-app reminders, saved on your device.

Questions checked against an official Cambridge mark scheme are marked as verified. Everything else is labelled as original practice written to the syllabus.

## Stack

pnpm workspace · Node.js 24 · TypeScript 5.9 · React + Vite + Tailwind · Express 5 · PostgreSQL + Drizzle ORM · OpenAPI spec → Orval-generated React Query hooks and Zod validators.

| Folder | What's in it |
| --- | --- |
| `artifacts/study-sprint` | The web app |
| `artifacts/api-server` | The API (`src/data` holds the questions, `src/lib/progress.ts` the mastery and streak logic) |
| `lib/api-spec/openapi.yaml` | The API definition everything is generated from |
| `lib/db` | Database tables |

## Running it

On Replit, import this repository and press **Run**. To run it elsewhere you need Node.js 24, pnpm and a PostgreSQL database:

```bash
pnpm install
export DATABASE_URL=postgresql://user:password@host:5432/dbname
pnpm --filter @workspace/db run push          # create the tables
pnpm --filter @workspace/api-server run dev   # API on port 8080 (set PORT to change)
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/study-sprint run dev
```

The web app calls the API at `/api`, so both need to be served from the same address (Replit does this for you).

After changing `lib/api-spec/openapi.yaml`, run `pnpm --filter @workspace/api-spec run codegen`, then `pnpm run typecheck`.
