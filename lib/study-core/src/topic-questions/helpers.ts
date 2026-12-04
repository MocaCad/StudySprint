import type { DiagramSpec } from "../diagrams";
import type { PracticeQuestion, QuestionDifficulty, QuestionPart } from "../questions";

export const part = (label: string, prompt: string, marks: number, answer: string, working: string[] = [], diagram?: DiagramSpec): QuestionPart => ({ label, prompt, marks, answer, working, ...(diagram ? { diagram } : {}) });

export const maker = (setId: string, subjectId: string) =>
  (topicId: string, number: string, difficulty: QuestionDifficulty, stem: string | undefined, parts: QuestionPart[], opts: { calculator?: boolean; diagram?: DiagramSpec } = {}): PracticeQuestion => ({
    id: `${setId}-${topicId}-${number}`, setId, subjectId, topicId, number, difficulty, calculator: opts.calculator ?? true, stem, parts, ...(opts.diagram ? { diagram: opts.diagram } : {}),
  });
