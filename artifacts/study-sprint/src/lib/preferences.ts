import { useSyncExternalStore } from 'react';

export type DailyGoal = 15 | 25 | 40;

export type Theme = 'light' | 'dark';

export interface StudyPreferences {
  name: string;
  dailyGoal: DailyGoal;
  reminders: boolean;
  theme: Theme;
}

const KEY = 'study-sprint:preferences';
const DEFAULTS: StudyPreferences = { name: '', dailyGoal: 25, reminders: true, theme: 'light' };
const listeners = new Set<() => void>();

function read(): StudyPreferences {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<StudyPreferences>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, 40) : DEFAULTS.name,
      dailyGoal: parsed.dailyGoal === 15 || parsed.dailyGoal === 40 ? parsed.dailyGoal : 25,
      reminders: typeof parsed.reminders === 'boolean' ? parsed.reminders : DEFAULTS.reminders,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULTS;
  }
}

let current: StudyPreferences = typeof window === 'undefined' ? DEFAULTS : read();

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#09090b' : '#f5f7fa');
}

export const currentPreferences = () => current;

export function savePreferences(next: StudyPreferences): boolean {
  current = next;
  applyTheme(next.theme);
  listeners.forEach((listener) => listener());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    return true;
  } catch {
    // Private browsing or storage full: keep the values for this session only.
    return false;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      current = read();
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function usePreferences(): StudyPreferences {
  return useSyncExternalStore(subscribe, () => current, () => DEFAULTS);
}

export function displayName(prefs: StudyPreferences): string {
  return prefs.name.trim() || 'Learner';
}
