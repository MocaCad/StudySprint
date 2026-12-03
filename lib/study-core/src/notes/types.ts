/**
 * Revision notes. Written for Study Sprint against the official syllabuses; nothing is copied
 * from other websites. Inline text supports **bold**; everything else is plain Unicode.
 */
export type NoteBlock =
  | { kind: "text"; text: string }
  | { kind: "points"; title?: string; items: string[] }
  | { kind: "formula"; title?: string; items: string[]; given?: boolean }
  | { kind: "example"; title?: string; question: string; steps: string[]; answer: string }
  | { kind: "tip"; text: string }
  | { kind: "mistake"; text: string }
  | { kind: "table"; title?: string; header: string[]; rows: string[][] };

export interface RevisionNote {
  id: string;
  subjectId: string;
  topicId: string;
  /** Syllabus reference, e.g. "1.8" */
  ref: string;
  title: string;
  /** One-line summary shown in lists */
  summary: string;
  blocks: NoteBlock[];
}

export const text = (t: string): NoteBlock => ({ kind: "text", text: t });
export const points = (items: string[], title?: string): NoteBlock => ({ kind: "points", items, title });
export const formula = (items: string[], opts: { title?: string; given?: boolean } = {}): NoteBlock => ({ kind: "formula", items, ...opts });
export const example = (question: string, steps: string[], answer: string, title?: string): NoteBlock => ({ kind: "example", question, steps, answer, title });
export const tip = (t: string): NoteBlock => ({ kind: "tip", text: t });
export const mistake = (t: string): NoteBlock => ({ kind: "mistake", text: t });
export const table = (header: string[], rows: string[][], title?: string): NoteBlock => ({ kind: "table", header, rows, title });
