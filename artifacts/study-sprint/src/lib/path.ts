import { notesForSubject, topicsBySubject, type RevisionNote } from '@workspace/study-core';
import { partItemsFor } from './lessons';

/**
 * The learning path for a subject: one stop per note, grouped into chapters (syllabus topics),
 * with a checkpoint at the end of each chapter.
 *
 * A note stop is done when the note has been read and its short lesson finished.
 * A checkpoint is done when its lesson is finished.
 */
export interface Stop {
  key: string;
  kind: 'note' | 'checkpoint';
  subjectId: string;
  topicId: string;
  chapter: number;
  note?: RevisionNote;
  title: string;
  read: boolean;
  practised: boolean;
  done: boolean;
  /** where tapping "start" goes next */
  href: string;
}
export interface Chapter { topicId: string; name: string; stops: Stop[]; done: number; total: number }
export interface Path { subjectId: string; chapters: Chapter[]; stops: Stop[]; nextIndex: number; done: number }

export const stopKey = (noteId: string) => `stop:${noteId}`;
export const checkpointKey = (subjectId: string, topicId: string) => `checkpoint:${subjectId}:${topicId}`;
export const lessonUrl = (s: Stop) => (s.kind === 'note' ? `/lesson?type=stop&subject=${s.subjectId}&topic=${s.topicId}&note=${s.note!.id}` : `/lesson?type=checkpoint&subject=${s.subjectId}&topic=${s.topicId}`);

export function buildPath(subjectId: string, notesRead: Record<string, string>, nodes: Record<string, string>): Path {
  const notes = notesForSubject(subjectId);
  const names = new Map(topicsBySubject(subjectId).map((t) => [t.id, t.name]));
  const order: string[] = [];
  for (const n of notes) if (!order.includes(n.topicId)) order.push(n.topicId);
  const chapters: Chapter[] = [];
  const stops: Stop[] = [];
  order.forEach((topicId, chapter) => {
    const chapterStops: Stop[] = notes.filter((n) => n.topicId === topicId).map((note) => {
      const read = Boolean(notesRead[note.id]);
      const practised = Boolean(nodes[stopKey(note.id)]);
      const stop: Stop = { key: stopKey(note.id), kind: 'note', subjectId, topicId, chapter, note, title: note.title, read, practised, done: read && practised, href: '' };
      stop.href = read ? lessonUrl(stop) : `/notes/${note.id}?from=path`;
      return stop;
    });
    // the language subjects have no exam-style topic questions; their chapters end without a checkpoint
    const hasCheckpoint = (subjectId !== 'english' && subjectId !== 'urdu') || partItemsFor(subjectId, topicId).length > 0;
    if (hasCheckpoint) {
      // earlier versions recorded "practice:<subject>:<topic>": count it as the checkpoint
      const done = Boolean(nodes[checkpointKey(subjectId, topicId)] || nodes[`practice:${subjectId}:${topicId}`]);
      const cp: Stop = { key: checkpointKey(subjectId, topicId), kind: 'checkpoint', subjectId, topicId, chapter, title: `${names.get(topicId) ?? topicId}: checkpoint`, read: true, practised: done, done, href: '' };
      cp.href = lessonUrl(cp);
      chapterStops.push(cp);
    }
    stops.push(...chapterStops);
    chapters.push({ topicId, name: names.get(topicId) ?? topicId, stops: chapterStops, done: chapterStops.filter((s) => s.done).length, total: chapterStops.length });
  });
  const nextIndex = stops.findIndex((s) => !s.done);
  return { subjectId, chapters, stops, nextIndex: nextIndex === -1 ? stops.length : nextIndex, done: stops.filter((s) => s.done).length };
}

/** The next thing to do on a subject's path, for reminders and the widget. */
export function nextStepFor(subjectId: string, notesRead: Record<string, string>, nodes: Record<string, string>): { label: string; url: string } | null {
  const path = buildPath(subjectId, notesRead, nodes);
  const s = path.stops[path.nextIndex];
  if (!s) return null;
  return { label: s.kind === 'checkpoint' ? s.title : s.read ? `Practise: ${s.title}` : `Read: ${s.title}`, url: s.href };
}
