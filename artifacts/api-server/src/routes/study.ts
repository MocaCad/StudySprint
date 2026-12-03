import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import {
  db,
  languageAttemptsTable,
  reviewEventsTable,
  reviewProgressTable,
  studentDefinitionsTable,
} from "@workspace/db";
import {
  CheckLanguageAnswerBody,
  CheckLanguageAnswerParams,
  CheckLanguageAnswerResponse,
  CreateSubjectDefinitionBody,
  CreateSubjectDefinitionParams,
  CreateSubjectDefinitionResponse,
  DeleteSubjectDefinitionParams,
  GetMissingWordPracticeParams,
  GetMissingWordPracticeResponse,
  GetPastPaperQuestionsParams,
  GetPastPaperQuestionsResponse,
  GetPastPapersQueryParams,
  GetPastPapersResponse,
  GetReviewCardsQueryParams,
  GetReviewCardsResponse,
  GetStudyOverviewQueryParams,
  GetStudyOverviewResponse,
  GetSubjectDefinitionsParams,
  GetSubjectDefinitionsResponse,
  GetSubjectTopicsParams,
  GetSubjectTopicsResponse,
  GetSubjectsResponse,
  GetVocabularyPracticeParams,
  GetVocabularyPracticeResponse,
  SubmitReviewBody,
  SubmitReviewResponse,
} from "@workspace/api-zod";
import { findTopic, subjectById } from "../data/catalog";
import { cardById } from "../data/cards";
import { languageItemById, languageSet, type LanguageMode } from "../data/language";
import { pastPaperQuestions, pastPapers } from "../data/past-papers";
import {
  MAX_SECONDS_PER_ITEM,
  buildQueue,
  futureLabel,
  makeSnapshot,
  minutesBetween,
  newCardsIntroducedToday,
  relativeLabel,
  safeTimeZone,
  streakDays,
  subjectSummaries,
  topicStates,
  dayKey,
} from "../lib/progress";

const router: IRouter = Router();

/** Spaced-review intervals are fixed by rating (see replit.md: Architecture decisions). */
const INTERVAL_MS = { again: 10 * 60_000, hard: 86_400_000, good: 4 * 86_400_000, easy: 10 * 86_400_000 } as const;
const INTERVAL_LABEL = { again: "10 minutes", hard: "tomorrow", good: "in 4 days", easy: "in 10 days" } as const;
const RATING_LABEL = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" } as const;

const clampSeconds = (value: number | undefined) => Math.max(0, Math.min(Math.round(value ?? 0), MAX_SECONDS_PER_ITEM));

async function loadState() {
  const [progress, events, attempts] = await Promise.all([
    db.select().from(reviewProgressTable),
    db.select().from(reviewEventsTable),
    db.select().from(languageAttemptsTable),
  ]);
  return { progress, events, attempts };
}

// ───────────────────────────── overview ─────────────────────────────

