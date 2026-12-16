import { useSyncExternalStore } from 'react';
import { isNative } from './native';
import { pushInbox } from './inbox';

/**
 * The online question feed: new exam-style questions added regularly (written and checked by
 * Claude on a schedule, see FEED.md). Fetched when online and kept on the device for offline use.
 */
export interface FeedQuestion {
  id: string;
  subjectId: string;
  topicId: string;
  prompt: string;
  marks?: number;
  answer: string;
  working: string[];
  target?: { value: number; display: string; decimals?: number; sf?: number };
  lead?: string;
  unit?: string;
  addedAt: string;
}
interface FeedCache { fetchedAt: number; updatedAt: string; questions: FeedQuestion[] }

const KEY = 'study-sprint:feed:v1';
const PUBLIC_URL = 'https://mocacad.github.io/StudySprint/feed/questions.json';
const feedUrl = () => (isNative() ? PUBLIC_URL : `${import.meta.env.BASE_URL}feed/questions.json`);

const listeners = new Set<() => void>();
const load = (): FeedCache => { try { return JSON.parse(window.localStorage.getItem(KEY) ?? 'null') ?? { fetchedAt: 0, updatedAt: '', questions: [] }; } catch { return { fetchedAt: 0, updatedAt: '', questions: [] }; } };
let cache: FeedCache = typeof window === 'undefined' ? { fetchedAt: 0, updatedAt: '', questions: [] } : load();
export const useFeed = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => cache, () => cache);
export const feedQuestionsFor = (subjectId: string, topicId?: string) => cache.questions.filter((q) => q.subjectId === subjectId && (!topicId || q.topicId === topicId));

let inFlight: Promise<number> | null = null;
/** Fetch the feed (at most every `minMinutes`). Returns how many questions are new to this device. */
export function refreshFeed(minMinutes = 120): Promise<number> {
  if (inFlight) return inFlight;
  if (Date.now() - cache.fetchedAt < minMinutes * 60_000) return Promise.resolve(0);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve(0);
  inFlight = fetch(feedUrl(), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((data: { updatedAt?: string; questions?: FeedQuestion[] }) => {
      const questions = Array.isArray(data.questions) ? data.questions.filter((q) => q && q.id && q.prompt && q.answer) : [];
      const known = new Set(cache.questions.map((q) => q.id));
      const fresh = cache.questions.length ? questions.filter((q) => !known.has(q.id)) : [];
      cache = { fetchedAt: Date.now(), updatedAt: data.updatedAt ?? '', questions };
      try { window.localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage full */ }
      listeners.forEach((l) => l());
      if (fresh.length) pushInbox({ id: `feed:${data.updatedAt}`, icon: '✨', title: `${fresh.length} new question${fresh.length === 1 ? '' : 's'} added`, body: 'Fresh exam-style questions from the online feed are now in your lessons.', url: '/learn' });
      return fresh.length;
    })
    .catch(() => 0)
    .finally(() => { inFlight = null; });
  return inFlight;
}
