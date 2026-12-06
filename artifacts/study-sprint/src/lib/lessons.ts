import { notesForSubject, questionsForTopic, topicsBySubject, type NoteBlock, type PracticeQuestion, type RevisionNote } from '@workspace/study-core';
import { getGame, weakTopics } from './gamify';

/**
 * Lesson items for the Duolingo-style lesson player.
 *
 * "Fill the gap" items follow the method from the worked-solution sheets in Python Programmer's
 * "A math GENIUS taught me how to learn anything": you see a worked solution with the next line
 * missing, work it out yourself, then check it. Practice items are topic-question parts, checked
 * automatically when the answer is a number and self-marked otherwise.
 */

export interface GapItem {
  kind: 'gap';
  id: string;
  subjectId: string;
  topicId: string;
  noteId: string;
  question: string;
  /** steps shown before the gap */
  shown: string[];
  /** the line with the gap: text before, maths before the gap, and what follows */
  gap: { pre: string; math: string; sign: string; unit: string; post: string; isAnswer: boolean };
  target: Target;
  /** the full worked solution, revealed after checking */
  steps: string[];
  answer: string;
}

export interface PartItem {
  kind: 'part';
  id: string;
  subjectId: string;
  topicId: string;
  question: PracticeQuestion;
  partIndex: number;
  /** set when the answer is a number that can be checked automatically */
  target?: Target;
  /** what goes round the typed number, e.g. "x =" before and " km/h" after */
  lead?: string;
  unit?: string;
}

export type LessonItem = GapItem | PartItem;

export interface Target { value: number; display: string; decimals: number; approx: boolean }

const strip = (s: string) => s.replace(/[⟦⟧]/g, '').replace(/\*\*/g, '');

const NUM = String.raw`[−-]?\$?(?:\d{1,3}(?:[ ,]\d{3})+|\d+)(?:\.\d+(?: \d{1,3})*)?(?:\/\d+)?%?…?`;
const UNIT = String.raw`(?:\s?(?:cm|mm|km|m|kg|g|mg|s|h|min|ml|l|N|J|W|V|A|Ω|Pa|Hz|°|°C|K|mol|cents|units|hours|minutes|seconds|days|years|rupees)(?:[²³]|\/s²?|\/h|\/kg|\/m³|\/cm³)?)?`;
const ENDS_WITH_NUMBER = new RegExp(`^(.*[=≈]\\s*)(${NUM})(${UNIT})$`);
const ANSWER_NUMBER = new RegExp(`^((?:[A-Za-z][A-Za-z₀-₉]*\\s*=\\s*)?)(${NUM})(${UNIT})(.*)$`);

/** Parse the numbers used in content and typed by learners: 12 000, 1,200, 0.000 3, $40, 22.5%, 4/11, −3. */
export function parseNumber(raw: string): number | null {
  let s = raw.trim().replace(/[−–]/g, '-').replace(/\$/g, '').replace(/…/g, '').replace(/\s+/g, ' ');
  s = s.replace(/(\d)[ ,](?=\d{3}\b)/g, '$1').replace(/(\.\d+) (\d)/g, '$1$2');
  const pct = s.endsWith('%');
  if (pct) s = s.slice(0, -1);
  s = s.replace(/\s/g, '');
  let value: number;
  const mixed = /^(-?\d+)\s*(\d+)\/(\d+)$/.exec(raw.trim());
  if (mixed) value = Math.sign(Number(mixed[1]) || 1) * (Math.abs(Number(mixed[1])) + Number(mixed[2]) / Number(mixed[3]));
  else if (/^-?\d*\.?\d+\/\d*\.?\d+$/.test(s)) { const [a, b] = s.split('/').map(Number); value = a / b; }
  else if (/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) value = Number(s);
  else return null;
  return Number.isFinite(value) ? value : null;
}

function toTarget(display: string, approx = false): Target | null {
  const value = parseNumber(display);
  if (value === null) return null;
  const decimals = /\.(\d+)/.exec(display.replace(/ /g, ''))?.[1].length ?? 0;
  return { value, display: display.trim(), decimals, approx: approx || display.includes('…') || display.includes('/') };
}

