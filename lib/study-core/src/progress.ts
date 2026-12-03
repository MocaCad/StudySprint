import { subjects, topicsBySubject } from "./catalog";
import { cards, type CardContent } from "./cards";
import { languageItems } from "./language";

/** Storage-agnostic row shapes. The server's Drizzle rows and the browser's local store both satisfy these. */
export interface ReviewProgress {
  cardId: string;
  rating: string;
  repetitions: number;
  easeFactor: number;
  nextReviewAt: Date;
  reviewedAt: Date;
}
export interface ReviewEvent {
  id: number;
  cardId: string;
  subjectId: string;
  topicId: string;
  rating: string;
  secondsSpent: number;
  createdAt: Date;
}
export interface LanguageAttempt {
  id: number;
  itemId: string;
  subjectId: string;
  topicId: string;
  mode: string;
  correct: boolean;
  secondsSpent: number;
  createdAt: Date;
}
export interface StudentDefinition {
  id: number;
  subjectId: string;
  topicId: string;
  term: string;
  definition: string;
  createdAt: Date;
}

export const NEW_CARDS_PER_DAY = 10;
/** Time on one card/item beyond this is treated as the tab being left open. */
export const MAX_SECONDS_PER_ITEM = 600;

const MINUTE = 60_000;
const DAY = 86_400_000;

// ───────────────────────────── time helpers ─────────────────────────────

export function safeTimeZone(tz: string | undefined): string {
  if (!tz) return "UTC";
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

/** YYYY-MM-DD for the given instant in the given time zone. */
export function dayKey(date: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function dayKeyOffset(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + days));
  return shifted.toISOString().slice(0, 10);
}

export function relativeLabel(date: Date, now: Date, tz: string): string {
  const diff = now.getTime() - date.getTime();
  if (diff < MINUTE) return "Just now";
  if (diff < 60 * MINUTE) return `${Math.floor(diff / MINUTE)} min ago`;
  const today = dayKey(now, tz);
  const then = dayKey(date, tz);
  if (then === today) return `${Math.floor(diff / (60 * MINUTE))} h ago`;
  if (then === dayKeyOffset(today, -1)) return "Yesterday";
  const days = Math.max(2, Math.round(diff / DAY));
  return `${days} days ago`;
}

function clockLabel(date: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }).format(date).toUpperCase();
}

export function futureLabel(date: Date, now: Date, tz: string): string {
  if (date.getTime() <= now.getTime()) return "now";
  const today = dayKey(now, tz);
  const target = dayKey(date, tz);
  if (target === today) return `today at ${clockLabel(date, tz)}`;
  if (target === dayKeyOffset(today, 1)) return `tomorrow at ${clockLabel(date, tz)}`;
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(date);
}

export function dueLabel(progress: ReviewProgress | undefined, now: Date): string {
  if (!progress) return "New";
  const overdueDays = Math.floor((now.getTime() - progress.nextReviewAt.getTime()) / DAY);
  return overdueDays >= 1 ? `Overdue ${overdueDays}d` : "Due now";
}

// ───────────────────────────── mastery ─────────────────────────────

const RATING_SCORE: Record<string, number> = { again: 20, hard: 50, good: 80, easy: 95 };

export function cardMastery(progress: ReviewProgress | undefined, now: Date): number {
  if (!progress) return 0;
  const base = RATING_SCORE[progress.rating] ?? 50;
  let score = Math.min(100, base + 3 * Math.max(progress.repetitions - 1, 0));
  // Knowledge fades if a review is left well past its due date.
  if (now.getTime() - progress.nextReviewAt.getTime() > 7 * DAY) score *= 0.85;
  return score;
}

function latestAttempts(attempts: LanguageAttempt[]) {
  const byItem = new Map<string, LanguageAttempt[]>();
  for (const attempt of [...attempts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())) {
    const list = byItem.get(attempt.itemId) ?? [];
    list.push(attempt);
    byItem.set(attempt.itemId, list);
  }
  return byItem;
}

function itemMastery(history: LanguageAttempt[] | undefined): number {
  if (!history || history.length === 0) return 0;
  if (!history[0].correct) return 30;
  return history[1]?.correct ? 100 : 85;
}

export type TopicStatus = "strong" | "improving" | "needs-attention" | "not-started";

export interface TopicState {
  id: string;
  subjectId: string;
  name: string;
  mastery: number;
  status: TopicStatus;
  dueCount: number;
  revisedCount: number;
  notDoneCount: number;
  needsReviewCount: number;
  hasContent: boolean;
}

export interface Snapshot {
  now: Date;
  progressByCard: Map<string, ReviewProgress>;
  attemptsByItem: Map<string, LanguageAttempt[]>;
}

export function makeSnapshot(progress: ReviewProgress[], attempts: LanguageAttempt[], now = new Date()): Snapshot {
  return { now, progressByCard: new Map(progress.map((row) => [row.cardId, row])), attemptsByItem: latestAttempts(attempts) };
}

const statusFor = (mastery: number, started: boolean): TopicStatus => {
  if (!started) return "not-started";
  if (mastery >= 75) return "strong";
  if (mastery >= 50) return "improving";
  return "needs-attention";
};

