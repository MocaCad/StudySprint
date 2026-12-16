import { cards, noteById, notesForSubject, questionsForTopic, topicsBySubject, type NoteBlock, type PracticeQuestion, type RevisionNote } from '@workspace/study-core';
import { getGame, weakTopics } from './gamify';
import { freshQuestions } from './generators';
import { feedQuestionsFor } from './feed';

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

/**
 * Everything else: fresh generated questions, questions from the online feed, flashcards and
 * recall prompts. Auto-checked when there is a numeric target, otherwise self-marked.
 */
export interface QItem {
  kind: 'q';
  id: string;
  subjectId: string;
  topicId: string;
  source: 'fresh' | 'online' | 'card' | 'recall';
  prompt: string;
  target?: Target;
  lead?: string;
  unit?: string;
  steps: string[];
  answer: string;
  /** recall: the key points to compare against */
  points?: string[];
  cardId?: string;
  noteId?: string;
  marks?: number;
}

export type LessonItem = GapItem | PartItem | QItem;

export interface Target { value: number; display: string; decimals: number; approx: boolean; /** compare to this many significant figures */ sf?: number }

const strip = (s: string) => s.replace(/[⟦⟧]/g, '').replace(/\*\*/g, '');

const NUM = String.raw`[−-]?\$?(?:\d{1,3}(?:[ ,]\d{3})+|\d+)(?:\.\d+(?: \d{1,3})*)?(?:\/\d+)?%?…?`;
const UNIT = String.raw`(?:\s?(?:cm|mm|km|m|kg|g|mg|s|h|min|ml|l|N|J|W|V|A|Ω|Pa|Hz|°|°C|K|mol|cents|units|hours|minutes|seconds|days|years|rupees)(?:[²³]|\/s²?|\/h|\/kg|\/m³|\/cm³)?)?`;
const ENDS_WITH_NUMBER = new RegExp(`^(.*[=≈]\\s*)(${NUM})(${UNIT})$`);
const ANSWER_NUMBER = new RegExp(`^((?:[A-Za-z][A-Za-z₀-₉]*\\s*=\\s*)?)(${NUM})(${UNIT})(.*)$`);

/** Parse the numbers used in content and typed by learners: 12 000, 1,200, 0.000 3, $40, 22.5%, 4/11, −3. */
const SUPERSCRIPT: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