/** Is a typed answer right? Accepts the same value written another way, or a more precise value that rounds to it. */
export function checkNumber(input: string, target: Target): boolean {
  const cleaned = input.trim().replace(/^[a-zA-Z]\s*=\s*/, '').replace(/\s*[a-zA-Z²³°Ω/]+[a-zA-Z²³]*$/g, '');
  const value = parseNumber(cleaned);
  if (value === null) return false;
  if (Math.abs(value - target.value) < 1e-9 * Math.max(1, Math.abs(target.value))) return true;
  const inputDecimals = /\.(\d+)/.exec(cleaned.replace(/ /g, ''))?.[1].length ?? 0;
  const f = 10 ** target.decimals;
  if (!target.display.includes('/') && inputDecimals > target.decimals && Math.round(value * f) === Math.round(target.value * f)) return true;
  // fractions, recurring and approximate answers: three significant figures is enough
  if (target.approx && Number(value.toPrecision(3)) === Number(target.value.toPrecision(3))) return true;
  return false;
}

const PLAIN_RESULT = new RegExp(`([=≈]\\s*)(${NUM})(${UNIT})(?=$|[.,;)](?!\\d)|\\s+(?![×÷+−*/^\\d-]))`, 'g');

/** The part of a calculation just before its last "=", e.g. "60 × 9.8" in "W = 60 × 9.8 = 588". */
const isCalculation = (before: string) => { const seg = before.split(/[=≈]/).pop() ?? ''; return /\d/.test(seg) && /[×÷+−*/^²³√-]/.test(seg); };

function gapsFromExample(note: RevisionNote, block: Extract<NoteBlock, { kind: 'example' }>, index: number): GapItem | null {
  const base = { subjectId: note.subjectId, topicId: note.topicId, noteId: note.id, question: block.question, steps: block.steps, answer: block.answer };
  // Prefer the last working line that ends in a number: work it out from the lines above.
  // Earlier lines only count when they are a calculation, not a list of given values.
  for (let s = block.steps.length - 1; s >= 0; s--) {
    const step = block.steps[s];
    const final = s === block.steps.length - 1;
    const spans = [...step.matchAll(/⟦([^⟧]*)⟧/g)];
    for (let k = spans.length - 1; k >= 0; k--) {
      const m = ENDS_WITH_NUMBER.exec(spans[k][1]);
      if (!m || (!final && !isCalculation(m[1].replace(/\s*[=≈]\s*$/, '')))) continue;
      const target = toTarget(m[2], m[1].includes('≈'));
      if (!target) continue;
      const start = spans[k].index ?? 0;
      return {
        kind: 'gap', id: `gap:${note.id}:${index}:${s}`, ...base,
        shown: block.steps.slice(0, s),
        gap: { pre: step.slice(0, start), math: m[1].replace(/\s*[=≈]\s*$/, ''), sign: m[1].includes('≈') ? '≈' : '=', unit: m[3], post: step.slice(start + spans[k][0].length), isAnswer: false },
        target,
      };
    }
    if (spans.length) continue;
    // plain-text working (sciences): take the last "= number unit" in the line
    const hits = [...step.matchAll(PLAIN_RESULT)];
    const hit = hits[hits.length - 1];
    if (!hit || hit.index === undefined) continue;
    const before = step.slice(0, hit.index);
    if (!final && !isCalculation(before)) continue;
    if (!/[A-Za-z0-9)]\s*$/.test(before)) continue;
    const target = toTarget(hit[2], hit[1].includes('≈'));
    if (!target) continue;
    return {
      kind: 'gap', id: `gap:${note.id}:${index}:${s}`, ...base,
      shown: block.steps.slice(0, s),
      gap: { pre: `${before.trimEnd()} ${hit[1].trim()} `, math: '', sign: '', unit: hit[3], post: step.slice(hit.index + hit[0].length), isAnswer: false },
      target,
    };
  }
  // otherwise hide the final answer when it is a number
  const a = ANSWER_NUMBER.exec(strip(block.answer));
  if (a && block.steps.length && !/^\s*[+−×÷-]/.test(a[4])) {
    const target = toTarget(a[2]);
    if (target) return { kind: 'gap', id: `gap:${note.id}:${index}:answer`, ...base, shown: block.steps, gap: { pre: '', math: a[1].replace(/\s*=\s*$/, ''), sign: '=', unit: a[3], post: a[4], isAnswer: true }, target };
  }
  return null;
}

export function gapItemsFor(subjectId: string, topicId?: string): GapItem[] {
  const items: GapItem[] = [];
  for (const note of notesForSubject(subjectId)) {
    if (topicId && note.topicId !== topicId) continue;
    note.blocks.forEach((block, i) => {
      if (block.kind !== 'example') return;
      const item = gapsFromExample(note, block, i);
      if (item) items.push(item);
    });
  }
  return items;
}

