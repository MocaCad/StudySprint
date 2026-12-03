/**
 * Storage-agnostic implementations of every Study Sprint API operation.
 * The Express server calls these with rows from PostgreSQL; the standalone
 * (GitHub Pages) build calls them with rows kept in the browser.
 */
import { findTopic, subjectById } from "./catalog";
import { cardById } from "./cards";
import { languageItemById, languageSet, type LanguageMode } from "./language";
import { pastPaperQuestions, pastPapers } from "./past-papers";
import {
  MAX_SECONDS_PER_ITEM,
  buildQueue,
  dayKey,
  futureLabel,
  makeSnapshot,
  minutesBetween,
  newCardsIntroducedToday,
  relativeLabel,
  safeTimeZone,
  streakDays,
  subjectSummaries,
  topicStates,
  type LanguageAttempt,
  type ReviewEvent,
  type ReviewProgress,
  type StudentDefinition,
} from "./progress";

export type Rating = "again" | "hard" | "good" | "easy";

/** Spaced-review intervals are fixed by rating (see replit.md: Architecture decisions). */
const INTERVAL_MS: Record<Rating, number> = { again: 10 * 60_000, hard: 86_400_000, good: 4 * 86_400_000, easy: 10 * 86_400_000 };
const INTERVAL_LABEL: Record<Rating, string> = { again: "10 minutes", hard: "tomorrow", good: "in 4 days", easy: "in 10 days" };
const RATING_LABEL: Record<string, string> = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };

export const clampSeconds = (value: number | undefined) => Math.max(0, Math.min(Math.round(value ?? 0), MAX_SECONDS_PER_ITEM));

export interface StudyState {
  progress: ReviewProgress[];
  events: ReviewEvent[];
  attempts: LanguageAttempt[];
}

// ───────────────────────────── overview ─────────────────────────────

