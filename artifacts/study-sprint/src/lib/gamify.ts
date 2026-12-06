import { useSyncExternalStore } from 'react';

/**
 * Streaks, XP, streak freezes, badges and per-topic accuracy, kept on this device.
 * Every study action awards XP through `award()`, which is what keeps the streak alive.
 */
export const GAME_KEY = 'study-sprint:game:v1';

export type XpGoal = 20 | 30 | 50 | 80;
export const XP_GOALS: { value: XpGoal; label: string; note: string }[] = [
  { value: 20, label: 'Casual', note: 'about 10 minutes' },
  { value: 30, label: 'Regular', note: 'about 15 minutes' },
  { value: 50, label: 'Serious', note: 'about 25 minutes' },
  { value: 80, label: 'Intense', note: 'about 40 minutes' },
];

export type XpSource = 'lesson' | 'note' | 'question' | 'flashcard' | 'focus' | 'bonus';

export interface TopicStat { right: number; wrong: number; last: string }

export interface Mistake { kind: 'gap' | 'part'; ref: string; subjectId: string; topicId: string; at: string }

export interface GameState {
  xpGoal: XpGoal;
  totalXp: number;
  /** YYYY-MM-DD (local) → XP earned that day */
  xpByDay: Record<string, number>;
  /** YYYY-MM-DD → minutes of focus sessions */
  focusByDay: Record<string, number>;
  freezes: number;
  /** days covered by a streak freeze */
  frozenDays: string[];
  /** last day the streak was reconciled (freezes applied) */
  checkedThrough: string;
  /** highest streak multiple of 7 that already paid out a freeze */
  freezePaidAt: number;
  /** `${subjectId}:${topicId}` → answers right/wrong in lessons */
  topics: Record<string, TopicStat>;
  /** lesson node key → ISO date completed */
  nodes: Record<string, string>;
  mistakes: Mistake[];
  badges: Record<string, string>;
  lessons: number;
  perfectLessons: number;
  focusSessions: number;
  bestStreak: number;
  /** study days from before XP existed (flashcard history), so an existing streak carries over */
  carried: string[];
  seeded: boolean;
}

const DEFAULT: GameState = {
  xpGoal: 30, totalXp: 0, xpByDay: {}, focusByDay: {}, freezes: 1, frozenDays: [], checkedThrough: '', freezePaidAt: 0,
  topics: {}, nodes: {}, mistakes: [], badges: {}, lessons: 0, perfectLessons: 0, focusSessions: 0, bestStreak: 0, carried: [], seeded: false,
};

export const dayKey = (date = new Date()) => {
  const y = date.getFullYear(); const m = String(date.getMonth() + 1).padStart(2, '0'); const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};
const addDays = (key: string, days: number) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + days)); };