router.get("/study/overview", async (req, res): Promise<void> => {
  const parsed = GetStudyOverviewQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const tz = safeTimeZone(parsed.data.tz);
  const now = new Date();
  const { progress, events, attempts } = await loadState();
  const definitions = await db.select().from(studentDefinitionsTable).orderBy(desc(studentDefinitionsTable.createdAt)).limit(10);
  const snap = makeSnapshot(progress, attempts, now);
  const today = dayKey(now, tz);

  const queue = buildQueue(snap, newCardsIntroducedToday(events, tz, now));
  const summaries = subjectSummaries(snap);
  const conceptual = summaries.filter((s) => s.category === "conceptual");
  const focus = [...conceptual].sort((a, b) => a.mastery - b.mastery)[0];
  const focusTopic = [...focus.states.filter((t) => t.hasContent)].sort((a, b) => a.mastery - b.mastery)[0] ?? focus.states[0];

  const upcoming = progress.map((row) => row.nextReviewAt).filter((date) => date > now).sort((a, b) => a.getTime() - b.getTime())[0];
  const nextReviewLabel = queue.length
    ? `${queue.length} ready now`
    : upcoming
      ? `Next review ${futureLabel(upcoming, now, tz)}`
      : "Start your first review";

  const activity = [
    ...events.map((event) => {
      const card = cardById.get(event.cardId);
      const rating = RATING_LABEL[event.rating as keyof typeof RATING_LABEL] ?? event.rating;
      return {
        at: event.createdAt,
        id: `review-${event.id}`,
        label: `Reviewed ${card?.topicName ?? "a concept"}`,
        meta: `${card ? `${card.subjectName} ${card.subjectCode}` : "Concept review"} · ${rating}`,
        kind: "review" as const,
      };
    }),
    ...attempts.map((attempt) => {
      const subject = subjectById.get(attempt.subjectId);
      return {
        at: attempt.createdAt,
        id: `language-${attempt.id}`,
        label: `${attempt.mode === "vocabulary" ? "Vocabulary" : "Missing-word"} practice`,
        meta: `${subject?.name ?? attempt.subjectId} · ${attempt.correct ? "Correct" : "Missed"}`,
        kind: "language" as const,
      };
    }),
    ...definitions.map((definition) => ({
      at: definition.createdAt,
      id: `definition-${definition.id}`,
      label: `Added definition: ${definition.term}`,
      meta: `${subjectById.get(definition.subjectId)?.name ?? definition.subjectId} · own words`,
      kind: "mastery" as const,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 6)
    .map(({ at, ...rest }) => ({ ...rest, timeLabel: relativeLabel(at, now, tz) }));

  const timed = [...events, ...attempts];
  res.json(
    GetStudyOverviewResponse.parse({
      streak: streakDays(timed.map((row) => row.createdAt), tz, now),
      dueToday: queue.length,
      completedToday: events.filter((event) => dayKey(event.createdAt, tz) === today).length,
      minutesToday: minutesBetween(timed, tz, now, 1),
      weeklyMinutes: minutesBetween(timed, tz, now, 7),
      overallMastery: Math.round(summaries.reduce((sum, s) => sum + s.mastery, 0) / summaries.length),
      focusSubjectId: focus.id,
      focusSubjectName: focus.name,
      focusSubjectCode: focus.code,
      focusSubjectMastery: focus.mastery,
      focusTopicName: focusTopic?.name ?? "",
      nextReviewLabel,
      recentActivity: activity,
    }),
  );
});

// ───────────────────────────── review queue ─────────────────────────────

router.get("/study/cards", async (req, res): Promise<void> => {
  const parsed = GetReviewCardsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { progress, events, attempts } = await loadState();
  const snap = makeSnapshot(progress, attempts);
  const tz = safeTimeZone(parsed.data.tz);
  const queue = buildQueue(snap, newCardsIntroducedToday(events, tz, snap.now), {
    subjectId: parsed.data.subjectId || undefined,
    topicId: parsed.data.topicId || undefined,
  });
  res.json(GetReviewCardsResponse.parse(queue));
});

router.post("/study/reviews", async (req, res): Promise<void> => {
  const parsed = SubmitReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const card = cardById.get(parsed.data.cardId);
  if (!card) {
    res.status(404).json({ error: "Review card not found" });
    return;
  }
  const { rating } = parsed.data;
  const now = new Date();
  const nextReviewAt = new Date(now.getTime() + INTERVAL_MS[rating]);

  await db.transaction(async (tx) => {
    const [existing] = await tx.select().from(reviewProgressTable).where(eq(reviewProgressTable.cardId, card.id));
    const repetitions = rating === "again" ? 0 : (existing?.repetitions ?? 0) + 1;
    await tx
      .insert(reviewProgressTable)
      .values({ cardId: card.id, rating, repetitions, easeFactor: existing?.easeFactor ?? 2.5, nextReviewAt, reviewedAt: now })
      .onConflictDoUpdate({ target: reviewProgressTable.cardId, set: { rating, repetitions, nextReviewAt, reviewedAt: now } });
    await tx.insert(reviewEventsTable).values({
      cardId: card.id,
      subjectId: card.subjectId,
      topicId: card.topicId,
      rating,
      secondsSpent: clampSeconds(parsed.data.secondsSpent),
      createdAt: now,
    });
  });

  res.json(
    SubmitReviewResponse.parse({
      correct: rating !== "again",
      nextIntervalLabel: INTERVAL_LABEL[rating],
      message: rating === "again" ? "No problem. This one is coming back soon." : "Nice work. The interval is getting longer.",
    }),
  );
});

// ───────────────────────────── subjects and topics ─────────────────────────────

router.get("/subjects", async (_req, res): Promise<void> => {
  const { progress, attempts } = await loadState();
  const summaries = subjectSummaries(makeSnapshot(progress, attempts));
  res.json(GetSubjectsResponse.parse(summaries.map(({ states: _states, ...subject }) => subject)));
});

router.get("/subjects/:subjectId/topics", async (req, res): Promise<void> => {
  const parsed = GetSubjectTopicsParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (!subjectById.has(parsed.data.subjectId)) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }
  const { progress, attempts } = await loadState();
  const states = topicStates(parsed.data.subjectId, makeSnapshot(progress, attempts));
  res.json(GetSubjectTopicsResponse.parse(states.map(({ hasContent: _hasContent, ...topic }) => topic)));
});

// ───────────────────────────── learner definitions ─────────────────────────────

router.get("/subjects/:subjectId/definitions", async (req, res): Promise<void> => {
  const parsed = GetSubjectDefinitionsParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const rows = await db
    .select()
    .from(studentDefinitionsTable)
    .where(eq(studentDefinitionsTable.subjectId, parsed.data.subjectId))
    .orderBy(desc(studentDefinitionsTable.createdAt));
  res.json(GetSubjectDefinitionsResponse.parse(rows));
});

router.post("/subjects/:subjectId/definitions", async (req, res): Promise<void> => {
  const params = CreateSubjectDefinitionParams.safeParse(req.params);
  const body = CreateSubjectDefinitionBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const { subjectId } = params.data;
  const term = body.data.term.trim();
  const definition = body.data.definition.trim();
  if (!subjectById.has(subjectId)) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }
  if (!term || !definition || term.length > 120 || definition.length > 1000) {
    res.status(400).json({ error: "Term (max 120 characters) and definition (max 1000 characters) are required." });
    return;
  }
  if (!findTopic(subjectId, body.data.topicId)) {
    res.status(400).json({ error: "Topic does not belong to this subject" });
    return;
  }
  const [row] = await db.insert(studentDefinitionsTable).values({ subjectId, topicId: body.data.topicId, term, definition }).returning();
  res.status(201).json(CreateSubjectDefinitionResponse.parse(row));
});

router.delete("/subjects/:subjectId/definitions/:definitionId", async (req, res): Promise<void> => {
  const parsed = DeleteSubjectDefinitionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db
    .delete(studentDefinitionsTable)
    .where(and(eq(studentDefinitionsTable.subjectId, parsed.data.subjectId), eq(studentDefinitionsTable.id, parsed.data.definitionId)));
  res.status(204).send();
});

// ───────────────────────────── language practice ─────────────────────────────

async function pickLanguageItem(subjectId: string, mode: LanguageMode, afterItemId?: string) {
  const set = languageSet(subjectId, mode);
  if (!set.length) return undefined;
  const attempts = await db
    .select()
    .from(languageAttemptsTable)
    .where(and(eq(languageAttemptsTable.subjectId, subjectId), eq(languageAttemptsTable.mode, mode)))
    .orderBy(desc(languageAttemptsTable.createdAt));
  const latest = new Map<string, (typeof attempts)[number]>();
  for (const attempt of attempts) if (!latest.has(attempt.itemId)) latest.set(attempt.itemId, attempt);

  // Walk the set in order, starting after the item just answered, and prefer anything not yet answered correctly.
  const start = afterItemId ? set.findIndex((item) => item.id === afterItemId) + 1 : 0;
  const rotated = [...set.slice(start), ...set.slice(0, start)];
  const pending = rotated.find((item) => item.id !== afterItemId && !latest.get(item.id)?.correct);
  if (pending) return pending;
  // Everything mastered: serve the item practised longest ago.
  return [...set].sort((a, b) => (latest.get(a.id)?.createdAt.getTime() ?? 0) - (latest.get(b.id)?.createdAt.getTime() ?? 0))[0];
}

router.get("/language/:subjectId/vocabulary", async (req, res): Promise<void> => {
  const parsed = GetVocabularyPracticeParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const item = await pickLanguageItem(parsed.data.subjectId, "vocabulary");
  if (!item) {
    res.status(404).json({ error: "Language subject not found" });
    return;
  }
  res.json(GetVocabularyPracticeResponse.parse(item));
});

router.get("/language/:subjectId/missing-word", async (req, res): Promise<void> => {
  const parsed = GetMissingWordPracticeParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const item = await pickLanguageItem(parsed.data.subjectId, "missing-word");
  if (!item) {
    res.status(404).json({ error: "Language subject not found" });
    return;
  }
  res.json(GetMissingWordPracticeResponse.parse(item));
});

router.post("/language/:subjectId/practice/check", async (req, res): Promise<void> => {
  const params = CheckLanguageAnswerParams.safeParse(req.params);
  const body = CheckLanguageAnswerBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const item = languageItemById.get(body.data.itemId);
  if (!item || item.subjectId !== params.data.subjectId) {
    res.status(404).json({ error: "Practice item not found" });
    return;
  }
  const correct = item.answer === body.data.answer;
  await db.insert(languageAttemptsTable).values({
    itemId: item.id,
    subjectId: item.subjectId,
    topicId: item.topicId,
    mode: item.mode,
    correct,
    secondsSpent: clampSeconds(body.data.secondsSpent),
  });
  const nextItem = await pickLanguageItem(item.subjectId, item.mode, item.id);
  res.json(
    CheckLanguageAnswerResponse.parse({
      correct,
      answer: item.answer,
      explanation: item.explanation,
      nextItem: nextItem ?? languageSet(item.subjectId, item.mode)[0],
    }),
  );
});

// ───────────────────────────── past papers ─────────────────────────────

router.get("/past-papers", (req, res): void => {
  const parsed = GetPastPapersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const papers = parsed.data.subjectId ? pastPapers.filter((paper) => paper.subjectId === parsed.data.subjectId) : pastPapers;
  res.json(GetPastPapersResponse.parse(papers));
});

router.get("/past-papers/:paperId/questions", (req, res): void => {
  const parsed = GetPastPaperQuestionsParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const questions = pastPaperQuestions[parsed.data.paperId];
  if (!questions) {
    res.status(404).json({ error: "Past paper not found" });
    return;
  }
  res.json(GetPastPaperQuestionsResponse.parse(questions));
});

export default router;
