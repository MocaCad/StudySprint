import { useSyncExternalStore } from 'react';

/**
 * "My papers": exam PDFs the student adds from their own device. The files are kept in this
 * browser's IndexedDB only. They are never uploaded anywhere and never part of the website,
 * so school-issued papers stay private to the student.
 */
export interface PaperRecord {
  id: string;
  title: string;
  /** e.g. "0625/42" if found in the PDF */
  code: string | null;
  /** e.g. "February/March 2025" if found in the PDF */
  session: string | null;
  pageCount: number;
  /** Sum of [n] mark brackets on each page (index 0 = page 1). */
  pageMarks: number[];
  /** "The total mark for this paper is N", if stated. */
  statedTotal: number | null;
  fileName: string;
  size: number;
  addedAt: string;
  /** Mark scheme stored alongside, if added. */
  markScheme?: { fileName: string; size: number };
}

interface StoredPaper extends PaperRecord {
  blob: Blob;
  markSchemeBlob?: Blob;
}

const DB_NAME = 'study-sprint-papers';
const STORE = 'papers';
let dbPromise: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then((database) => new Promise<T>((resolve, reject) => {
    const tx = database.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
}

let papers: PaperRecord[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const strip = ({ blob: _blob, markSchemeBlob: _ms, ...rest }: StoredPaper): PaperRecord => rest;

export async function refreshPapers() {
  try {
    const all = await run<StoredPaper[]>('readonly', (store) => store.getAll() as IDBRequest<StoredPaper[]>);
    papers = all.map(strip).sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  } catch {
    papers = [];
  }
  loaded = true;
  listeners.forEach((listener) => listener());
}

export function usePapers(): { papers: PaperRecord[]; loaded: boolean } {
  const snapshot = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      if (!loaded) void refreshPapers();
      return () => listeners.delete(listener);
    },
    () => (loaded ? papers : null),
    () => null,
  );
  return { papers: snapshot ?? [], loaded: snapshot !== null };
}

export async function getPaperFile(id: string, which: 'paper' | 'markScheme'): Promise<Blob | null> {
  const stored = await run<StoredPaper | undefined>('readonly', (store) => store.get(id) as IDBRequest<StoredPaper | undefined>);
  if (!stored) return null;
  return which === 'paper' ? stored.blob : stored.markSchemeBlob ?? null;
}

export async function savePaper(record: PaperRecord, blob: Blob) {
  await run('readwrite', (store) => store.put({ ...record, blob } satisfies StoredPaper));
  await refreshPapers();
}

export async function attachMarkScheme(id: string, file: File) {
  const stored = await run<StoredPaper | undefined>('readonly', (store) => store.get(id) as IDBRequest<StoredPaper | undefined>);
  if (!stored) return;
  await run('readwrite', (store) => store.put({ ...stored, markScheme: { fileName: file.name, size: file.size }, markSchemeBlob: file }));
  await refreshPapers();
}

export async function deletePaper(id: string) {
  await run('readwrite', (store) => store.delete(id));
  await refreshPapers();
}

/** Score key prefix used with the shared self-marking store. */
export const paperScoreId = (id: string) => `paper:${id}`;
export const pageLabel = (page: number) => `p${page}`;
