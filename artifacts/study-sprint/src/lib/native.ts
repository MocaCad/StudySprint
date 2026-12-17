import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { App } from '@capacitor/app';
import { DefaultWebViewOptions, InAppBrowser, ToolbarPosition } from '@capacitor/inappbrowser';
import { StatusBar, Style } from '@capacitor/status-bar';
import { playVideo } from '@/components/video-overlay';
import { onThemeApplied } from '@/lib/preferences';

/** True inside the Android app; false on the website. */
export const isNative = () => Capacitor.isNativePlatform();

/** Home-screen widget bridge (android/app/src/main/java/.../StudyWidgetPlugin.java). */
interface WidgetState { streak: number; xpToday: number; xpGoal: number; studiedDay: string; freezes: number; next: string; nextUrl: string }
export interface NotificationStatus { enabled: boolean; channelImportance: number; batteryUnrestricted: boolean; manufacturer: string; model: string; sdk: number }
interface StudyWidgetPlugin {
  update(state: WidgetState): Promise<void>;
  notificationStatus(): Promise<NotificationStatus>;
  testNotification(options: { id?: number; title: string; body: string; url: string }): Promise<void>;
  openNotificationSettings(): Promise<void>;
  openAppSettings(): Promise<void>;
  openBatterySettings(): Promise<void>;
}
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

// Exact alarms when Android allows them (reminders arrive on the minute); otherwise inexact ones,
// which Android may deliver a few minutes late. We never send the user to the "Alarms & reminders"
// screen unasked: Settings has a button for that.
let exactAllowed: boolean | null = null;
async function canUseExact(): Promise<boolean> {
  if (exactAllowed !== null) return exactAllowed;
  try { exactAllowed = (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted'; } catch { exactAllowed = false; }
  return exactAllowed;
}
const toNative = (n: Scheduled, exact: boolean) => ({ id: n.id, title: n.title, body: n.body, channelId: 'reminders', smallIcon: 'ic_stat_notify', iconColor: '#1d8a7e', isExactNotification: exact, schedule: { at: n.at, allowWhileIdle: true }, extra: { url: n.url ?? '/learn' } });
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
  if (list.length) { const exact = await canUseExact(); await LocalNotifications.schedule({ notifications: list.map((n) => toNative(n, exact)) }); }
}

/** One extra notification (focus timer, test), leaving the reminders alone. */
export async function nativeNotifyAt(n: Scheduled) {
  await ensureChannel();
  await LocalNotifications.cancel({ notifications: [{ id: n.id }] }).catch(() => undefined);
  await LocalNotifications.schedule({ notifications: [toNative(n, await canUseExact())] });
}
/** Everything the Settings page shows about notifications on this phone. */
export async function nativeNotificationStatus(): Promise<NotificationStatus & { permission: 'granted' | 'denied' | 'prompt'; exact: boolean } | null> {
  if (!isNative()) return null;
  try {
    exactAllowed = null;
    const [status, permission, exact] = await Promise.all([StudyWidget.notificationStatus(), nativePermission(false), canUseExact()]);
    return { ...status, permission, exact };
  } catch { return null; }
}
/** Show a notification this instant (posted directly, no alarm). Tapping it opens the app at `url`. */
export async function nativeNotifyNow(n: { id?: number; title: string; body: string; url: string }) {
  await ensureChannel();
  await StudyWidget.testNotification(n);
}
export const openNotificationSettings = () => StudyWidget.openNotificationSettings().catch(() => undefined);
export const openAppSettings = () => StudyWidget.openAppSettings().catch(() => undefined);
export const openBatterySettings = () => StudyWidget.openBatterySettings().catch(() => undefined);
export async function requestExactAlarms() { try { await LocalNotifications.changeExactNotificationSetting(); } catch { /* not needed on this Android version */ } exactAllowed = null; return canUseExact(); }

export async function nativeCancel(id: number) { await LocalNotifications.cancel({ notifications: [{ id }] }).catch(() => undefined); }

/**
 * Open a web page inside the app (an in-app browser window with a Close button), never by
 * handing the user over to Chrome. On the website it opens a new tab as usual.
 */
export async function openExternal(url: string) {
  if (!isNative()) { window.open(url, '_blank', 'noopener'); return; }
  try {
    await InAppBrowser.openInWebView({ url, options: { ...DefaultWebViewOptions, showURL: true, showToolbar: true, toolbarPosition: ToolbarPosition.TOP, showNavigationButtons: true, closeButtonText: 'Back to Study Sprint', mediaPlaybackRequiresUserAction: false } });
  } catch { window.open(url, '_blank'); }
}

/** In the app, catch taps on links to other websites and open them in the in-app browser. */
function interceptExternalLinks() {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0) return;
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a) return;
    const href = a.href;
    if (!/^https?:/i.test(href)) return;
    if (new URL(href).origin === window.location.origin) return;
    e.preventDefault();
    // YouTube videos play in the app's own player (no recommendations); other sites in the in-app browser
    if (!a.hasAttribute('data-external-ok') && playVideo(href)) return;
    void openExternal(href);
  };
  document.addEventListener('click', onClick, true);
  const open = window.open.bind(window);
  window.open = ((url?: string | URL, target?: string, features?: string) => {
    const href = url ? String(url) : '';
    if (/^https?:/i.test(href) && new URL(href, window.location.href).origin !== window.location.origin) { void openExternal(href); return null; }
    return open(url, target, features);
  }) as typeof window.open;
  return () => document.removeEventListener('click', onClick, true);
}

