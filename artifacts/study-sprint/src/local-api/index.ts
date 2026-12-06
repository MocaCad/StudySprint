/**
 * Standalone mode: answers the app's /api requests inside the browser, so Study Sprint
 * runs as a static site (GitHub Pages) with no server or database. Progress is kept in
 * this browser's localStorage. Uses exactly the same logic as the Express server.
 */
import {
  chooseLanguageItem,
  gradeLanguageAnswer,
  languageResult,
  pastPaperList,
  pastPaperQuestionList,
  planReview,
  reviewQueue,
  studyOverview,
  subjectList,
  topicList,
  validateDefinition,
  type LanguageAttempt,
  type LanguageMode,
  type Rating,
  type ReviewEvent,
  type ReviewProgress,
  type StudentDefinition,
} from '@workspace/study-core';

const STORAGE_KEY = 'study-sprint:data:v1';
const FORMAT = 'study-sprint-backup';

interface Data {
  progress: ReviewProgress[];
  events: ReviewEvent[];
  attempts: LanguageAttempt[];
  definitions: StudentDefinition[];
  nextId: number;
}

const empty = (): Data => ({ progress: [], events: [], attempts: [], definitions: [], nextId: 1 });

const DATE_FIELDS = new Set(['nextReviewAt', 'reviewedAt', 'createdAt']);
const revive = (_key: string, value: unknown) =>
  typeof value === 'string' && DATE_FIELDS.has(_key) ? new Date(value) : value;

function parse(raw: string): Data {
  const parsed = JSON.parse(raw, revive) as Partial<Data> & { format?: string };
  const data = empty();
  for (const key of ['progress', 'events', 'attempts', 'definitions'] as const) {
    if (Array.isArray(parsed[key])) (data[key] as unknown[]) = parsed[key] as unknown[];
  }
  const maxId = Math.max(0, ...data.events.map((r) => r.id), ...data.attempts.map((r) => r.id), ...data.definitions.map((r) => r.id));
  data.nextId = Math.max(typeof parsed.nextId === 'number' ? parsed.nextId : 1, maxId + 1);
  return data;
}

let data: Data = empty();
let storageWorks = true;

function load() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    data = raw ? parse(raw) : empty();
  } catch {
    storageWorks = false;
    data = empty();
  }
}

function save() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    storageWorks = true;
  } catch {
    storageWorks = false;
  }
}

const nextId = () => data.nextId++;
const state = () => ({ progress: data.progress, events: data.events, attempts: data.attempts });
const attemptsFor = (subjectId: string, mode: LanguageMode) => data.attempts.filter((a) => a.subjectId === subjectId && a.mode === mode);

// ───────────────────────────── backup ─────────────────────────────

export const isStorageWorking = () => storageWorks;

const STUDY_PROGRESS_KEY = 'study-sprint:study-progress:v1';
const GAME_KEY = 'study-sprint:game:v1';
const readJson = (key: string): unknown => { try { return JSON.parse(window.localStorage.getItem(key) ?? 'null'); } catch { return null; } };

export function exportBackup(): string {
  return JSON.stringify({ format: FORMAT, version: 1, exportedAt: new Date().toISOString(), ...data, studyProgress: readJson(STUDY_PROGRESS_KEY), game: readJson(GAME_KEY) }, null, 2);
}

/** Replaces all local progress with a backup file's contents. Throws if the file isn't a Study Sprint backup. */
export function importBackup(text: string) {
  const parsed = JSON.parse(text) as { format?: string };
  if (parsed.format !== FORMAT) throw new Error('That file is not a Study Sprint backup.');
  data = parse(text);
  save();
  const extra = (parsed as { studyProgress?: unknown }).studyProgress;
  if (extra && typeof extra === 'object') {
    try { window.localStorage.setItem(STUDY_PROGRESS_KEY, JSON.stringify(extra)); } catch { /* storage blocked */ }
  }
  const game = (parsed as { game?: unknown }).game;
  if (game && typeof game === 'object') {
    try { window.localStorage.setItem(GAME_KEY, JSON.stringify(game)); } catch { /* storage blocked */ }
  }
}

export function counts() {
  return { reviews: data.events.length, languageAnswers: data.attempts.length, definitions: data.definitions.length };
}

// ───────────────────────────── routing ─────────────────────────────

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Handler = (match: RegExpMatchArray, query: URLSearchParams, body: any) => unknown;