const listeners = new Set<() => void>();
function read(): GameState {
  try {
    const raw = window.localStorage.getItem(GAME_KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return { ...DEFAULT, ...parsed, mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(-200) : [], carried: Array.isArray(parsed.carried) ? parsed.carried : [], frozenDays: Array.isArray(parsed.frozenDays) ? parsed.frozenDays : [] };
  } catch { return { ...DEFAULT }; }
}
let state: GameState = typeof window === 'undefined' ? { ...DEFAULT } : read();

function commit(next: GameState) {
  state = next;
  try { window.localStorage.setItem(GAME_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
  window.dispatchEvent(new CustomEvent('study-sprint:game-changed'));
}

export const useGame = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => DEFAULT);
export const getGame = () => state;
export function reloadGame() { state = read(); listeners.forEach((l) => l()); }

const active = (s: GameState, key: string) => (s.xpByDay[key] ?? 0) > 0 || s.frozenDays.includes(key) || s.carried.includes(key);

/** Current streak: consecutive active (or frozen) days ending today, or yesterday if today isn't done yet. */
export function streakOf(s: GameState, today = dayKey()): number {
  let cursor = active(s, today) ? today : addDays(today, -1);
  let n = 0;
  while (active(s, cursor)) { n++; cursor = addDays(cursor, -1); if (n > 3650) break; }
  return n;
}

/**
 * Spend streak freezes on any fully missed days since the last check (Duolingo-style), so a
 * missed day doesn't reset a streak while a freeze is available.
 */
export function reconcileStreak(now = new Date()) {
  const today = dayKey(now);
  const yesterday = addDays(today, -1);
  const s = { ...state, frozenDays: [...state.frozenDays] };
  const lastActive = [...Object.keys(s.xpByDay).filter((k) => (s.xpByDay[k] ?? 0) > 0), ...s.carried, ...s.frozenDays].sort().pop();
  if (!lastActive || s.checkedThrough === yesterday) { if (s.checkedThrough !== yesterday) commit({ ...s, checkedThrough: yesterday }); return; }
  // Missed days since the streak was last alive. Freezes only get spent if they can save the
  // whole gap; otherwise the streak is lost anyway and the freezes are kept.
  const missed: string[] = [];
  for (let cursor = addDays(lastActive, 1); cursor <= yesterday; cursor = addDays(cursor, 1)) if (!active(s, cursor)) missed.push(cursor);
  if (missed.length > 0 && missed.length <= s.freezes) { s.freezes -= missed.length; s.frozenDays.push(...missed); }
  s.frozenDays = s.frozenDays.slice(-60);
  commit({ ...s, checkedThrough: yesterday });
}

export interface AwardResult { xp: number; goalJustMet: boolean; streak: number; newBadges: Badge[] }

/** Add XP for a study action. Returns what changed so the UI can celebrate. */
export function award(xp: number, _source: XpSource): AwardResult {
  const today = dayKey();
  const before = state.xpByDay[today] ?? 0;
  const s: GameState = { ...state, xpByDay: { ...state.xpByDay, [today]: before + xp }, totalXp: state.totalXp + xp };
  const streak = streakOf(s, today);
  s.bestStreak = Math.max(s.bestStreak, streak);
  // a streak freeze for every 7 days of streak (hold up to 2)
  const milestone = Math.floor(streak / 7) * 7;
  if (milestone > s.freezePaidAt) { s.freezePaidAt = milestone; s.freezes = Math.min(2, s.freezes + 1); }
  if (streak < s.freezePaidAt) s.freezePaidAt = Math.floor(streak / 7) * 7;
  const newBadges = checkBadges(s);
  commit(s);
  return { xp, goalJustMet: before < s.xpGoal && before + xp >= s.xpGoal, streak, newBadges };
}

/** One-off: carry over a streak earned with flashcards before XP existed. */
export function seedStreak(days: number, studiedToday: boolean) {
  if (state.seeded) return;
  const today = dayKey();
  const end = studiedToday ? today : addDays(today, -1);
  const carried = days > 0 ? Array.from({ length: Math.min(days, 400) }, (_, i) => addDays(end, -i)) : [];
  const s = { ...state, carried, seeded: true };
  s.bestStreak = Math.max(s.bestStreak, streakOf(s, today));
  s.freezePaidAt = Math.floor(streakOf(s, today) / 7) * 7;
  commit(s);
}

export function setXpGoal(goal: XpGoal) { commit({ ...state, xpGoal: goal }); }

export function recordAnswer(subjectId: string, topicId: string, right: boolean, mistake?: Omit<Mistake, 'at' | 'subjectId' | 'topicId'>) {
  const key = `${subjectId}:${topicId}`;
  const prev = state.topics[key] ?? { right: 0, wrong: 0, last: '' };
  const topics = { ...state.topics, [key]: { right: prev.right + (right ? 1 : 0), wrong: prev.wrong + (right ? 0 : 1), last: new Date().toISOString() } };
  let mistakes = state.mistakes;
  if (mistake) {
    mistakes = mistakes.filter((m) => m.ref !== mistake.ref);
    if (!right) mistakes = [...mistakes, { ...mistake, subjectId, topicId, at: new Date().toISOString() }].slice(-200);
  }
  commit({ ...state, topics, mistakes });
}

export function completeLesson(nodeKey: string | undefined, perfect: boolean) {
  const s: GameState = { ...state, lessons: state.lessons + 1, perfectLessons: state.perfectLessons + (perfect ? 1 : 0), nodes: nodeKey ? { ...state.nodes, [nodeKey]: new Date().toISOString() } : state.nodes };
  const newBadges = checkBadges(s);
  commit(s);
  return newBadges;
}

export function logFocus(minutes: number) {
  const today = dayKey();
  const s: GameState = { ...state, focusSessions: state.focusSessions + 1, focusByDay: { ...state.focusByDay, [today]: (state.focusByDay[today] ?? 0) + minutes } };
  commit(s);
}

/** Topic accuracy (0–1) or null if not enough answers yet. */
export function accuracy(stat?: TopicStat): number | null {
  if (!stat) return null;
  const n = stat.right + stat.wrong;
  return n >= 2 ? stat.right / n : null;
}

/** Topics to work on first: lowest accuracy with at least two answers. */
export function weakTopics(s: GameState, subjectId?: string, limit = 4): { subjectId: string; topicId: string; accuracy: number }[] {
  return Object.entries(s.topics)
    .map(([key, stat]) => { const [sub, topic] = key.split(':'); return { subjectId: sub, topicId: topic, accuracy: accuracy(stat) }; })
    .filter((t): t is { subjectId: string; topicId: string; accuracy: number } => t.accuracy !== null && t.accuracy < 0.85 && (!subjectId || t.subjectId === subjectId))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);
}

export const levelOf = (xp: number) => { let level = 1; let need = 60; let left = xp; while (left >= need) { left -= need; level++; need = Math.round(need * 1.25); } return { level, into: left, need }; };

export function lastNDays(n: number, today = dayKey()) { return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1)); }

