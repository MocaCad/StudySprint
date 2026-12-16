# Study Sprint

Study Sprint is an O-level revision coach with spaced concept reviews, weak-topic targeting, and language practice.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/study-sprint/src/pages/study-pages.tsx` — dashboard, review queue, subjects, topic detail, language lab, preferences, reminder nudge.
- `artifacts/study-sprint/src/pages/past-papers.tsx` — past-paper browser with Bloom breakdown.
- `artifacts/study-sprint/src/components/study-shell.tsx` — responsive navigation shell.
- `artifacts/study-sprint/src/lib/preferences.ts` — name, daily goal and reminders, stored in localStorage.
- `lib/api-spec/openapi.yaml` — source of truth for study, subject, topic, review, language and past-paper APIs.
- `artifacts/api-server/src/routes/study.ts` — HTTP handlers (database I/O only).
- `lib/study-core/src/` — shared by server and browser: `service.ts` (every API operation as a pure function), `progress.ts` (mastery, daily queue, streak, study-time, labels), content in `catalog.ts`, `cards.ts`, `language.ts`, `past-papers.ts`.
- `artifacts/study-sprint/src/local-api/` — standalone mode: answers `/api` in the browser using `study-core`, stores progress in localStorage, backup/restore.
- `lib/study-core/src/notes/` — revision notes: `maths.ts` (per 4024 syllabus point), `physics.ts`, `chemistry.ts`, `computer-science.ts` (per syllabus subtopic; the first note of each topic keeps the old `<subject>-<topicId>` id), `languages.ts` (English 1123 and Urdu 3248 exam technique). `src/questions.ts` — worksheet questions with worked answers; add new worksheets as a `QuestionSet` plus questions. Notes read and question self-marks are stored client-side (`artifacts/study-sprint/src/lib/study-progress.ts`).
- `artifacts/study-sprint/src/lib/gamify.ts` — XP ledger, daily XP goal, streak + freezes (`reconcileStreak` spends them on missed days), badges, per-topic accuracy and mistakes; localStorage `study-sprint:game:v1` (included in backups). `components/celebrate.tsx` — `earn(xp, source)` plus the celebration overlay and synthesised sounds.
- `artifacts/study-sprint/src/lib/lessons.ts` — lesson items: gap-fill items generated from note worked examples (last working line ending in `= number`, else the numeric final answer), topic-question parts (auto-checked when the answer is a single number), `checkNumber` (accepts equivalent forms and more precise values that round to the answer). `pages/learn.tsx` — path (`/learn`) and lesson player (`/lesson?type=gaps|practice|weak|mistakes&subject=&topic=`).
- `artifacts/study-sprint/src/lib/path.ts` — the snake path (one stop per note, checkpoints per topic; node keys `stop:<noteId>` and `checkpoint:<subject>:<topic>`). `lib/generators.ts` — fresh-question generators keyed by `subject:topic`. `lib/feed.ts` — the online question feed (FEED.md). `lib/inbox.ts` + `components/inbox-bell.tsx` — in-app notifications. `pages/notebook.tsx` — stylus notebook (IndexedDB `study-sprint-ink`). `components/mascots.tsx` — paper plane and book stack.
- `artifacts/study-sprint/src/lib/reminders.ts` + `lib/native.ts` — reminder settings, 14-day schedule, web notifications/periodic sync/.ics, Capacitor local notifications and the widget bridge. `pages/focus.tsx`, `pages/how-to-learn.tsx`, `components/ai-prompts.tsx`.
- `artifacts/study-sprint/android/` — Capacitor 8 Android project (`pnpm --filter @workspace/study-sprint run build:native` then `npx cap sync android`). Custom code: `StudyWidgetPlugin.java` (JS → SharedPreferences) and `StreakWidgetProvider.java` (home-screen widget; works out "safe / at risk / lost" from the last study day). `.github/workflows/android.yml` builds a signed APK on every push, then a second job installs it on an Android 14 tablet emulator, tours the app through `studysprint://app/...` deep links (`.github/android/tour.sh`) and publishes screenshots to the `android-preview` pre-release, and publishes it as the latest release (`releases/latest/download/StudySprint.apk`); without the `ANDROID_KEYSTORE_B64`/`ANDROID_KEYSTORE_PASSWORD` secrets it signs with the public `app/update-key.keystore` so updates install over each other.
- `.github/workflows/pages.yml` — publishes the standalone build to GitHub Pages (https://mocacad.github.io/StudySprint/) on every push to main.
- `lib/db/src/schema/` — `reviewProgress` (current schedule per card), `studyEvents` (review_events, language_attempts history), `studentDefinition`.

## Architecture decisions

- Content lives in code (`lib/study-core`); everything the learner does is persisted in PostgreSQL. Mastery, streaks and study time are computed from that history, never stored as fixed numbers.
- Spaced review intervals are set by the rating: Again (10 minutes), Hard (1 day), Good (4 days), Easy (10 days).
- Daily queue = overdue reviews first, then up to 10 new cards per day (easy → hard, alternating subjects). Opening a single topic serves all of its cards.
- Card mastery: Again 20, Hard 50, Good 80, Easy 95, +3 per extra successful repetition, ×0.85 if more than 7 days overdue. Topic = mean of its cards; subject = mean of topics that have content.
- The client sends its IANA time zone (`tz`) so "today", streaks and labels match the learner's clock. Time per item is capped at 10 minutes.
- Source honesty: only questions checked against an official Cambridge mark scheme get `sourceVerified: true` and paper details. Everything else is labelled as original practice. Past-paper "questions" are practice items in the paper's style, numbered P1, P2…
- Concept subjects and language subjects share the catalog but use different practice flows.
- Two deployments from one codebase: the server version (Replit, PostgreSQL) and a standalone static build (`VITE_STANDALONE=true`, `build:standalone`) for GitHub Pages where `src/local-api` patches `window.fetch` for `/api/*`. Keep new API logic in `lib/study-core/src/service.ts` so both stay in sync, and add a route for it in `local-api/index.ts`.

## Product

- Dashboard with real streak, due count, daily goal progress, weekly time, overall mastery, weakest subject/topic, and recent activity.
- Concept review queue (~90 questions) for Physics 5054, Chemistry 5070, Mathematics 4024 and Computer Science 2210, filterable by subject, topic and difficulty, with keyboard shortcuts (Space reveal, 1–4 rate).
- Topic mastery views with per-topic practice links, and a personal definitions bank filed by topic.
- English and Urdu B language lab (vocabulary + missing word, 6 items each per language); missed items come back first. Urdu renders right-to-left.
- Past-paper browser linking to official Cambridge pages.
- Local study preferences: name, daily goal, in-app reminders.

## User preferences

The learner wants a strong conceptual revision system for weak O-level topics and choice-based language practice.

## Gotchas

Run API codegen after changing `lib/api-spec/openapi.yaml`, then run the workspace and artifact typechecks.

Run `pnpm --filter @workspace/db run push` after pulling schema changes (the post-merge script does this) — the API expects the `review_events` and `language_attempts` tables.

`drizzle-zod` already leaves generated identity columns (e.g. `id`) out of insert schemas; calling `.omit({ id: true })` on them throws at startup.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

## Explained simply, videos, My papers
- Note blocks (`lib/study-core/src/notes/types.ts`): besides text/points/formula/example/tip/mistake/table/diagram/interactive there are `image` (a figure in `artifacts/study-sprint/public/notes-img/<subject>/*.webp`, src relative to the site root, with its pixel size; rendered with a tap-to-zoom viewer), `exam` (an exam line plus the `cue` it answers; lessons turn it into a recall question) and `flow` (a topic as chains of arrows, one chain per item).
- Paper 4 practice: `physics:practical-skills` and `chemistry:practical-skills` have notes, topic questions, flashcards and fresh-number generators (`artifacts/study-sprint/src/lib/generators.ts`).
- Maths markup: content strings wrap maths in `⟦ … ⟧` using plain notation (`a/b`, `√(…)`, `x²`, `sin A`); `artifacts/study-sprint/src/lib/math.ts` converts it to LaTeX and `Rich` (pages/notes.tsx) renders it with KaTeX. Mark maths this way in any new content.
- `artifacts/study-sprint/src/components/desmos.tsx`: Desmos panel (sidebar button, mobile header button) and the `/desmos` page; iframes of desmos.com/calculator and /scientific, kept mounted once opened.
- `lib/study-core/src/notes/simple.ts` (+ `simple-sciences.ts`, `simple-languages.ts`, helpers in `video-links.ts`): plain-language explanation and lecture video links for every note (`simpleByNoteId`). Every note id must have an entry. Video links are verified topic pages or YouTube search URLs for a named teacher plus topic.
- `artifacts/study-sprint/src/pages/papers.tsx` (`/papers`, `/papers/:id`): student-supplied exam PDFs stored in IndexedDB (`lib/paper-store.ts`), rendered with pdf.js (`lib/pdf.ts`, loaded lazily). Page marks come from `[n]` brackets; self-marks use the shared `partScores` store with id `paper:<id>` and label `p<page>`.
- School/Cambridge papers are deliberately not committed while the repository is public.

## Diagrams, explorers, embedded lessons, more questions (Dec 2026)
- `lib/study-core/src/diagrams.ts`: `DiagramSpec` (geo shapes in maths coordinates, graphs, Venn with shading, circuits, tables, code). Drawn by `artifacts/study-sprint/src/components/diagram.tsx`.
- Notes support `{ kind: "diagram" }` and `{ kind: "interactive", widget }`; widgets live in `src/components/interactive/` (maths.tsx, physics.tsx, registry in index.tsx).
- `lib/study-core/src/notes/embeds.ts`: Zainematics video IDs per maths note (verified via YouTube oEmbed); `src/components/video-player.tsx` loads youtube-nocookie only on tap.
- `lib/study-core/src/topic-questions/`: Maths (geometry, coordinates, mensuration, vectors, probability), Physics, Chemistry and CS topic practice. `question-diagrams.ts` attaches diagrams to older questions by id. Answers checked by `tools/check_topic_questions.py` (outside the repo).
- Sidebar can be minimised (button or `[` key), remembered in localStorage `study-sprint:sidebar-collapsed`.
