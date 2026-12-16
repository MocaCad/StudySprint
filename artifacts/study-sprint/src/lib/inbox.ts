import { useSyncExternalStore } from 'react';

/**
 * Notifications inside the app (the bell in the top bar). They work everywhere, with or without
 * system notification permission; system reminders are added here too when they arrive.
 */
export interface InboxItem { id: string; at: string; icon: string; title: string; body: string; url?: string; read: boolean }

const KEY = 'study-sprint:inbox:v1';
const listeners = new Set<() => void>();
const read = (): InboxItem[] => { try { const v = JSON.parse(window.localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
let items: InboxItem[] = typeof window === 'undefined' ? [] : read();
const commit = (next: InboxItem[]) => {
  items = next.slice(0, 60);
  try { window.localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
};

export const useInbox = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => items, () => items);

/** Add a notification. `id` de-duplicates (e.g. one streak warning per day). */
export function pushInbox(item: Omit<InboxItem, 'at' | 'read'> & { at?: string }) {
  if (items.some((i) => i.id === item.id)) return;
  commit([{ ...item, at: item.at ?? new Date().toISOString(), read: false }, ...items]);
}
export const markInboxRead = () => commit(items.map((i) => ({ ...i, read: true })));
export const clearInbox = () => commit([]);
