import { useSyncExternalStore } from 'react';

export type DailyGoal = 15 | 25 | 40;

export type Theme = 'light' | 'dark' | 'system';

export interface StudyPreferences {
  name: string;
  dailyGoal: DailyGoal;
  reminders: boolean;
  theme: Theme;
}

const KEY = 'study-sprint:preferences';
const DEFAULTS: StudyPreferences = { name: '', dailyGoal: 25, reminders: true, theme: 'system' };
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
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : 'system',
    };
  } catch {
    return DEFAULTS;
  }
}

let current: StudyPreferences = typeof window === 'undefined' ? DEFAULTS : read();

const darkQuery = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
/** The theme actually shown: "system" follows the device setting. */
export const resolvedTheme = (theme: Theme): 'light' | 'dark' => (theme === 'system' ? (darkQuery?.matches ? 'dark' : 'light') : theme);
type ThemeListener = (dark: boolean) => void;
const themeListeners = new Set<ThemeListener>();
/** Lets the Android app match its status bar to the theme without this file importing Capacitor. */
export function onThemeApplied(listener: ThemeListener) { themeListeners.add(listener); listener(document.documentElement.classList.contains('dark')); return () => themeListeners.delete(listener); }

export function applyTheme(theme: Theme) {
  const dark = resolvedTheme(theme) === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b0b0d' : '#f5f7fa');
  themeListeners.forEach((listener) => listener(dark));
}
darkQuery?.addEventListener?.('change', () => { if (current.theme === 'system') applyTheme('system'); });

/** Change just the theme, straight away (no Save button needed). */
export function setTheme(theme: Theme) { return savePreferences({ ...current, theme }); }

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
