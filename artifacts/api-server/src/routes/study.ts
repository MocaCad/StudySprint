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
import {
  chooseLanguageItem,
  gradeLanguageAnswer,
  languageResult,
  pastPaperList,
  pastPaperQuestionList,
  planReview,
  reviewQueue,
  studyOverview,
  subjectList,
  topicList,
  validateDefinition,
  type LanguageMode,
  type StudyState,
} from "@workspace/study-core";

const router: IRouter = Router();

async function loadState(): Promise<StudyState> {
  const [progress, events, attempts] = await Promise.all([
    db.select().from(reviewProgressTable),
    db.select().from(reviewEventsTable),
    db.select().from(languageAttemptsTable),
  ]);
  return { progress, events, attempts };
}

async function languageAttemptsFor(subjectId: string, mode: LanguageMode) {
  return db
    .select()
    .from(languageAttemptsTable)
    .where(and(eq(languageAttemptsTable.subjectId, subjectId), eq(languageAttemptsTable.mode, mode)));
}

// ───────────────────────────── overview ─────────────────────────────

router.get("/study/overview", async (req, res): Promise<void> => {
  const parsed = GetStudyOverviewQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const state = await loadState();
  const definitions = await db.select().from(studentDefinitionsTable).orderBy(desc(studentDefinitionsTable.createdAt)).limit(10);
  res.json(GetStudyOverviewResponse.parse(studyOverview(state, definitions, parsed.data.tz)));
});

// ───────────────────────────── review queue ─────────────────────────────

router.get("/study/cards", async (req, res): Promise<void> => {
  const parsed = GetReviewCardsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  res.json(GetReviewCardsResponse.parse(reviewQueue(await loadState(), parsed.data)));
});

router.post("/study/reviews", async (req, res): Promise<void> => {
  const parsed = SubmitReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const result = await db.transaction(async (tx) => {
    const [existing] = await tx.select().from(reviewProgressTable).where(eq(reviewProgressTable.cardId, parsed.data.cardId));
    const plan = planReview(existing, parsed.data);
    if (!plan) return null;
    const { cardId: _cardId, ...update } = plan.progress;
    await tx.insert(reviewProgressTable).values(plan.progress).onConflictDoUpdate({ target: reviewProgressTable.cardId, set: update });
    await tx.insert(reviewEventsTable).values(plan.event);
    return plan.result;
  });
  if (!result) {
    res.status(404).json({ error: "Review card not found" });
    return;
  }
  res.json(SubmitReviewResponse.parse(result));
});

// ───────────────────────────── subjects and topics ─────────────────────────────

router.get("/subjects", async (_req, res): Promise<void> => {
  res.json(GetSubjectsResponse.parse(subjectList(await loadState())));
});

router.get("/subjects/:subjectId/topics", async (req, res): Promise<void> => {
  const parsed = GetSubjectTopicsParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const topics = topicList(await loadState(), parsed.data.subjectId);
  if (!topics) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }
  res.json(GetSubjectTopicsResponse.parse(topics));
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
  const checked = validateDefinition(params.data.subjectId, body.data);
  if (!checked.ok) {
    res.status(checked.status).json({ error: checked.error });
    return;
  }
  const [row] = await db.insert(studentDefinitionsTable).values(checked.value).returning();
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

router.get("/language/:subjectId/vocabulary", async (req, res): Promise<void> => {
  const parsed = GetVocabularyPracticeParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { subjectId } = parsed.data;
  const item = chooseLanguageItem(await languageAttemptsFor(subjectId, "vocabulary"), subjectId, "vocabulary");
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
  const { subjectId } = parsed.data;
  const item = chooseLanguageItem(await languageAttemptsFor(subjectId, "missing-word"), subjectId, "missing-word");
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
  const graded = gradeLanguageAnswer(params.data.subjectId, body.data);
  if (!graded) {
    res.status(404).json({ error: "Practice item not found" });
    return;
  }
  await db.insert(languageAttemptsTable).values(graded.attempt);
  const { item } = graded;
  const nextItem = chooseLanguageItem(await languageAttemptsFor(item.subjectId, item.mode), item.subjectId, item.mode, item.id);
  res.json(CheckLanguageAnswerResponse.parse(languageResult(item, graded.correct, nextItem)));
});

// ───────────────────────────── past papers ─────────────────────────────

router.get("/past-papers", (req, res): void => {
  const parsed = GetPastPapersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  res.json(GetPastPapersResponse.parse(pastPaperList(parsed.data.subjectId)));
});

router.get("/past-papers/:paperId/questions", (req, res): void => {
  const parsed = GetPastPaperQuestionsParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const questions = pastPaperQuestionList(parsed.data.paperId);
  if (!questions) {
    res.status(404).json({ error: "Past paper not found" });
    return;
  }
  res.json(GetPastPaperQuestionsResponse.parse(questions));
});

export default router;
