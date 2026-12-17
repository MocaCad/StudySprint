/**
 * Revision notes. Written for Study Sprint against the official syllabuses; nothing is copied
 * from other websites. Inline text supports **bold**; everything else is plain Unicode.
 */
import type { DiagramSpec } from "../diagrams";

/** Interactive explorers drawn by the app (see artifacts/study-sprint/src/components/interactive). */
export type InteractiveWidget =
  | "right-triangle" | "line-explorer" | "quadratic-explorer" | "circle-theorem" | "venn-explorer" | "parallel-angles"
  | "sector-explorer" | "transformations" | "vector-explorer" | "stats-explorer" | "wave-explorer" | "circuit-explorer"
  | "motion-graph" | "half-life" | "refraction"
  // Paper 4 virtual labs
  | "lab-micrometer" | "lab-pendulum" | "lab-density" | "lab-spring" | "lab-cooling" | "lab-pins" | "lab-wire" | "lab-bestfit" | "lab-errors"
  | "lab-titration" | "lab-rates" | "lab-thermometric" | "lab-cations" | "lab-anions" | "lab-chromatography" | "lab-salts";
export type NoteBlock =
  | { kind: "text"; text: string }
  | { kind: "points"; title?: string; items: string[] }
  | { kind: "formula"; title?: string; items: string[]; given?: boolean }
  | { kind: "example"; title?: string; question: string; steps: string[]; answer: string }
  | { kind: "tip"; text: string }
  | { kind: "mistake"; text: string }
  | { kind: "table"; title?: string; header: string[]; rows: string[][] }
  | { kind: "diagram"; spec: DiagramSpec; caption?: string }
  | { kind: "interactive"; widget: InteractiveWidget; title?: string }
  /** A drawn figure kept in public/ (src is relative to the site root, e.g. "notes-img/physics/pendulum.webp"). */
  | { kind: "image"; src: string; alt: string; w: number; h: number; caption?: string }
  /** A sentence that can be written in the exam as it stands; `cue` is the situation it answers. */
  | { kind: "exam"; text: string; cue?: string }
  /** A topic squeezed into chains of arrows ("A → B → C"), one chain per item. */
  | { kind: "flow"; title?: string; items: string[] };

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
export const diagram = (spec: DiagramSpec, caption?: string): NoteBlock => ({ kind: "diagram", spec, caption });
export const interactive = (widget: InteractiveWidget, title?: string): NoteBlock => ({ kind: "interactive", widget, title });
export const image = (src: string, alt: string, size: [number, number], caption?: string): NoteBlock => ({ kind: "image", src, alt, w: size[0], h: size[1], ...(caption ? { caption } : {}) });
export const exam = (text: string, cue?: string): NoteBlock => ({ kind: "exam", text, ...(cue ? { cue } : {}) });
export const flow = (items: string[], title = "In arrows"): NoteBlock => ({ kind: "flow", items, title });
