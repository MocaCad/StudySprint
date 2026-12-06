# StudySprint

The App that makes you remember the classes you forgot long ago..

StudySprint is an O-level revision coach for Cambridge students. It schedules spaced reviews of concept questions, finds your weakest topics, and gives you vocabulary and missing-word practice for English and Urdu.

## Get the app

**Open it: https://mocacad.github.io/StudySprint/**

It runs entirely in your browser: no account, no server, and it works offline once it's loaded. To install it with an icon on your home screen:

1. Open the link above in your browser.
2. Open the browser menu (⋮) and tap **Install app** or **Add to home screen**. On iPhone/iPad, use Safari's Share button → **Add to Home Screen**.
3. Open StudySprint from your home screen.

**Android app (real reminders and a home-screen widget):** download [StudySprint.apk](https://github.com/MocaCad/StudySprint/releases/latest/download/StudySprint.apk) on the phone or tablet, open it and allow installs from that source. It needs no Google services, so it also installs on Huawei devices. In the app, open **Preferences → Reminders** and turn them on; long-press the home screen → **Widgets** → **Study Sprint** to add the streak widget. The app keeps its own progress, separate from the website (use backup/restore to move it). On Huawei, also allow the app to run in the background (**Settings → Battery → App launch**) so reminders arrive on time.

Your progress is saved in that browser on that device. Clearing the browser's data deletes it, so use **Preferences → Download backup** now and then. The same backup file moves your progress to another device (**Restore from backup**).

## What it does

- **Learn (Duolingo-style):** a learning path per subject. Each unit is a syllabus topic: read the notes → **Fill the gaps** (a worked example from the notes with one line hidden; you work it out and type it, checked automatically) → **Exam practice** (topic questions one at a time; numeric answers are checked automatically, the rest you mark against the full working) → recall flashcards. Lessons have a progress bar, instant right/wrong feedback, an **Understand why** panel with the full working, and every mistake comes back at the end of the lesson and again in **Fix your mistakes**. **Weak spots** builds a lesson from your lowest-accuracy topics.
- **Streaks and XP:** every lesson, note, flashcard, self-marked question and focus session earns XP. A daily XP goal (20–80), a streak that any study keeps alive, streak freezes (one per 7-day streak, hold up to 2, used automatically on a missed day), levels, badges and celebrations.
- **Reminders:** a daily reminder at a time you choose and an evening streak check, cancelled for the day once you've studied. In the Android app they are real scheduled notifications; on the website they appear while the app is open (installed web apps in browsers with background sync also get a background check), and **Add reminders to my calendar** exports a repeating calendar event with an alarm.
- **Focus:** deep-work timer (15/25/45/90 minutes) with a distraction checklist, screen kept awake, a notification when time's up, XP for the minutes worked, and a two-line shutdown note.
- **How to learn:** the method the app is built on, summarised from Python Programmer's videos on learning anything (based on *Ultralearning*) and on using AI to learn, plus *Deep Work*, and a browser setup that blocks YouTube Shorts and time-wasting sites. Every note has **Learn it with AI** prompts (Socratic tutor, explain it back, three levels, Bloom's ladder, fresh practice questions, check my summary) to copy or open in Claude or ChatGPT.
- **Revision notes:** 150 notes, readable in the app. All 71 Mathematics 4024 syllabus points in syllabus order (54 notes); Physics 5054 (28), Chemistry 5070 (29) and Computer Science 2210 (25) split by syllabus subtopic, from the 2026–2028 syllabuses; and exam-technique notes for English Language 1123 (7, one per paper question) and Urdu 3248 (7, written for the 2027–2029 papers). Each has key facts, formulas (marked if they're given in the exam) typeset the way exam papers print them (stacked fractions, roots and powers, via KaTeX), worked examples, tables of tests and conditions, exam tips and common mistakes. Search works per subject (several words at once, Urdu included), resets when you switch subject, and shows matches from other subjects underneath. Tick each note off as read. Every note opens with **Explained simply**, a short plain-English version with everyday comparisons. Maths notes play the matching **Zainematics** lesson inside the page (with links to other free teachers), and 15 notes have an **interactive explorer** you can drag and change: right-angled trig, straight lines, quadratics, circle theorems, Venn shading, parallel angles, sectors, transformations, vectors, averages, speed–time graphs, waves, series/parallel circuits, half-life and refraction.
- **Topic questions:** 346 questions with full worked answers, across Mathematics, Physics, Chemistry and Computer Science (at least 6 per topic), many with drawn diagrams (geometry, graphs, Venn diagrams, circuits, force diagrams, pseudocode): worksheets (Number Hard Practice, Statistics Mock, LCM/HCF, number types, mock-style non-calculator questions, a sets practice sheet), original drills covering the 4024 question types with new numbers (Paper 1 drill, algebra, trigonometry, Venn & statistics), and "Number: the missing pieces". Maths in questions and answers is typeset like the printed papers. Reveal the answer, mark yourself, and see your score per worksheet and per topic. **Common mistakes: number** collects the question types where marks are most often dropped.
- **Today:** your streak and today's XP, a week view, the reviews due, daily study goal, overall mastery, your weakest subject and topic, and recent activity. All of it is calculated from what you actually do.
- **Review queue:** about 90 questions for Physics 5054, Chemistry 5070, Mathematics 4024 and Computer Science 2210. Rate each answer *Again / Hard / Good / Easy* and it comes back in 10 minutes, 1 day, 4 days or 10 days. Overdue reviews come first, then up to 10 new questions a day. You can filter by subject, topic or difficulty. Keyboard: Space reveals the answer, 1–4 rate it.
- **Subjects:** mastery for every syllabus topic, a link to practise each one, and your own definitions bank filed by topic.
- **Language lab:** English 1123 and Urdu B 3248 vocabulary and missing-word questions. Ones you miss come back first. Urdu reads right to left.
- **Desmos:** the Desmos graphing and scientific calculators open in a panel beside any page (sidebar → Desmos, or the calculator button on phones), or full screen at `/desmos`.
- **My papers:** add exam PDFs (question paper and mark scheme), read them in the app and mark yourself page by page. The app reads the [n] marks on each page to set the totals. Files stay in your browser on that device only; they are never uploaded or published.
- **Past papers:** links to the official Cambridge past-paper pages, with practice items broken down by Bloom's levels.
- **Preferences:** your name, daily goal and in-app reminders, saved on your device.

Questions checked against an official Cambridge mark scheme are marked as verified. Everything else is labelled as original practice written to the syllabus.

## Stack

pnpm workspace · Node.js 24 · TypeScript 5.9 · React + Vite + Tailwind · Express 5 · PostgreSQL + Drizzle ORM · OpenAPI spec → Orval-generated React Query hooks and Zod validators.

| Folder | What's in it |
| --- | --- |
| `artifacts/study-sprint` | The web app |
| `artifacts/api-server` | The API server (loads and saves data, then calls `lib/study-core`) |
| `lib/study-core` | Revision notes (`src/notes`), worksheet questions (`src/questions.ts`), flashcards, syllabus topics, mastery/streak logic and every API operation, shared by server and browser |
| `lib/api-spec/openapi.yaml` | The API definition everything is generated from |
| `lib/db` | Database tables |

## Two ways to run it

| | GitHub Pages version | Server version (Replit) |
| --- | --- | --- |
| Needs | Nothing, just the link | Node.js server + PostgreSQL |
| Progress saved | In the browser, on one device | In the database, shared across devices |
| Works offline | Yes | No |
| Built with | `pnpm --filter @workspace/study-sprint run build:standalone` | `pnpm run build` |

Both use the same questions and logic from `lib/study-core`. In the GitHub Pages build, `src/local-api` answers the app's `/api` requests inside the browser instead of sending them to a server. Every push to `main` republishes the GitHub Pages version (`.github/workflows/pages.yml`).

## Running it

To run the server version on Replit, import this repository and press **Run**. To run it elsewhere you need Node.js 24, pnpm and a PostgreSQL database:

```bash
pnpm install
export DATABASE_URL=postgresql://user:password@host:5432/dbname
pnpm --filter @workspace/db run push          # create the tables
pnpm --filter @workspace/api-server run dev   # API on port 8080 (set PORT to change)
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/study-sprint run dev
```

The web app calls the API at `/api`, so both need to be served from the same address (Replit does this for you).

After changing `lib/api-spec/openapi.yaml`, run `pnpm --filter @workspace/api-spec run codegen`, then `pnpm run typecheck`.
