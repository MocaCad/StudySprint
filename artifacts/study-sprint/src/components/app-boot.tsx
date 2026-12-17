import { useEffect, useState } from 'react';
import { setTheme } from '@/lib/preferences';
import { startReader } from '@/lib/handwriting';
import { useLocation, useSearch } from 'wouter';
import { dayKey, getGame, reconcileStreak, reloadGame, streakOf } from '@/lib/gamify';
import { seedDemoIfEmpty } from '@/lib/demo';
import { refreshFeed } from '@/lib/feed';
import { pushInbox } from '@/lib/inbox';
import { playVideo } from '@/components/video-overlay';
import { initNative, isNative, nativeNotifyNow, nativePermission, openExternal } from '@/lib/native';
import { getReminderSettings, scheduleSync, showWebNotification, syncReminders } from '@/lib/reminders';

/** In-app notifications that don't need any system permission. Run on start and when the app comes back. */
function inboxTick() {
  const now = new Date(); const today = dayKey(now); const game = getGame();
  const studied = (game.xpByDay[today] ?? 0) > 0; const streak = streakOf(game, today);
  const r = getReminderSettings();
  const mins = now.getHours() * 60 + now.getMinutes();
  const at = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  if (!studied && mins >= at(r.time)) pushInbox({ id: `remind:${today}`, icon: '📚', title: 'Time for today\'s lesson', body: streak ? `Five minutes keeps your ${streak}-day streak going.` : 'One short lesson starts a streak.', url: '/learn' });
  if (!studied && streak > 0 && mins >= at(r.saverTime)) pushInbox({ id: `risk:${today}`, icon: '🔥', title: `Your ${streak}-day streak ends at midnight`, body: 'One quick lesson saves it.', url: '/learn' });
}

/** Keeps reminders, the widget, the online feed and the inbox up to date, and handles taps on notifications. */
export function AppBoot() {
  const [location, navigate] = useLocation();
  const [oldEngine, setOldEngine] = useState(false);
  useEffect(() => {
    // cascade layers are what the app's styles are built on; very old built-in browsers lack them
    setOldEngine(typeof window !== 'undefined' && !('CSSLayerBlockRule' in window));
    // first launch of the app: ask once for notification permission so reminders just work
    if (isNative()) { try { if (!window.localStorage.getItem('study-sprint:asked-notify')) { window.localStorage.setItem('study-sprint:asked-notify', '1'); void nativePermission(true).then(() => syncReminders()); } } catch { /* ignore */ } }
    void syncReminders();
    inboxTick();
    void refreshFeed();
    const onChange = () => scheduleSync();
    window.addEventListener('study-sprint:game-changed', onChange);
    const tick = window.setInterval(inboxTick, 5 * 60_000);
    const stopNative = initNative(navigate, () => { reloadGame(); reconcileStreak(); scheduleSync(); inboxTick(); void refreshFeed(); }, (n) => {
      pushInbox({ id: `ln:${n.id}:${dayKey()}`, icon: '🔔', title: n.title, body: n.body, url: n.url });
    });
    return () => { window.removeEventListener('study-sprint:game-changed', onChange); window.clearInterval(tick); stopNative(); };
  }, [navigate]);
  // one-off actions passed in a link (also used by the automated screenshot tour of the app)
  const search = useSearch();
  useEffect(() => {
    const params = new URLSearchParams(search);
    if (params.get('demo') === '1') seedDemoIfEmpty();
    const theme = params.get('theme');
    if (theme === 'dark' || theme === 'light' || theme === 'system') setTheme(theme);
    if (params.get('reader') === '1') startReader();
    if (params.get('preview-notify') === '1') void (async () => {
      if (isNative()) { await nativePermission(true); await nativeNotifyNow({ id: 998, title: 'Study Sprint reminders work ✅', body: 'This is how your daily reminder looks. Tap to open your Learn path.', url: '/learn' }).catch((e) => console.error('[study-sprint] test notification failed', e)); }
      else await showWebNotification('Study Sprint reminders work ✅', 'This is how your daily reminder looks.');
    })();
    const play = params.get('play');
    if (play && /^[\w-]{11}$/.test(play)) playVideo(`https://www.youtube.com/watch?v=${play}`);
    const ext = params.get('open-external');
    if (ext && /^https:\/\//.test(ext) && isNative()) void openExternal(ext);
  }, [search, location]);
  if (!oldEngine) return null;
  return <div className="old-engine" role="alert" data-testid="old-engine-banner">
    {isNative()
      ? <>This device's built-in web engine is too old to show Study Sprint properly. Update <strong>Android System WebView</strong> (on Huawei: <strong>Huawei WebView</strong> in AppGallery), then reopen the app.</>
      : <>This browser is too old to show Study Sprint properly. Please update it, or use a current browser such as Firefox.</>}
  </div>;
}
