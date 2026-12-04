import { chemistryNotes } from "./chemistry";
import { computerScienceNotes } from "./computer-science";
import { englishNotes, urduNotes } from "./languages";
import { mathsNotes } from "./maths";
import { physicsNotes } from "./physics";
import type { RevisionNote } from "./types";

export * from "./types";

export const revisionNotes: RevisionNote[] = [...mathsNotes, ...physicsNotes, ...chemistryNotes, ...computerScienceNotes, ...englishNotes, ...urduNotes];
export const noteById = new Map(revisionNotes.map((note) => [note.id, note]));
export const notesForSubject = (subjectId: string) => revisionNotes.filter((note) => note.subjectId === subjectId);
export * from "./simple";
export * from "./embeds";