export function topicStates(subjectId: string, snap: Snapshot): TopicState[] {
  return topicsBySubject(subjectId).map((topic) => {
    const topicCards = cards.filter((card) => card.subjectId === subjectId && card.topicId === topic.id);
    const topicItems = languageItems.filter((item) => item.subjectId === subjectId && item.topicId === topic.id);
    const cardRows = topicCards.map((card) => snap.progressByCard.get(card.id));
    const itemRows = topicItems.map((item) => snap.attemptsByItem.get(item.id));
    const scores = [...cardRows.map((row) => cardMastery(row, snap.now)), ...itemRows.map(itemMastery)];
    const revisedCount = cardRows.filter(Boolean).length + itemRows.filter((h) => h && h.length > 0).length;
    const notDoneCount = scores.length - revisedCount;
    const needsReviewCount =
      cardRows.filter((row) => row && row.nextReviewAt <= snap.now).length +
      itemRows.filter((h) => h && h.length > 0 && !h[0].correct).length;
    const mastery = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    return {
      ...topic,
      mastery,
      status: statusFor(mastery, revisedCount > 0),
      dueCount: needsReviewCount + notDoneCount,
      revisedCount,
      notDoneCount,
      needsReviewCount,
      hasContent: scores.length > 0,
    };
  });
}

export function subjectMastery(states: TopicState[]): number {
  const withContent = states.filter((state) => state.hasContent);
  if (!withContent.length) return 0;
  return Math.round(withContent.reduce((sum, state) => sum + state.mastery, 0) / withContent.length);
}

export function subjectSummaries(snap: Snapshot) {
  return subjects.map((subject) => {
    const states = topicStates(subject.id, snap);
    return {
      id: subject.id,
      code: subject.code,
      name: subject.name,
      category: subject.category,
      accent: subject.accent,
      mastery: subjectMastery(states),
      topicCount: states.length,
      states,
    };
  });
}

// ───────────────────────────── review queue ─────────────────────────────

const DIFFICULTY_ORDER = { easy: 0, medium: 1, hard: 2 } as const;

/** New cards in a sensible teaching order: easier first, alternating subjects. */
function orderNewCards(list: CardContent[]): CardContent[] {
  const bySubject = new Map<string, CardContent[]>();
  for (const card of [...list].sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty])) {
    const group = bySubject.get(card.subjectId) ?? [];
    group.push(card);
    bySubject.set(card.subjectId, group);
  }
  const groups = [...bySubject.values()];
  const ordered: CardContent[] = [];
  for (let i = 0; groups.some((group) => i < group.length); i++) {
    for (const group of groups) if (group[i]) ordered.push(group[i]);
  }
  return ordered;
}

/** Number of distinct cards seen for the first time today. */
export function newCardsIntroducedToday(events: ReviewEvent[], tz: string, now: Date): number {
  const firstSeen = new Map<string, Date>();
  for (const event of events) {
    const seen = firstSeen.get(event.cardId);
    if (!seen || event.createdAt < seen) firstSeen.set(event.cardId, event.createdAt);
  }
  const today = dayKey(now, tz);
  let count = 0;
  for (const date of firstSeen.values()) if (dayKey(date, tz) === today) count++;
  return count;
}

export function buildQueue(
  snap: Snapshot,
  newIntroducedToday: number,
  filter: { subjectId?: string; topicId?: string } = {},
) {
  const inScope = cards.filter(
    (card) => (!filter.subjectId || card.subjectId === filter.subjectId) && (!filter.topicId || card.topicId === filter.topicId),
  );
  const due = inScope
    .filter((card) => {
      const row = snap.progressByCard.get(card.id);
      return row && row.nextReviewAt <= snap.now;
    })
    .sort((a, b) => snap.progressByCard.get(a.id)!.nextReviewAt.getTime() - snap.progressByCard.get(b.id)!.nextReviewAt.getTime());
  const unseen = orderNewCards(inScope.filter((card) => !snap.progressByCard.has(card.id)));
  // A learner who deliberately opens one topic gets all of it; otherwise new cards are rationed per day.
  const newAllowance = filter.topicId ? unseen.length : Math.max(NEW_CARDS_PER_DAY - newIntroducedToday, 0);
  return [...due, ...unseen.slice(0, newAllowance)].map((card) => {
    const row = snap.progressByCard.get(card.id);
    return { ...card, isNew: !row, dueLabel: dueLabel(row, snap.now) };
  });
}

// ───────────────────────────── streaks and time ─────────────────────────────

export function streakDays(activityDates: Date[], tz: string, now: Date): number {
  const days = new Set(activityDates.map((date) => dayKey(date, tz)));
  let cursor = dayKey(now, tz);
  // Today not studied yet doesn't break the streak until the day is over.
  if (!days.has(cursor)) cursor = dayKeyOffset(cursor, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = dayKeyOffset(cursor, -1);
  }
  return streak;
}

export function minutesBetween(
  rows: Array<{ createdAt: Date; secondsSpent: number }>,
  tz: string,
  now: Date,
  days: number,
): number {
  const today = dayKey(now, tz);
  const oldest = dayKeyOffset(today, -(days - 1));
  const seconds = rows
    .filter((row) => {
      const key = dayKey(row.createdAt, tz);
      return key >= oldest && key <= today;
    })
    .reduce((sum, row) => sum + Math.min(row.secondsSpent, MAX_SECONDS_PER_ITEM), 0);
  return Math.round(seconds / 60);
}