const routes: Array<[string, RegExp, Handler]> = [
  ['GET', /^\/healthz$/, () => ({ status: 'ok' })],
  ['GET', /^\/study\/overview$/, (_m, q) => {
    const recent = [...data.definitions].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 10);
    return studyOverview(state(), recent, q.get('tz') ?? undefined);
  }],
  ['GET', /^\/study\/cards$/, (_m, q) => reviewQueue(state(), {
    subjectId: q.get('subjectId') ?? undefined,
    topicId: q.get('topicId') ?? undefined,
    tz: q.get('tz') ?? undefined,
  })],
  ['POST', /^\/study\/reviews$/, (_m, _q, body: { cardId: string; rating: Rating; secondsSpent?: number }) => {
    if (!body?.cardId || !['again', 'hard', 'good', 'easy'].includes(body.rating)) throw new HttpError(400, 'cardId and rating are required');
    const plan = planReview(data.progress.find((p) => p.cardId === body.cardId), body);
    if (!plan) throw new HttpError(404, 'Review card not found');
    data.progress = [...data.progress.filter((p) => p.cardId !== body.cardId), plan.progress];
    data.events.push({ id: nextId(), ...plan.event });
    save();
    return plan.result;
  }],
  ['GET', /^\/subjects$/, () => subjectList(state())],
  ['GET', /^\/subjects\/([^/]+)\/topics$/, (m) => {
    const topics = topicList(state(), m[1]);
    if (!topics) throw new HttpError(404, 'Subject not found');
    return topics;
  }],
  ['GET', /^\/subjects\/([^/]+)\/definitions$/, (m) =>
    data.definitions.filter((d) => d.subjectId === m[1]).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())],
  ['POST', /^\/subjects\/([^/]+)\/definitions$/, (m, _q, body) => {
    const checked = validateDefinition(m[1], { topicId: String(body?.topicId ?? ''), term: String(body?.term ?? ''), definition: String(body?.definition ?? '') });
    if (!checked.ok) throw new HttpError(checked.status, checked.error);
    const row: StudentDefinition = { id: nextId(), ...checked.value, createdAt: new Date() };
    data.definitions.push(row);
    save();
    return row;
  }],
  ['DELETE', /^\/subjects\/([^/]+)\/definitions\/(\d+)$/, (m) => {
    data.definitions = data.definitions.filter((d) => !(d.subjectId === m[1] && d.id === Number(m[2])));
    save();
    return undefined;
  }],
  ['GET', /^\/language\/([^/]+)\/(vocabulary|missing-word)$/, (m) => {
    const mode = m[2] as LanguageMode;
    const item = chooseLanguageItem(attemptsFor(m[1], mode), m[1], mode);
    if (!item) throw new HttpError(404, 'Language subject not found');
    return item;
  }],
  ['POST', /^\/language\/([^/]+)\/practice\/check$/, (m, _q, body) => {
    const graded = gradeLanguageAnswer(m[1], { itemId: String(body?.itemId ?? ''), answer: String(body?.answer ?? ''), secondsSpent: body?.secondsSpent });
    if (!graded) throw new HttpError(404, 'Practice item not found');
    data.attempts.push({ id: nextId(), ...graded.attempt });
    save();
    const { item } = graded;
    return languageResult(item, graded.correct, chooseLanguageItem(attemptsFor(item.subjectId, item.mode), item.subjectId, item.mode, item.id));
  }],
  ['GET', /^\/past-papers$/, (_m, q) => pastPaperList(q.get('subjectId') ?? undefined)],
  ['GET', /^\/past-papers\/([^/]+)\/questions$/, (m) => {
    const questions = pastPaperQuestionList(m[1]);
    if (!questions) throw new HttpError(404, 'Past paper not found');
    return questions;
  }],
];

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function handle(request: Request, apiPath: string, query: URLSearchParams): Promise<Response> {
  for (const [method, pattern, handler] of routes) {
    if (method !== request.method) continue;
    const match = apiPath.match(pattern);
    if (!match) continue;
    try {
      const text = method === 'GET' || method === 'DELETE' ? '' : await request.text();
      const result = handler(match.map(decodeURIComponent) as RegExpMatchArray, query, text ? JSON.parse(text) : undefined);
      if (result === undefined) return new Response(null, { status: 204 });
      return json(result, method === 'POST' && /\/definitions$/.test(apiPath) ? 201 : 200);
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status);
      return json({ error: error instanceof Error ? error.message : 'Unexpected error' }, 500);
    }
  }
  return json({ error: 'Not found' }, 404);
}

export function installLocalApi() {
  load();
  const networkFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    const at = url.origin === window.location.origin ? url.pathname.indexOf('/api/') : -1;
    if (at === -1) return networkFetch(input, init);
    return handle(request, url.pathname.slice(at + 4), url.searchParams);
  };
}