export function studyOverview(state: StudyState, recentDefinitions: StudentDefinition[], tzInput: string | undefined, now = new Date()) {
  const tz = safeTimeZone(tzInput);
  const { progress, events, attempts } = state;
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
      return {
        at: event.createdAt,
        id: `review-${event.id}`,
        label: `Reviewed ${card?.topicName ?? "a concept"}`,
        meta: `${card ? `${card.subjectName} ${card.subjectCode}` : "Concept review"} · ${RATING_LABEL[event.rating] ?? event.rating}`,
        kind: "review" as const,
      };
    }),
    ...attempts.map((attempt) => ({
      at: attempt.createdAt,
      id: `language-${attempt.id}`,
      label: `${attempt.mode === "vocabulary" ? "Vocabulary" : "Missing-word"} practice`,
      meta: `${subjectById.get(attempt.subjectId)?.name ?? attempt.subjectId} · ${attempt.correct ? "Correct" : "Missed"}`,
      kind: "language" as const,
    })),
    ...recentDefinitions.map((definition) => ({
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
  return {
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
  };
}

// ───────────────────────────── reviews ─────────────────────────────

export function reviewQueue(state: StudyState, filter: { subjectId?: string; topicId?: string; tz?: string }, now = new Date()) {
  const tz = safeTimeZone(filter.tz);
  const snap = makeSnapshot(state.progress, state.attempts, now);
  return buildQueue(snap, newCardsIntroducedToday(state.events, tz, now), {
    subjectId: filter.subjectId || undefined,
    topicId: filter.topicId || undefined,
  });
}

/** Works out the new schedule and history row for a rating. Returns null for an unknown card. */
export function planReview(existing: ReviewProgress | undefined, input: { cardId: string; rating: Rating; secondsSpent?: number }, now = new Date()) {
  const card = cardById.get(input.cardId);
  if (!card) return null;
  const { rating } = input;
  const progress: ReviewProgress = {
    cardId: card.id,
    rating,
    repetitions: rating === "again" ? 0 : (existing?.repetitions ?? 0) + 1,
    easeFactor: existing?.easeFactor ?? 2.5,
    nextReviewAt: new Date(now.getTime() + INTERVAL_MS[rating]),
    reviewedAt: now,
  };
  const event: Omit<ReviewEvent, "id"> = {
    cardId: card.id,
    subjectId: card.subjectId,
    topicId: card.topicId,
    rating,
    secondsSpent: clampSeconds(input.secondsSpent),
    createdAt: now,
  };
  const result = {
    correct: rating !== "again",
    nextIntervalLabel: INTERVAL_LABEL[rating],
    message: rating === "again" ? "No problem. This one is coming back soon." : "Nice work. The interval is getting longer.",
  };
  return { progress, event, result };
}

// ───────────────────────────── subjects ─────────────────────────────

export function subjectList(state: StudyState, now = new Date()) {
  return subjectSummaries(makeSnapshot(state.progress, state.attempts, now)).map(({ states: _states, ...subject }) => subject);
}

/** Returns null for an unknown subject. */
export function topicList(state: StudyState, subjectId: string, now = new Date()) {
  if (!subjectById.has(subjectId)) return null;
  return topicStates(subjectId, makeSnapshot(state.progress, state.attempts, now)).map(({ hasContent: _hasContent, ...topic }) => topic);
}

export function validateDefinition(subjectId: string, input: { topicId: string; term: string; definition: string }) {
  const term = input.term.trim();
  const definition = input.definition.trim();
  if (!subjectById.has(subjectId)) return { ok: false as const, status: 404, error: "Subject not found" };
  if (!term || !definition || term.length > 120 || definition.length > 1000) {
    return { ok: false as const, status: 400, error: "Term (max 120 characters) and definition (max 1000 characters) are required." };
  }
  if (!findTopic(subjectId, input.topicId)) return { ok: false as const, status: 400, error: "Topic does not belong to this subject" };
  return { ok: true as const, value: { subjectId, topicId: input.topicId, term, definition } };
}

// ───────────────────────────── language ─────────────────────────────

/**
 * Chooses the next language item. `attempts` should be this subject+mode's history.
 * Walks the set in order (after the item just answered) and prefers anything not yet answered correctly.
 */
export function chooseLanguageItem(attempts: LanguageAttempt[], subjectId: string, mode: LanguageMode, afterItemId?: string) {
  const set = languageSet(subjectId, mode);
  if (!set.length) return undefined;
  const latest = new Map<string, LanguageAttempt>();
  for (const attempt of [...attempts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())) {
    if (!latest.has(attempt.itemId)) latest.set(attempt.itemId, attempt);
  }
  const start = afterItemId ? set.findIndex((item) => item.id === afterItemId) + 1 : 0;
  const rotated = [...set.slice(start), ...set.slice(0, start)];
  const pending = rotated.find((item) => item.id !== afterItemId && !latest.get(item.id)?.correct);
  if (pending) return pending;
  return [...set].sort((a, b) => (latest.get(a.id)?.createdAt.getTime() ?? 0) - (latest.get(b.id)?.createdAt.getTime() ?? 0))[0];
}

/** Marks an answer. Returns null if the item doesn't exist for this subject. */
export function gradeLanguageAnswer(subjectId: string, input: { itemId: string; answer: string; secondsSpent?: number }, now = new Date()) {
  const item = languageItemById.get(input.itemId);
  if (!item || item.subjectId !== subjectId) return null;
  const correct = item.answer === input.answer;
  const attempt: Omit<LanguageAttempt, "id"> = {
    itemId: item.id,
    subjectId: item.subjectId,
    topicId: item.topicId,
    mode: item.mode,
    correct,
    secondsSpent: clampSeconds(input.secondsSpent),
    createdAt: now,
  };
  return { item, correct, attempt };
}

export function languageResult(item: { answer: string; explanation: string; subjectId: string; mode: LanguageMode }, correct: boolean, nextItem: ReturnType<typeof chooseLanguageItem>) {
  return { correct, answer: item.answer, explanation: item.explanation, nextItem: nextItem ?? languageSet(item.subjectId, item.mode)[0] };
}

// ───────────────────────────── past papers ─────────────────────────────

export const pastPaperList = (subjectId?: string) => (subjectId ? pastPapers.filter((paper) => paper.subjectId === subjectId) : pastPapers);
export const pastPaperQuestionList = (paperId: string) => pastPaperQuestions[paperId] ?? null;