export function parseNumber(raw: string): number | null {
  // standard form: 3.2 × 10⁵, 3.2x10^5, 3.2*10^-4, 3.2e5
  const sf = /^\s*([−-]?\d*\.?\d+)\s*[×xX*]\s*10\s*(?:\^\s*\(?\s*([−-]?\d+)\s*\)?|([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))\s*$/.exec(raw);
  if (sf) {
    const exp = sf[2] !== undefined ? sf[2].replace('−', '-') : [...sf[3]].map((c) => SUPERSCRIPT[c]).join('');
    const value = Number(sf[1].replace('−', '-')) * 10 ** Number(exp);
    return Number.isFinite(value) ? value : null;
  }
  let s = raw.trim().replace(/[−–]/g, '-').replace(/\$/g, '').replace(/…/g, '').replace(/\s+/g, ' ');
  s = s.replace(/^\+\s*/, ''); // a signed change such as +7.5 °C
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
  const noLead = input.trim().replace(/^[a-zA-Z]\s*=\s*/, '');
  // try it as typed first (standard form ends in superscripts), then without a trailing unit
  const direct = parseNumber(noLead);
  const cleaned = direct !== null ? noLead : noLead.replace(/\s*[a-zA-Z°Ω/][a-zA-Z0-9²³°Ω/ ]*$/g, '').replace(/\s*[²³]$/, '');
  const value = direct ?? parseNumber(cleaned);
  if (value === null) return false;
  if (Math.abs(value - target.value) < 1e-9 * Math.max(1e-12, Math.abs(target.value))) return true;
  if (target.sf) {
    if (Number(value.toPrecision(target.sf)) === Number(target.value.toPrecision(target.sf))) return true;
    // a more precise answer is fine if it is right to the precision it was given to
    if (direct === null || !/[×xX*]/.test(noLead)) {
      const digits = cleaned.replace(/[^0-9.]/g, '').replace('.', '').replace(/^0+/, '');
      const dec = /\.(\d+)/.exec(cleaned)?.[1].length ?? 0;
      if (digits.length > target.sf && Math.abs(value - target.value) <= 0.5 * 10 ** -dec + 1e-12) return true;
    }
    return false;
  }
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

/** Recall prompts from a note: complete a formula, list the key points, name the trap. */
export function recallItemsFor(note: RevisionNote, max = 2): QItem[] {
  const base = { kind: 'q' as const, subjectId: note.subjectId, topicId: note.topicId, source: 'recall' as const, noteId: note.id, steps: [] as string[] };
  const out: QItem[] = [];
  const formula = note.blocks.find((b): b is Extract<NoteBlock, { kind: 'formula' }> => b.kind === 'formula');
  const item = formula?.items.find((f) => /=/.test(f) && f.split('=')[0].replace(/[⟦⟧*]/g, '').trim().length <= 24);
  if (item) {
    const inSpan = /⟦([^=⟧]+)=([^⟧]+)⟧/.exec(item);
    const lhs = inSpan ? `⟦${inSpan[1].trim()}⟧` : item.split('=')[0].trim();
    const desc = inSpan ? item.replace(/⟦[^⟧]*⟧/g, '').replace(/^[\s:,–-]+|[\s:,–-]+$/g, '') : '';
    out.push({ ...base, id: `recall:${note.id}:formula`, prompt: `Without looking: complete the formula for ${lhs}${desc ? ` (${desc})` : ''}.`, answer: item });
  }
  const line = note.blocks.find((b): b is Extract<NoteBlock, { kind: 'exam' }> => b.kind === 'exam' && Boolean(b.cue));
  if (line) out.push({ ...base, id: `recall:${note.id}:exam`, prompt: `Write the exam line, as you would in the paper: ${line.cue}`, answer: line.text });
  const pts = note.blocks.find((b): b is Extract<NoteBlock, { kind: 'points' }> => b.kind === 'points' && b.items.length >= 2);
  if (pts) out.push({ ...base, id: `recall:${note.id}:points`, prompt: `From memory, write down the key points${pts.title ? ` about **${pts.title.replace(/\*\*/g, '')}**` : ` of **${note.title}**`}. Then compare.`, answer: '', points: pts.items.slice(0, 8) });
  const trap = note.blocks.find((b): b is Extract<NoteBlock, { kind: 'mistake' }> => b.kind === 'mistake');
  if (trap) out.push({ ...base, id: `recall:${note.id}:mistake`, prompt: `What is the common mistake to avoid in **${note.title}**? Say it in your own words before you check.`, answer: trap.text });
  return out.slice(0, max);
}

/** Flashcards for a topic, practised inside a lesson (results still go to spaced repetition). */
export function cardItemsFor(subjectId: string, topicId: string, n: number, seed: string): QItem[] {
  const pool = cards.filter((c) => c.subjectId === subjectId && c.topicId === topicId);
  return shuffle(pool, seed).slice(0, n).map((c) => ({ kind: 'q', id: `card:${c.id}`, subjectId, topicId, source: 'card', cardId: c.id, prompt: c.prompt, steps: [], answer: c.answer }));
}

/** New questions generated with fresh numbers every time. */
export function freshItemsFor(subjectId: string, topicId: string, n: number, seed: string): QItem[] {
  return freshQuestions(subjectId, topicId, n, seed).map((g, i) => ({ kind: 'q', id: `fresh:${subjectId}:${topicId}:${seed}:${i}`, subjectId, topicId, source: 'fresh', prompt: g.prompt, target: g.target, lead: g.lead, unit: g.unit, steps: g.steps, answer: g.answer }));
}

/** Questions from the online feed (new ones are added regularly). Unanswered first. */
export function onlineItemsFor(subjectId: string, topicId: string | undefined, n: number, seed: string): QItem[] {
  return shuffle(feedQuestionsFor(subjectId, topicId), seed).slice(0, n).map((q) => ({
    kind: 'q', id: `online:${q.id}`, subjectId: q.subjectId, topicId: q.topicId, source: 'online', prompt: q.prompt, marks: q.marks,
    target: q.target ? { value: q.target.value, display: q.target.display, decimals: q.target.decimals ?? (/\.(\d+)/.exec(q.target.display)?.[1].length ?? 0), approx: Boolean(q.target.sf) || /[\/…]/.test(q.target.display), sf: q.target.sf } : undefined,
    lead: q.lead, unit: q.unit, steps: q.working, answer: q.answer,
  }));
}

// deterministic shuffle so a lesson doesn't reorder itself on re-render
function shuffle<T>(arr: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177); const j = Math.abs(h) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export type LessonType = 'stop' | 'checkpoint' | 'fresh' | 'cards' | 'gaps' | 'practice' | 'weak' | 'mistakes';

export interface LessonSpec { type: LessonType; subjectId?: string; topicId?: string; noteId?: string; seed: string }

/** The short lesson at one stop on the path: one note. */
export function stopItems(noteId: string, seed: string): LessonItem[] {
  const note = noteById.get(noteId);
  if (!note) return [];
  const gaps: LessonItem[] = [];
  note.blocks.forEach((block, i) => { if (block.kind === 'example') { const g = gapsFromExample(note, block, i); if (g) gaps.push(g); } });
  const recall = recallItemsFor(note, 2);
  const fresh = freshItemsFor(note.subjectId, note.topicId, gaps.length >= 2 ? 1 : 2, seed);
  const card = cardItemsFor(note.subjectId, note.topicId, 1, seed);
  return [...recall, ...shuffle(gaps, seed).slice(0, 3), ...fresh, ...card].slice(0, 7);
}

/** The checkpoint at the end of a chapter: exam questions, fresh and online questions, flashcards. */
export function checkpointItems(subjectId: string, topicId: string, seed: string): LessonItem[] {
  const parts = partItemsFor(subjectId, topicId);
  const auto = shuffle(parts.filter((p) => p.target), seed).slice(0, 3);
  const self = shuffle(parts.filter((p) => !p.target), seed).slice(0, auto.length ? 1 : 3);
  const fresh = freshItemsFor(subjectId, topicId, 2, seed);
  const online = onlineItemsFor(subjectId, topicId, 2, seed);
  const flash = cardItemsFor(subjectId, topicId, 2, seed);
  const all: LessonItem[] = [...auto, ...fresh, ...online, ...self, ...flash];
  if (all.length < 3) all.push(...gapItemsFor(subjectId, topicId).slice(0, 3));
  return all.slice(0, 9);
}

export function buildLesson(spec: LessonSpec): LessonItem[] {
  const { type, subjectId, topicId, noteId, seed } = spec;
  if (type === 'stop' && noteId) return stopItems(noteId, seed);
  if (type === 'checkpoint' && subjectId && topicId) return checkpointItems(subjectId, topicId, seed);
  if (type === 'cards' && subjectId && topicId) return cardItemsFor(subjectId, topicId, 12, seed);
  if (type === 'fresh' && subjectId) {
    const topics = topicId ? [topicId] : topicsBySubject(subjectId).map((t) => t.id);
    const pool = topics.flatMap((t) => freshItemsFor(subjectId, t, 2, `${seed}:${t}`));
    return [...shuffle(pool, seed).slice(0, 6), ...onlineItemsFor(subjectId, topicId, 2, seed)];
  }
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
    for (const t of weak) pool.push(...shuffle(gapItemsFor(t.subjectId, t.topicId), seed).slice(0, 2), ...shuffle(partItemsFor(t.subjectId, t.topicId).filter((p) => p.target), seed).slice(0, 1), ...freshItemsFor(t.subjectId, t.topicId, 2, `${seed}:${t.topicId}`));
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
    for (const ref of refs) {
      const m = getGame().mistakes.find((x) => x.ref === ref)!;
      if (ref.startsWith('fresh:')) { pool.push(...freshItemsFor(m.subjectId, m.topicId, 1, `${seed}:${ref}`).map((q) => ({ ...q, id: ref }))); continue; }
      if (ref.startsWith('card:')) { const c = cards.find((x) => `card:${x.id}` === ref); if (c) pool.push({ kind: 'q', id: ref, subjectId: c.subjectId, topicId: c.topicId, source: 'card', cardId: c.id, prompt: c.prompt, steps: [], answer: c.answer }); continue; }
      if (ref.startsWith('online:')) { const o = onlineItemsFor(m.subjectId, m.topicId, 50, seed).find((q) => q.id === ref); if (o) pool.push(o); continue; }
      if (ref.startsWith('recall:')) { const note = noteById.get(ref.split(':')[1]); const r = note && recallItemsFor(note, 3).find((q) => q.id === ref); if (r) pool.push(r); continue; }
      for (const list of bySubjectTopic.values()) { const hit = list.find((i) => i.id === ref); if (hit) { pool.push(hit); break; } }
    }
    return pool.slice(0, 8);
  }
  return [];
}

export const subjectHasGaps = (subjectId: string) => gapItemsFor(subjectId).length > 0;

const LAST_SUBJECT_KEY = 'study-sprint:last-subject';
export const lastSubject = () => { try { return window.localStorage.getItem(LAST_SUBJECT_KEY) ?? 'maths'; } catch { return 'maths'; } };
export const setLastSubject = (id: string) => { try { window.localStorage.setItem(LAST_SUBJECT_KEY, id); } catch { /* ignore */ } };
