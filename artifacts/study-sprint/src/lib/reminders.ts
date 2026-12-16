import { useSyncExternalStore } from 'react';
import { dayKey, getGame, streakOf } from './gamify';
import { lastSubject } from './lessons';
import { nextStepFor } from './path';
import { getStudyProgress } from './study-progress';
import { isNative, nativePermission, nativeSchedule, updateWidget, type Scheduled } from './native';

/**
 * Daily reminders and the evening streak saver.
 * - Android app: real scheduled notifications for the next 14 days, rebuilt whenever progress changes.
 * - Website: notifications while the app is open, plus a background check for installed
 *   web apps in browsers that support periodic background sync, plus a calendar (.ics) export.
 */
export interface ReminderSettings { enabled: boolean; time: string; streakSaver: boolean; saverTime: string }
const KEY = 'study-sprint:reminders:v1';
const DEFAULTS: ReminderSettings = { enabled: false, time: '17:00', streakSaver: true, saverTime: '21:00' };

const listeners = new Set<() => void>();
// In the Android app reminders are on from the start; on the website they're opt-in.
const read = (): ReminderSettings => { try { return { ...DEFAULTS, enabled: isNative(), ...JSON.parse(window.localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...DEFAULTS, enabled: isNative() }; } };
let settings: ReminderSettings = typeof window === 'undefined' ? DEFAULTS : read();
export const useReminderSettings = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => settings, () => DEFAULTS);
export const getReminderSettings = () => settings;
export function saveReminderSettings(next: ReminderSettings) {
  settings = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
  void syncReminders();
}

// ───────────────────────────── messages ─────────────────────────────

const DAILY: [string, string][] = [
  ['Time for today\'s lesson 📚', 'Five minutes is enough to keep the streak going.'],
  ['Your worked solutions are waiting ✏️', 'Fill the gaps in one lesson, then you\'re done for today.'],
  ['Quick one? ⚡', 'One lesson gets you most of the way to your daily XP goal.'],
  ['Recall beats rereading 🧠', 'A short lesson now makes this week\'s topics stick.'],
  ['Exam practice o\'clock 🎯', 'Answer a few questions before you look at the notes.'],
  ['Small steps, every day 🌱', 'Open Study Sprint and do one lesson.'],
  ['Weak spots get stronger 💪', 'The mistakes you fix today are the marks you keep later.'],
];
const SAVER: [string, string][] = [
  ['🔥 Your {n}-day streak ends at midnight', 'One quick lesson saves it.'],
  ['Don\'t lose the {n}-day streak 🔥', 'Two minutes of flashcards is enough.'],
  ['Streak check 🔥', '{n} days in a row. Make it {m} with a short lesson tonight.'],
];
const fill = (t: string, n: number) => t.replaceAll('{n}', String(n)).replaceAll('{m}', String(n + 1));

const at = (day: Date, hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); const d = new Date(day); d.setHours(h || 0, m || 0, 0, 0); return d; };

/** The reminders for the next fortnight, skipping today's once today's study is done. */
export function buildSchedule(now = new Date()): Scheduled[] {
  const s = settings; const game = getGame();
  if (!s.enabled) return [];
  const doneToday = (game.xpByDay[dayKey(now)] ?? 0) > 0;
  const streak = streakOf(game, dayKey(now));
  const progress = getStudyProgress();
  const next = nextStepFor(lastSubject(), progress.notesRead, game.nodes);
  const list: Scheduled[] = [];
  for (let d = 0; d < 14; d++) {
    const day = new Date(now); day.setDate(now.getDate() + d);
    if (d === 0 && doneToday) continue;
    const seed = Number(dayKey(day).replaceAll('-', ''));
    const daily = at(day, s.time);
    if (daily > now) {
      const [title, body] = DAILY[seed % DAILY.length];
      list.push({ id: 1000 + d, at: daily, title, body: d === 0 && next ? `${body} Next up: ${next.label}.` : body, url: d === 0 && next ? next.url : '/learn' });
    }
    const saver = at(day, s.saverTime);
    if (s.streakSaver && saver > now) {
      const streakThen = doneToday ? streak + d - 1 : streak + d; // the streak that day, if every day in between is studied
      if (streakThen > 0) { const [title, body] = SAVER[seed % SAVER.length]; list.push({ id: 2000 + d, at: saver, title: fill(title, streakThen), body: fill(body, streakThen), url: '/learn' }); }
    }
  }
  return list;
}

// ───────────────────────────── permission ─────────────────────────────

export type Permission = 'granted' | 'denied' | 'prompt' | 'unsupported';

