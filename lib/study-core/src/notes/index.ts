import { mathsNotes } from "./maths";
import { chemistryNotes, computerScienceNotes, physicsNotes } from "./sciences";
import type { RevisionNote } from "./types";

export * from "./types";

export const revisionNotes: RevisionNote[] = [...mathsNotes, ...physicsNotes, ...chemistryNotes, ...computerScienceNotes];
export const noteById = new Map(revisionNotes.map((note) => [note.id, note]));
export const notesForSubject = (subjectId: string) => revisionNotes.filter((note) => note.subjectId === subjectId);
export * from "./simple";
export * from "./embeds";