/** studysprint://app/learn?subject=maths → /learn?subject=maths (parsed by hand: URL() is unreliable for custom schemes in older web views). */
export function deepLinkPath(url: string): string | null {
  const m = /^studysprint:\/\/app(\/[^#]*)?/i.exec(url);
  return m ? (m[1] || '/') : null;
}

/** Open the right page when a reminder or the widget is tapped, and refresh state when the app comes back. */
export function initNative(navigate: (url: string) => void, onResume: () => void, onDelivered?: (n: { id: number; title: string; body: string; url?: string }) => void) {
  if (!isNative()) return () => {};
  const stopLinks = interceptExternalLinks();
  document.documentElement.classList.add('is-native');
  const stopTheme = onThemeApplied((dark) => {
    StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => undefined);
    StatusBar.setBackgroundColor({ color: dark ? '#0b0b0d' : '#f5f7fa' }).catch(() => undefined);
  });
  const subs: Promise<{ remove: () => Promise<void> }>[] = [
    LocalNotifications.addListener('localNotificationReceived', (n) => onDelivered?.({ id: n.id, title: n.title ?? '', body: n.body ?? '', url: (n.extra as { url?: string } | undefined)?.url })),
    LocalNotifications.addListener('localNotificationActionPerformed', (e) => { const url = (e.notification.extra as { url?: string } | undefined)?.url; onDelivered?.({ id: e.notification.id, title: e.notification.title ?? '', body: e.notification.body ?? '', url }); if (url) navigate(url); }),
    App.addListener('resume', onResume),
    App.addListener('appUrlOpen', (e) => { console.info('[study-sprint] open', e.url); const path = deepLinkPath(e.url); if (path) navigate(path); }),
  ];
  App.getLaunchUrl().then((launch) => { const path = launch?.url ? deepLinkPath(launch.url) : null; if (path) navigate(path); }).catch(() => {});
  // reminders that fired while the app was closed go into the in-app inbox too
  LocalNotifications.getDeliveredNotifications().then((d) => d.notifications.forEach((n) => onDelivered?.({ id: n.id, title: n.title ?? '', body: n.body ?? '', url: (n.data as { url?: string } | undefined)?.url }))).catch(() => undefined);
  return () => { stopLinks(); stopTheme(); subs.forEach((s) => s.then((h) => h.remove())); };
}
