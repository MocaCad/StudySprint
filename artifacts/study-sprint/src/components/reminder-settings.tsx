import { useEffect, useState } from 'react';
import { Bell, BellOff, CalendarPlus, Download, Smartphone } from 'lucide-react';
import { isNative, nativeNotifyAt } from '@/lib/native';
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
      await nativeNotifyAt({ id: 999, at: new Date(Date.now() + 5000), title: 'Study Sprint reminders work ✅', body: 'This is how your daily reminder will look.', url: '/learn' });
      setNote('A test notification will arrive in about 5 seconds.');
    } else { await showWebNotification('Study Sprint reminders work ✅', 'This is how your daily reminder will look.'); setNote('Test sent.'); }
  };

  return <section className="border border-border bg-card p-6 md:p-8" data-testid="card-notifications">
    <div className="flex items-start gap-4"><Bell size={18} className="mt-1 text-muted-foreground" /><div className="flex-1">
      <h2 className="text-xl font-semibold">Reminders and notifications</h2>
      <p className="mt-1 text-sm text-muted-foreground">A daily nudge at a time you choose, and a streak check in the evening if you haven't studied yet. Once you've studied for the day, that day's reminders are cancelled.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => enable(!s.enabled)} data-testid="button-toggle-reminders" className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${s.enabled ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary'}`}>{s.enabled ? <Bell size={15} /> : <BellOff size={15} />} {s.enabled ? 'Reminders on' : 'Turn on reminders'}</button>
        {s.enabled && permission === 'granted' && <button type="button" onClick={test} className="text-sm font-semibold underline underline-offset-4" data-testid="button-test-notification">Send a test</button>}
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
      {native && <p className="mt-4 text-xs leading-5 text-muted-foreground">On Huawei and some other phones, reminders can be stopped by battery saving. If they don't arrive, open Settings → Battery → App launch, find Study Sprint and allow it to run in the background.</p>}
    </div></div>
  </section>;
}