export function partItemsFor(subjectId: string, topicId: string): PartItem[] {
  const items: PartItem[] = [];
  for (const question of questionsForTopic(subjectId, topicId)) {
    question.parts.forEach((part, partIndex) => {
      const a = ANSWER_NUMBER.exec(strip(part.answer));
      const target = a && !a[4].trim() ? toTarget(a[2]) ?? undefined : undefined;
      items.push({ kind: 'part', id: `part:${question.id}:${part.label || '-'}`, subjectId, topicId, question, partIndex, target, lead: target ? a?.[1].replace(/\s*=\s*$/, '') : undefined, unit: target ? a?.[3] : undefined });
    });
  }
  return items;
}

// deterministic shuffle so a lesson doesn't reorder itself on re-render
function shuffle<T>(arr: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177); const j = Math.abs(h) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export type LessonType = 'gaps' | 'practice' | 'weak' | 'mistakes';

export interface LessonSpec { type: LessonType; subjectId?: string; topicId?: string; seed: string }

export function buildLesson(spec: LessonSpec): LessonItem[] {
  const { type, subjectId, topicId, seed } = spec;
  if (type === 'gaps' && subjectId) return shuffle(gapItemsFor(subjectId, topicId), seed).slice(0, 6);
  if (type === 'practice' && subjectId && topicId) {
    const parts = partItemsFor(subjectId, topicId);
    // numeric (auto-checked) parts first, then self-marked ones
    const auto = shuffle(parts.filter((p) => p.target), seed);
    const self = shuffle(parts.filter((p) => !p.target), seed);
    return [...auto.slice(0, 4), ...self.slice(0, 2)].slice(0, 6);
  }
  if (type === 'weak') {
    const weak = weakTopics(getGame(), subjectId, 4);
    const pool: LessonItem[] = [];
    for (const t of weak) pool.push(...shuffle(gapItemsFor(t.subjectId, t.topicId), seed).slice(0, 2), ...shuffle(partItemsFor(t.subjectId, t.topicId).filter((p) => p.target), seed).slice(0, 2));
    return shuffle(pool, seed).slice(0, 8);
  }
  if (type === 'mistakes') {
    const refs = getGame().mistakes.filter((m) => !subjectId || m.subjectId === subjectId).slice(-12).map((m) => m.ref);
    const pool: LessonItem[] = [];
    const bySubjectTopic = new Map<string, LessonItem[]>();
    for (const m of getGame().mistakes) {
      const key = `${m.subjectId}:${m.topicId}`;
      if (!bySubjectTopic.has(key)) bySubjectTopic.set(key, [...gapItemsFor(m.subjectId, m.topicId), ...partItemsFor(m.subjectId, m.topicId)]);
    }
    for (const ref of refs) { for (const list of bySubjectTopic.values()) { const hit = list.find((i) => i.id === ref); if (hit) { pool.push(hit); break; } } }
    return pool.slice(0, 8);
  }
  return [];
}

export const subjectHasGaps = (subjectId: string) => gapItemsFor(subjectId).length > 0;

/** The next unfinished step on a subject's path, for the widget and reminders. */
export function nextStepFor(subjectId: string, notesRead: Record<string, string>, nodes: Record<string, string>): { label: string; url: string } | null {
  const notes = notesForSubject(subjectId);
  const order: string[] = [];
  for (const n of notes) if (!order.includes(n.topicId)) order.push(n.topicId);
  for (const topicId of order) {
    const topicNotes = notes.filter((n) => n.topicId === topicId);
    const name = topicsBySubject(subjectId).find((t) => t.id === topicId)?.name ?? topicId;
    const unread = topicNotes.find((n) => !notesRead[n.id]);
    if (unread) return { label: `Read: ${unread.title}`, url: `/notes/${unread.id}` };
    if (!nodes[`gaps:${subjectId}:${topicId}`] && gapItemsFor(subjectId, topicId).length) return { label: `Fill the gaps: ${name}`, url: `/lesson?type=gaps&subject=${subjectId}&topic=${topicId}` };
    if (!nodes[`practice:${subjectId}:${topicId}`] && partItemsFor(subjectId, topicId).length) return { label: `Exam practice: ${name}`, url: `/lesson?type=practice&subject=${subjectId}&topic=${topicId}` };
  }
  return null;
}

const LAST_SUBJECT_KEY = 'study-sprint:last-subject';
export const lastSubject = () => { try { return window.localStorage.getItem(LAST_SUBJECT_KEY) ?? 'maths'; } catch { return 'maths'; } };
export const setLastSubject = (id: string) => { try { window.localStorage.setItem(LAST_SUBJECT_KEY, id); } catch { /* ignore */ } };
