import { useEffect, useRef, useState } from 'react';
import { BellRing, CheckSquare, Pause, Play, Square, Timer } from 'lucide-react';
import { Link } from 'wouter';
import { subjectById } from '@workspace/study-core';
import { earn, sound } from '@/components/celebrate';
import { logFocus } from '@/lib/gamify';
import { isNative, nativeCancel, nativeNotifyAt } from '@/lib/native';
import { showWebNotification, syncReminders } from '@/lib/reminders';
import { PageTitle } from './study-pages';

/**
 * Deep-work sessions: decide the one thing, remove distractions, work for a fixed block, then
 * a short shutdown note (what got done, what's next). XP for the minutes actually worked.
 */
const KEY = 'study-sprint:focus:v1';
const LOG_KEY = 'study-sprint:focus-log:v1';
const LENGTHS = [15, 25, 45, 90] as const;
const SUBJECTS = ['maths', 'physics', 'chemistry', 'computer-science', 'english', 'urdu'];
const CHECKLIST = ['Phone on Do Not Disturb, face down or in another room', 'Only the tabs you need are open', 'Paper, pen and calculator ready', 'Water nearby'];

interface Running { subjectId: string; task: string; minutes: number; endsAt: number; pausedLeft?: number; startedAt: number }
interface LogEntry { at: string; subjectId: string; task: string; minutes: number; done: string; next: string }

const load = <T,>(key: string, fallback: T): T => { try { const raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };
const store = (key: string, value: unknown) => { try { if (value === null) window.localStorage.removeItem(key); else window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ } };

const fmt = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };

