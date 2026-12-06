import { useSyncExternalStore } from 'react';
import { practiceQuestions } from '@workspace/study-core';
import { earn } from '@/components/celebrate';
import { recordAnswer } from './gamify';

/**
 * Notes read and self-marked question scores. Stored on this device (localStorage) in both
 * the server and standalone builds, and included in the standalone backup file.
 */
export const STUDY_PROGRESS_KEY = 'study-sprint:study-progress:v1';

export interface StudyProgress {
  /** noteId → ISO date it was marked as read */
  notesRead: Record<string, string>;
  /** `${questionId}:${partLabel}` → marks awarded */
  partScores: Record<string, number>;
}

const EMPTY: StudyProgress = { notesRead: {}, partScores: {} };
const listeners = new Set<() => void>();

function read(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STUDY_PROGRESS_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      notesRead: parsed.notesRead && typeof parsed.notesRead === 'object' ? parsed.notesRead : {},
      partScores: parsed.partScores && typeof parsed.partScores === 'object' ? parsed.partScores : {},
    };
  } catch {
    return EMPTY;
  }
}

let current: StudyProgress = typeof window === 'undefined' ? EMPTY : read();

function commit(next: StudyProgress) {
  current = next;
  try {
    window.localStorage.setItem(STUDY_PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: keep for this session only.
  }
  listeners.forEach((listener) => listener());
}

export const getStudyProgress = () => current;

export function reloadStudyProgress() {
  current = read();
  listeners.forEach((listener) => listener());
}

export function useStudyProgress(): StudyProgress {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => EMPTY,
  );
}

export const partKey = (questionId: string, label: string) => `${questionId}:${label || '-'}`;

export function setNoteRead(noteId: string, isRead: boolean) {
  if (isRead && !current.notesRead[noteId]) earn(5, 'note');
  const notesRead = { ...current.notesRead };
  if (isRead) notesRead[noteId] = new Date().toISOString();
  else delete notesRead[noteId];
  commit({ ...current, notesRead });
}

export function setPartScore(questionId: string, label: string, score: number | null) {
  if (score !== null && current.partScores[partKey(questionId, label)] === undefined) {
    earn(2, 'question');
    const question = practiceQuestions.find((q) => q.id === questionId);
    const part = question?.parts.find((p) => p.label === label);
    if (question && part) recordAnswer(question.subjectId, question.topicId, score / part.marks >= 0.5);
  }
  const partScores = { ...current.partScores };
  if (score === null) delete partScores[partKey(questionId, label)];
  else partScores[partKey(questionId, label)] = score;
  commit({ ...current, partScores });
}

export function clearScores(questionIds: string[]) {
  const prefixes = questionIds.map((id) => `${id}:`);
  const partScores = Object.fromEntries(Object.entries(current.partScores).filter(([key]) => !prefixes.some((prefix) => key.startsWith(prefix))));
  commit({ ...current, partScores });
}
