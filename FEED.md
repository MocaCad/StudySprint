# The online question feed

`artifacts/study-sprint/public/feed/questions.json` is published with the website at
https://mocacad.github.io/StudySprint/feed/questions.json. The website and the Android app
download it whenever they're online (at most every two hours), keep a copy for offline use, and
mix its questions into chapter checkpoints and "Fresh questions" lessons. New questions also show
up in the app's notification bell.

A scheduled Claude task adds a new batch every day. The rules for each batch:

1. **Original questions only.** Cambridge O Level style (Maths 4024, Physics 5054, Chemistry 5070,
   Computer Science 2210, English 1123, Urdu 3248), but never copied or adapted from past papers,
   specimen papers, textbooks or websites.
2. **Spread across subjects and topics.** Prefer topics with the fewest feed questions so far.
   Use only `subjectId`/`topicId` pairs that exist in `lib/study-core/src/catalog.ts`.
3. **Every number is computed, not typed.** Work each numeric answer out in code (Python or
   Node) and paste the computed value. Round only at the end, and say the rounding in the prompt
   ("to 3 significant figures", "to the nearest cent").
4. **Neutral wording.** The site is public: never address a particular person or school.
5. **Maths notation** goes inside `⟦…⟧` using the same plain notation as the notes
   (`x^2`, `(a/b)`, `√`, `π`, `×`, `÷`, Unicode `²`/`³`).
6. Keep the newest ~400 questions; drop the oldest when the file grows beyond that.
7. Set `updatedAt` to the current time (ISO 8601) and `addedAt` on new questions to today's date.
8. Run `npx tsx scripts/validate-feed.ts` inside `artifacts/study-sprint` and fix every problem it
   reports before committing.

## Question format

```json
{
  "id": "f20261217-m1",            // unique; prefix f<yyyymmdd>-
  "subjectId": "maths",
  "topicId": "algebra",
  "prompt": "Solve ⟦3x − 7 = 11⟧.",
  "marks": 2,
  "answer": "⟦x = 6⟧",
  "working": ["⟦3x = 18⟧", "⟦x = 6⟧"],
  "target": { "value": 6, "display": "6" },   // only for a single numeric answer
  "lead": "x",                                 // optional: shown before the answer box
  "unit": "cm",                                // optional: shown after the answer box
  "addedAt": "2026-12-17"
}
```

`target.display` is what a learner would type; add `"sf": 3` when any answer correct to 3
significant figures should be accepted. Questions without `target` are self-marked against
`answer` and `working`, which suits explain/describe questions and the language subjects.
