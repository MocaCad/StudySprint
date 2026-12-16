import { notesForSubject } from '@workspace/study-core';
import { GAME_KEY, dayKey, getGame, reloadGame } from './gamify';
import { stopKey } from './path';
import { getStudyProgress, reloadStudyProgress } from './study-progress';

/**
 * Sample progress for screenshots (opened with ?demo=1). Only runs on a fresh install with no
 * progress at all, so it can never overwrite real work.
 */
export function seedDemoIfEmpty() {
  const game = getGame(); const progress = getStudyProgress();
  if (game.totalXp > 0 || Object.keys(progress.notesRead).length > 0) return false;
  const now = new Date(); const notesRead: Record<string, string> = {}; const nodes: Record<string, string> = {};
  const mark = (subjectId: string, n: number, practised: number) => notesForSubject(subjectId).slice(0, n).forEach((note, i) => { notesRead[note.id] = now.toISOString(); if (i < practised) nodes[stopKey(note.id)] = now.toISOString(); });
  mark('maths', 9, 8); mark('physics', 4, 3); mark('chemistry', 2, 2);
  const xpByDay: Record<string, number> = {};
  for (let d = 1; d <= 5; d++) { const day = new Date(now); day.setDate(now.getDate() - d); xpByDay[dayKey(day)] = 20 + d * 7; }
  const total = Object.values(xpByDay).reduce((a, b) => a + b, 0);
  try {
    window.localStorage.setItem('study-sprint:study-progress:v1', JSON.stringify({ ...progress, notesRead }));
    window.localStorage.setItem(GAME_KEY, JSON.stringify({ ...game, xpByDay, totalXp: total, nodes, lessons: 11, perfectLessons: 3, bestStreak: 5, seeded: true, checkedThrough: '' }));
  } catch { return false; }
  reloadStudyProgress(); reloadGame();
  return true;
}