export function FocusPage() {
  const [subjectId, setSubjectId] = useState('maths');
  const [task, setTask] = useState('');
  const [minutes, setMinutes] = useState<number>(25);
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST.map(() => false));
  const [running, setRunning] = useState<Running | null>(() => load<Running | null>(KEY, null));
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState<null | { minutes: number; subjectId: string; task: string; xp: number }>(null);
  const [done, setDone] = useState(''); const [next, setNext] = useState('');
  const [log, setLog] = useState<LogEntry[]>(() => load<LogEntry[]>(LOG_KEY, []));
  const wake = useRef<{ release: () => Promise<void> } | null>(null);

  const left = running ? (running.pausedLeft ?? running.endsAt - now) : 0;

  useEffect(() => {
    if (!running || running.pausedLeft !== undefined) return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [running]);

  // keep the screen on during a session (tablet on the desk)
  useEffect(() => {
    if (!running || running.pausedLeft !== undefined) return;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((w) => { wake.current = w; }).catch(() => undefined);
    return () => { void wake.current?.release().catch(() => undefined); wake.current = null; };
  }, [running]);

  useEffect(() => {
    if (running && running.pausedLeft === undefined) document.title = `${fmt(left)} · Focus · Study Sprint`;
    return () => { document.title = 'Study Sprint'; };
  });

  const finish = (worked: number, r: Running) => {
    store(KEY, null); setRunning(null);
    if (isNative() && Date.now() < r.endsAt - 2000) void nativeCancel(3000);
    if (worked < 5) return;
    const xp = Math.round(worked / 2);
    logFocus(worked); earn(xp, 'focus'); sound.play('fanfare');
    setFinished({ minutes: worked, subjectId: r.subjectId, task: r.task, xp });
    void syncReminders();
  };

  useEffect(() => {
    if (running && running.pausedLeft === undefined && left <= 0) {
      void showWebNotification('Focus session done ✅', `${running.minutes} minutes of ${subjectById.get(running.subjectId)?.name ?? 'study'}. Take a 5-minute break away from screens.`, '/focus');
      finish(running.minutes, running);
    }
  });

  const start = () => {
    const r: Running = { subjectId, task: task.trim(), minutes, startedAt: Date.now(), endsAt: Date.now() + minutes * 60_000 };
    store(KEY, r); setRunning(r); setNow(Date.now()); setFinished(null); sound.play('tick');
    if (isNative()) void nativeNotifyAt({ id: 3000, at: new Date(r.endsAt), title: 'Focus session done ✅', body: 'Time for a 5-minute break. Then write down what you finished.', url: '/focus' }).catch(() => undefined);
  };
  const pause = () => {
    if (!running) return;
    const r = running.pausedLeft === undefined ? { ...running, pausedLeft: running.endsAt - Date.now() } : { ...running, endsAt: Date.now() + (running.pausedLeft ?? 0), pausedLeft: undefined };
    store(KEY, r); setRunning(r); setNow(Date.now());
    if (isNative()) { if (r.pausedLeft !== undefined) void nativeCancel(3000); else void nativeNotifyAt({ id: 3000, at: new Date(r.endsAt), title: 'Focus session done ✅', body: 'Time for a 5-minute break. Then write down what you finished.', url: '/focus' }).catch(() => undefined); }
  };
  const stop = () => { if (!running) return; const worked = Math.floor((running.minutes * 60_000 - Math.max(0, left)) / 60_000); finish(worked, running); };
  const saveShutdown = () => {
    if (!finished) return;
    const entry: LogEntry = { at: new Date().toISOString(), subjectId: finished.subjectId, task: finished.task, minutes: finished.minutes, done: done.trim(), next: next.trim() };
    const nextLog = [entry, ...log].slice(0, 30); setLog(nextLog); store(LOG_KEY, nextLog);
    setFinished(null); setDone(''); setNext(''); if (entry.next) setTask(entry.next);
  };

  if (running) {
    const total = running.minutes * 60_000; const pct = 1 - Math.max(0, left) / total;
    const r = 120; const c = 2 * Math.PI * r;
    return <div className="page-in mx-auto max-w-xl py-6 text-center" data-testid="focus-running">
      <p className="mono-font text-[10px] uppercase tracking-[.2em] text-muted-foreground">Deep work · {subjectById.get(running.subjectId)?.name}</p>
      <h1 className="display-font mt-3 text-3xl">{running.task || 'One thing at a time.'}</h1>
      <div className="focus-dial">
        <svg viewBox="0 0 280 280" aria-hidden><circle cx="140" cy="140" r={r} className="xp-ring-track" strokeWidth="14" fill="none" /><circle cx="140" cy="140" r={r} className="focus-dial-fill" strokeWidth="14" fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} strokeLinecap="round" transform="rotate(-90 140 140)" /></svg>
        <div className="focus-dial-time" data-testid="focus-time">{fmt(left)}</div>
      </div>
      <p className="text-sm text-muted-foreground">{running.pausedLeft !== undefined ? 'Paused.' : 'If a distraction pops into your head, write it on paper and get back to work.'}</p>
      <div className="mt-6 flex justify-center gap-3">
        <button type="button" onClick={pause} className="glass-button" data-testid="button-focus-pause">{running.pausedLeft !== undefined ? <><Play size={15} /> Resume</> : <><Pause size={15} /> Pause</>}</button>
        <button type="button" onClick={stop} className="glass-button" data-testid="button-focus-stop"><Square size={15} /> End early</button>
      </div>
    </div>;
  }

  return <div className="page-in">
    <PageTitle eyebrow="Focus · deep work" title={<>One block.<br /><span className="text-muted-foreground">No distractions.</span></>} note="Decide exactly what you will work on, clear distractions, then work until the timer ends. Short breaks between blocks; a quick note at the end so tomorrow starts fast." />
    {finished && <section className="mb-6 glass-card p-6" data-testid="focus-shutdown">
      <p className="text-lg font-semibold">🎉 {finished.minutes} focused minutes · +{finished.xp} XP</p>
      <p className="mt-1 text-sm text-muted-foreground">Take a 5-minute break away from screens. Then close the session with two lines:</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-semibold">What did you finish?</span><textarea value={done} onChange={(e) => setDone(e.target.value)} rows={3} className="search-input w-full" data-testid="input-focus-done" /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">What's the next step?</span><textarea value={next} onChange={(e) => setNext(e.target.value)} rows={3} className="search-input w-full" data-testid="input-focus-next" /></label>
      </div>
      <button type="button" onClick={saveShutdown} className="glass-button mt-4" data-testid="button-focus-save"><CheckSquare size={15} /> Save and close the session</button>
    </section>}
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="glass-card p-6">
        <p className="text-sm font-semibold">1. Subject</p>
        <div className="mt-2 flex flex-wrap gap-2">{SUBJECTS.map((id) => <button key={id} type="button" onClick={() => setSubjectId(id)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${id === subjectId ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{subjectById.get(id)?.name}</button>)}</div>
        <label className="mt-5 block text-sm"><span className="font-semibold">2. The one thing you'll do</span><input value={task} onChange={(e) => setTask(e.target.value)} placeholder="e.g. 10 questions on simultaneous equations, then mark them" className="search-input mt-2 w-full" data-testid="input-focus-task" /></label>
        <p className="mt-5 text-sm font-semibold">3. Length</p>
        <div className="mt-2 flex flex-wrap gap-2">{LENGTHS.map((m) => <button key={m} type="button" onClick={() => setMinutes(m)} data-testid={`button-focus-${m}`} className={`rounded-xl border px-4 py-2 text-sm font-semibold ${m === minutes ? 'border-primary bg-accent text-accent-foreground' : 'border-border'}`}>{m} min</button>)}</div>
        <p className="mt-5 text-sm font-semibold">4. Clear the desk</p>
        <ul className="mt-2 space-y-2">{CHECKLIST.map((item, i) => <li key={item}><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked[i]} onChange={() => setChecked(checked.map((c, j) => (j === i ? !c : c)))} /> {item}</label></li>)}</ul>
        <button type="button" onClick={start} className="lesson-check mt-6" data-testid="button-focus-start"><Timer size={17} /> Start {minutes} minutes</button>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><BellRing size={13} /> You'll get a notification when the time is up (if notifications are on). Earn 1 XP for every 2 minutes.</p>
      </section>
      <aside className="space-y-5">
        <div className="glass-card p-5"><p className="text-sm font-semibold">Block apps that steal focus</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Timers help, but blocking works better. See the browser setup on the <Link href="/how-to-learn" className="underline underline-offset-2">How to learn</Link> page for hiding YouTube Shorts and limiting time-wasting sites.</p></div>
        {log.length > 0 && <div className="glass-card p-5" data-testid="focus-log"><p className="mb-3 text-sm font-semibold">Recent sessions</p><ul className="space-y-3">{log.slice(0, 6).map((e) => <li key={e.at} className="border-b border-border pb-3 text-xs last:border-0"><p className="font-semibold">{e.minutes} min · {subjectById.get(e.subjectId)?.name} <span className="font-normal text-muted-foreground">{new Date(e.at).toLocaleDateString()}</span></p>{e.task && <p className="text-muted-foreground">{e.task}</p>}{e.done && <p className="mt-1">Done: {e.done}</p>}{e.next && <p>Next: {e.next}</p>}</li>)}</ul></div>}
      </aside>
    </div>
  </div>;
}