// ───────────────────────────── badges ─────────────────────────────

export interface Badge { id: string; title: string; detail: string; icon: string }
export const BADGES: (Badge & { test: (s: GameState) => boolean })[] = [
  { id: 'first-lesson', title: 'First steps', detail: 'Finish your first lesson', icon: '🎯', test: (s) => s.lessons >= 1 },
  { id: 'streak-3', title: 'Warming up', detail: 'Reach a 3-day streak', icon: '🔥', test: (s) => s.bestStreak >= 3 },
  { id: 'streak-7', title: 'One week strong', detail: 'Reach a 7-day streak', icon: '📅', test: (s) => s.bestStreak >= 7 },
  { id: 'streak-30', title: 'Unstoppable', detail: 'Reach a 30-day streak', icon: '🏔️', test: (s) => s.bestStreak >= 30 },
  { id: 'xp-500', title: 'Getting serious', detail: 'Earn 500 XP', icon: '⚡', test: (s) => s.totalXp >= 500 },
  { id: 'xp-2000', title: 'Heavy lifter', detail: 'Earn 2,000 XP', icon: '🏋️', test: (s) => s.totalXp >= 2000 },
  { id: 'perfect-5', title: 'Sharp', detail: 'Finish 5 lessons with no mistakes', icon: '💎', test: (s) => s.perfectLessons >= 5 },
  { id: 'lessons-25', title: 'Regular', detail: 'Finish 25 lessons', icon: '📚', test: (s) => s.lessons >= 25 },
  { id: 'focus-5', title: 'Deep worker', detail: 'Complete 5 focus sessions', icon: '🧠', test: (s) => s.focusSessions >= 5 },
];
function checkBadges(s: GameState): Badge[] {
  const earned: Badge[] = [];
  const badges = { ...s.badges };
  for (const b of BADGES) if (!badges[b.id] && b.test(s)) { badges[b.id] = new Date().toISOString(); earned.push(b); }
  s.badges = badges;
  return earned;
}
