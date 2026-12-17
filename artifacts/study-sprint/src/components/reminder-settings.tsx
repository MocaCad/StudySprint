import { useEffect, useState } from 'react';
import { BatteryCharging, Bell, BellOff, BellRing, CalendarPlus, CheckCircle2, Clock, Download, Settings2, Smartphone, XCircle } from 'lucide-react';
import { isNative, nativeNotificationStatus, nativeNotifyAt, nativeNotifyNow, openAppSettings, openBatterySettings, openNotificationSettings, requestExactAlarms } from '@/lib/native';
import { notificationPermission, registerBackgroundCheck, reminderCalendar, saveReminderSettings, showWebNotification, useReminderSettings, type Permission } from '@/lib/reminders';

export const APK_URL = 'https://github.com/MocaCad/StudySprint/releases/latest/download/StudySprint.apk';

function downloadCalendar() {
  const blob = new Blob([reminderCalendar()], { type: 'text/calendar' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'study-sprint-reminders.ics';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

/** Reminder controls (Settings page, and the Learn page prompt). */
export function ReminderSettings() {
  const s = useReminderSettings();
  const [permission, setPermission] = useState<Permission>('prompt');
  const [background, setBackground] = useState<boolean | null>(null);
  const [note, setNote] = useState('');
  const native = isNative();
  useEffect(() => { void notificationPermission(false).then(setPermission); }, []);

  const enable = async (on: boolean) => {
    if (!on) { saveReminderSettings({ ...s, enabled: false }); setNote('Reminders off.'); return; }
    const p = await notificationPermission(true);
    setPermission(p);
    saveReminderSettings({ ...s, enabled: true });
    if (p === 'granted') {
      if (!native) setBackground(await registerBackgroundCheck());
      setNote(native ? 'Reminders scheduled on this phone.' : 'Reminders on.');
    } else setNote(p === 'denied' ? 'Notifications are blocked for this app. Allow them in the system settings, or use the calendar option below.' : 'This browser cannot show notifications. Use the Android app or the calendar option below.');
  };

  const test = async () => {
    if (native) {
      const p = permission === 'granted' ? 'granted' : await notificationPermission(true);
      setPermission(p);
      if (p !== 'granted') { setNote('Notifications are blocked for Study Sprint. Tap “Open notification settings” below and allow them.'); return; }
      try {
        await nativeNotifyNow({ id: 990, title: 'Study Sprint reminders work ✅', body: 'This is how your daily reminder will look. Tap to open your Learn path.', url: '/learn' });
        setNote('Sent. It should pop up now; if it only appears when you pull down from the top, turn on “Banners” in the notification settings below.');
      } catch { setNote('Notifications are switched off for Study Sprint. Tap “Open notification settings” below and turn them on.'); }
    } else { await showWebNotification('Study Sprint reminders work ✅', 'This is how your daily reminder will look.'); setNote('Test sent.'); }
  };

  return <section className="border border-border bg-card p-6 md:p-8" data-testid="card-notifications">
    <div className="flex items-start gap-4"><Bell size={18} className="mt-1 text-muted-foreground" /><div className="flex-1">
      <h2 className="text-xl font-semibold">Reminders and notifications</h2>
      <p className="mt-1 text-sm text-muted-foreground">A daily nudge at a time you choose, and a streak check in the evening if you haven't studied yet. Once you've studied for the day, that day's reminders are cancelled.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => enable(!s.enabled)} data-testid="button-toggle-reminders" className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${s.enabled ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary'}`}>{s.enabled ? <Bell size={15} /> : <BellOff size={15} />} {s.enabled ? 'Reminders on' : 'Turn on reminders'}</button>
        {(native || (s.enabled && permission === 'granted')) && <button type="button" onClick={test} className={native ? 'lesson-check' : 'text-sm font-semibold underline underline-offset-4'} data-testid="button-test-notification"><BellRing size={15} className={native ? '' : 'hidden'} /> Send a test notification</button>}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-semibold">Daily reminder</span><input type="time" value={s.time} onChange={(e) => saveReminderSettings({ ...s, time: e.target.value || '17:00' })} className="search-input w-full" data-testid="input-reminder-time" /></label>
        <label className="text-sm"><span className="mb-1 flex items-center justify-between font-semibold">Evening streak check <input type="checkbox" checked={s.streakSaver} onChange={(e) => saveReminderSettings({ ...s, streakSaver: e.target.checked })} aria-label="Evening streak check" /></span><input type="time" value={s.saverTime} disabled={!s.streakSaver} onChange={(e) => saveReminderSettings({ ...s, saverTime: e.target.value || '21:00' })} className="search-input w-full disabled:opacity-50" data-testid="input-saver-time" /></label>
      </div>
      {note && <p className="mt-4 text-sm" data-testid="status-reminders">{note}</p>}
      {!native && <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs leading-5 text-muted-foreground" data-testid="web-reminder-note"><strong className="text-foreground">On the website</strong>, reminders always appear in the bell at the top{s.enabled && permission === 'granted' ? (background ? ', and this browser will also check a few times a day in the background' : ', and as phone notifications only while this page is open') : ''}. Most phone browsers can't wake a closed web page, so for reminders that arrive when Study Sprint is closed, use the Android app.</p>}
      {native && <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">Reminders are scheduled on this device for the next two weeks and rebuilt every time you open the app. They also appear in the bell at the top.</p>}
      {!native && <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
        <a href={APK_URL} className="lesson-check" data-testid="link-get-app"><Smartphone size={15} /> Get the Android app <Download size={13} /></a>
        <button type="button" onClick={downloadCalendar} className="glass-button" data-testid="button-calendar"><CalendarPlus size={15} /> Add reminders to my calendar (.ics)</button>
      </div>}
      {native && <NativeNotificationCheck onNote={setNote} />}
    </div></div>
  </section>;
}

type Status = Awaited<ReturnType<typeof nativeNotificationStatus>>;

/** The app's checklist for notifications on this phone, with a button to fix each thing that is off. */
function NativeNotificationCheck({ onNote }: { onNote: (note: string) => void }) {
  const [status, setStatus] = useState<Status>(null);
  const refresh = () => { void nativeNotificationStatus().then(setStatus); };
  useEffect(() => {
    refresh();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
  if (!status) return null;
  const huawei = /huawei|honor/i.test(status.manufacturer);
  const rows: { ok: boolean; label: string; detail: string; fix?: { label: string; run: () => unknown } }[] = [
    { ok: status.permission === 'granted' && status.enabled, label: 'Allowed to send notifications', detail: status.enabled ? 'On' : 'Switched off for Study Sprint', fix: { label: 'Open notification settings', run: openNotificationSettings } },
    { ok: status.channelImportance >= 4, label: 'Pop-up banners', detail: status.channelImportance >= 4 ? 'Reminders can pop up on screen' : 'Reminders only appear in the shade', fix: { label: 'Turn on banners', run: openNotificationSettings } },
    { ok: status.exact, label: 'On-time reminders', detail: status.exact ? 'Reminders arrive on the minute' : 'Android may deliver them a few minutes late', fix: { label: 'Allow exact times', run: async () => { await requestExactAlarms(); refresh(); } } },
    { ok: status.batteryUnrestricted, label: 'Allowed to run in the background', detail: status.batteryUnrestricted ? 'Battery saving won\'t block reminders' : 'Battery saving can stop reminders while the app is closed', fix: { label: 'Allow', run: openBatterySettings } },
  ];
  const later = async () => {
    try {
      await nativeNotifyAt({ id: 991, at: new Date(Date.now() + 60_000), title: 'Scheduled reminder ✅', body: 'Reminders arrive even when Study Sprint is closed. Tap to open the app.', url: '/learn' });
      onNote('Scheduled for one minute from now. Close the app or lock the screen to check it arrives.');
    } catch { onNote('Could not schedule it: notifications are switched off for Study Sprint.'); }
  };
  return <div className="mt-5 rounded-2xl border border-border p-4" data-testid="notification-check">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">Notifications on this phone</p><button type="button" onClick={later} className="glass-button" data-testid="button-test-later"><Clock size={14} /> Test a reminder in 1 minute</button></div>
    <ul className="space-y-2">
      {rows.map((row) => <li key={row.label} className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/50 px-3 py-2.5 text-sm">
        {row.ok ? <CheckCircle2 size={17} className="text-emerald-600 dark:text-emerald-400" /> : <XCircle size={17} className="text-rose-600 dark:text-rose-400" />}
        <span className="min-w-0 flex-1"><span className="block font-semibold">{row.label}</span><span className="block text-xs text-muted-foreground">{row.detail}</span></span>
        {!row.ok && row.fix && <button type="button" onClick={() => void row.fix!.run()} className="rounded-lg border border-primary px-3 py-1.5 text-xs font-semibold text-primary" data-testid={`button-fix-${row.label.split(' ')[0].toLowerCase()}`}>{row.fix.label}</button>}
      </li>)}
    </ul>
    {huawei && <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-5" data-testid="huawei-steps">
      <p className="mb-1 flex items-center gap-2 font-semibold"><BatteryCharging size={14} /> On this {status.manufacturer} {status.model}</p>
      <p>Huawei phones stop apps from waking up unless you allow it. Open <strong>Settings → Battery → App launch</strong>, find <strong>Study Sprint</strong>, switch off <em>Manage automatically</em>, then turn on <strong>Auto-launch</strong>, <strong>Secondary launch</strong> and <strong>Run in background</strong>. In <strong>Notifications → Study Sprint</strong>, turn on <strong>Banners</strong> and <strong>Lock screen</strong>.</p>
      <button type="button" onClick={() => void openAppSettings()} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-semibold"><Settings2 size={13} /> Open Study Sprint's settings</button>
    </div>}
  </div>;
}