export async function notificationPermission(request = false): Promise<Permission> {
  if (isNative()) { try { return await nativePermission(request); } catch { return 'unsupported'; } }
  if (!('Notification' in window)) return 'unsupported';
  if (request && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch { /* ignore */ } }
  return Notification.permission === 'default' ? 'prompt' : Notification.permission;
}

/** Show a notification now (website). Uses the service worker so it also works on Android browsers. */
export async function showWebNotification(title: string, body: string, url = '/learn') {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const options: NotificationOptions & { data?: unknown } = { body, icon: `${import.meta.env.BASE_URL}icon-192.png`, badge: `${import.meta.env.BASE_URL}icon-192.png`, tag: 'study-sprint', data: { url: `${import.meta.env.BASE_URL.replace(/\/$/, '')}${url}` } };
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) { await reg.showNotification(title, options); return; } } catch { /* fall back */ }
  try { new Notification(title, options); } catch { /* not allowed outside a service worker */ }
}

// ───────────────────────────── sync ─────────────────────────────

let timers: number[] = [];
let syncTimer = 0;

/** Rebuild reminders and the widget after any progress change (debounced). */
export function scheduleSync() { window.clearTimeout(syncTimer); syncTimer = window.setTimeout(() => { void syncReminders(); }, 800); }

export async function syncReminders() {
  const game = getGame(); const today = dayKey();
  const list = buildSchedule();
  const next = nextStepFor(lastSubject(), getStudyProgress().notesRead, game.nodes);
  const lastStudied = Object.keys(game.xpByDay).filter((k) => (game.xpByDay[k] ?? 0) > 0).sort().pop() ?? '';
  if (isNative()) {
    await updateWidget({ streak: streakOf(game, today), xpToday: game.xpByDay[today] ?? 0, xpGoal: game.xpGoal, studiedDay: lastStudied, freezes: game.freezes, next: next?.label ?? 'Pick a lesson on your path', nextUrl: next?.url ?? '/learn' });
    try { if ((await nativePermission(false)) === 'granted') await nativeSchedule(list); } catch { /* notifications unavailable */ }
    return;
  }
  // website: in-page timers for today, and state for the service worker's background check
  timers.forEach((t) => window.clearTimeout(t)); timers = [];
  if (settings.enabled && 'Notification' in window && Notification.permission === 'granted') {
    for (const n of list) {
      const wait = n.at.getTime() - Date.now();
      if (wait > 0 && wait < 24 * 3600 * 1000) timers.push(window.setTimeout(() => { void showWebNotification(n.title, n.body, n.url); }, wait));
    }
  }
  try {
    const cache = await caches.open('study-sprint-state');
    await cache.put('state.json', new Response(JSON.stringify({ ...settings, studiedDay: lastStudied, streak: streakOf(game, today), updated: Date.now() }), { headers: { 'content-type': 'application/json' } }));
  } catch { /* Cache API unavailable */ }
}

/** Ask the browser to wake the service worker about twice a day (installed web app, Chromium only). */
export async function registerBackgroundCheck(): Promise<boolean> {
  try {
    const reg = await navigator.serviceWorker?.ready;
    const periodic = (reg as ServiceWorkerRegistration & { periodicSync?: { register: (tag: string, o: { minInterval: number }) => Promise<void> } }).periodicSync;
    if (!periodic) return false;
    await periodic.register('study-reminder', { minInterval: 6 * 3600 * 1000 });
    return true;
  } catch { return false; }
}

// ───────────────────────────── calendar ─────────────────────────────

/** A repeating calendar event with an alarm, for any calendar app (works with no notifications permission). */
export function reminderCalendar(): string {
  const s = settings.enabled ? settings : { ...settings, enabled: true };
  const pad = (n: number) => String(n).padStart(2, '0');
  const start = at(new Date(), s.time); if (start < new Date()) start.setDate(start.getDate() + 1);
  const stamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const utc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const url = `${window.location.origin}${import.meta.env.BASE_URL}learn`;
  const event = (uid: string, when: Date, summary: string, minutes: number) => [
    'BEGIN:VEVENT', `UID:${uid}@study-sprint`, `DTSTAMP:${utc}`, `DTSTART:${stamp(when)}`, `DURATION:PT${minutes}M`, 'RRULE:FREQ=DAILY',
    `SUMMARY:${summary}`, `DESCRIPTION:One short lesson keeps the streak going. ${url}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${summary}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT',
  ];
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Study Sprint//Reminders//EN', 'CALSCALE:GREGORIAN', ...event('daily-lesson', start, 'Study Sprint: today\'s lesson', 15)];
  if (s.streakSaver) { const saver = at(start, s.saverTime); lines.push(...event('streak-saver', saver, 'Study Sprint: streak check', 5)); }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
