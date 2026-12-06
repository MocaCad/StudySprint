import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { App } from '@capacitor/app';

/** True inside the Android app; false on the website. */
export const isNative = () => Capacitor.isNativePlatform();

/** Home-screen widget bridge (android/app/src/main/java/.../StudyWidgetPlugin.java). */
interface WidgetState { streak: number; xpToday: number; xpGoal: number; studiedDay: string; freezes: number; next: string; nextUrl: string }
interface StudyWidgetPlugin { update(state: WidgetState): Promise<void> }
const StudyWidget = registerPlugin<StudyWidgetPlugin>('StudyWidget');

export async function updateWidget(state: WidgetState) {
  if (!isNative()) return;
  try { await StudyWidget.update(state); } catch { /* widget not available */ }
}

export interface Scheduled { id: number; at: Date; title: string; body: string; url?: string }

export async function nativePermission(request: boolean): Promise<'granted' | 'denied' | 'prompt'> {
  const status = request ? await LocalNotifications.requestPermissions() : await LocalNotifications.checkPermissions();
  return status.display === 'granted' ? 'granted' : status.display === 'denied' ? 'denied' : 'prompt';
}

const toNative = (n: Scheduled) => ({ id: n.id, title: n.title, body: n.body, channelId: 'reminders', smallIcon: 'ic_stat_notify', schedule: { at: n.at, allowWhileIdle: true }, extra: { url: n.url ?? '/learn' } });
let channelReady = false;
async function ensureChannel() {
  if (channelReady) return;
  await LocalNotifications.createChannel({ id: 'reminders', name: 'Study reminders', description: 'Daily lesson and streak reminders', importance: 4, visibility: 1, vibration: true });
  channelReady = true;
}

/** Replace the pending daily reminders and streak checks (ids 1000–2999) with this list. */
export async function nativeSchedule(list: Scheduled[]) {
  await ensureChannel();
  const pending = await LocalNotifications.getPending();
  const old = pending.notifications.filter((n) => n.id >= 1000 && n.id < 3000);
  if (old.length) await LocalNotifications.cancel({ notifications: old.map((n) => ({ id: n.id })) });
  if (list.length) await LocalNotifications.schedule({ notifications: list.map(toNative) });
}

/** One extra notification (focus timer, test), leaving the reminders alone. */
export async function nativeNotifyAt(n: Scheduled) {
  await ensureChannel();
  await LocalNotifications.cancel({ notifications: [{ id: n.id }] }).catch(() => undefined);
  await LocalNotifications.schedule({ notifications: [toNative(n)] });
}
export async function nativeCancel(id: number) { await LocalNotifications.cancel({ notifications: [{ id }] }).catch(() => undefined); }

/** Open the right page when a reminder or the widget is tapped, and refresh state when the app comes back. */
export function initNative(navigate: (url: string) => void, onResume: () => void) {
  if (!isNative()) return () => {};
  const subs: Promise<{ remove: () => Promise<void> }>[] = [
    LocalNotifications.addListener('localNotificationActionPerformed', (e) => { const url = (e.notification.extra as { url?: string } | undefined)?.url; if (url) navigate(url); }),
    App.addListener('resume', onResume),
    App.addListener('appUrlOpen', (e) => { try { const u = new URL(e.url); navigate(`${u.pathname}${u.search}`); } catch { /* ignore */ } }),
  ];
  App.getLaunchUrl().then((launch) => { if (!launch?.url) return; try { const u = new URL(launch.url); navigate(`${u.pathname}${u.search}`); } catch { /* ignore */ } }).catch(() => {});
  return () => { subs.forEach((s) => s.then((h) => h.remove())); };
}
