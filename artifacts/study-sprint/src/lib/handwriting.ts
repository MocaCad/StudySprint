import { useSyncExternalStore } from 'react';
import { isNative } from '@/lib/native';

/**
 * Turns handwriting into text on the device (see src/workers/handwriting.worker.ts for the
 * engine). The model (about 70 MB) is downloaded the first time it is switched on, then cached.
 */
export type ReaderState = { status: 'off' | 'loading' | 'ready' | 'error'; progress: number; message?: string };

const PAGES = 'https://mocacad.github.io/StudySprint/';
const ENABLED_KEY = 'study-sprint:handwriting-reader';
// The app downloads the model from the website; the website from itself.
const siteBase = () => (isNative() ? PAGES : new URL(import.meta.env.BASE_URL, window.location.href).href);

let state: ReaderState = { status: 'off', progress: 0 };
const listeners = new Set<() => void>();
const set = (next: ReaderState) => { state = next; listeners.forEach((l) => l()); };
export const useReader = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => state);
export const readerWanted = () => { try { return localStorage.getItem(ENABLED_KEY) === '1'; } catch { return false; } };

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, (r: { texts: string[]; error?: string }) => void>();
const fileProgress = new Map<string, { loaded: number; total: number }>();

export function startReader() {
  try { localStorage.setItem(ENABLED_KEY, '1'); } catch { /* storage off */ }
  if (worker && state.status !== 'error') return;
  worker?.terminate();
  fileProgress.clear();
  set({ status: 'loading', progress: 0 });
  worker = new Worker(new URL('../workers/handwriting.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent) => {
    const m = e.data;
    if (m.type === 'progress') {
      fileProgress.set(m.file, { loaded: m.loaded, total: m.total });
      let loaded = 0; let total = 0;
      fileProgress.forEach((f) => { loaded += f.loaded; total += f.total; });
      set({ status: 'loading', progress: total ? loaded / total : 0 });
    } else if (m.type === 'ready') { console.info('[handwriting] reader ready'); set({ status: 'ready', progress: 1 }); }
    else if (m.type === 'error') { console.error('[handwriting] reader failed', m.message); set({ status: 'error', progress: 0, message: m.message }); }
    else if (m.type === 'result') { pending.get(m.id)?.(m); pending.delete(m.id); }
  };
  worker.onerror = (e) => set({ status: 'error', progress: 0, message: e.message });
  const base = siteBase();
  worker.postMessage({ type: 'load', modelHost: `${base}models/` });
}

/** Read each line image; resolves with one string per line. */
export function readLines(lines: ImageData[], maxTokens = 40): Promise<string[]> {
  if (!worker || state.status !== 'ready') return Promise.reject(new Error('Handwriting reader not ready'));
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, (r) => (r.error ? reject(new Error(r.error)) : resolve(r.texts)));
    worker!.postMessage({ type: 'read', id, maxTokens, lines: lines.map((l) => ({ width: l.width, height: l.height, data: l.data })) });
  });
}

/**
 * Tidy what the reader saw into something an answer box accepts: TrOCR reads handwriting as
 * English text, so letters that look like digits are mapped back when the rest is a number.
 */
export function asAnswer(text: string): string {
  const t = text.trim().replace(/[.,;:]+$/, '');
  const squashed = t.replace(/\s+/g, '');
  const digitish = squashed.replace(/[oO]/g, '0').replace(/[lI|]/g, '1').replace(/[sS](?=\d|$)/g, '5').replace(/,/g, '.').replace(/[—–]/g, '-');
  const m = /^[-+−]?\d+(?:\.\d+)?(?:\/\d+)?(?:[x×*]10\^?[-−]?\d+)?/.exec(digitish);
  if (m && m[0].replace(/\D/g, '').length >= Math.max(1, digitish.replace(/[^\dA-Za-z]/g, '').length * 0.6)) return m[0];
  return t;
}
