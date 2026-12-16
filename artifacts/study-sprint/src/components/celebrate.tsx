import { useEffect, useSyncExternalStore } from 'react';
import { pushInbox } from '@/lib/inbox';
import { award, dayKey, getGame, type AwardResult, type Badge, type XpSource } from '@/lib/gamify';

/** Full-screen moments: daily goal met, streak extended, badge earned. */
export interface Celebration { id: number; emoji: string; title: string; detail: string; confetti?: boolean }

let queue: Celebration[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function celebrate(c: Omit<Celebration, 'id'>) { queue = [...queue, { ...c, id: nextId++ }]; emit(); }
const dismiss = () => { queue = queue.slice(1); emit(); };
const useQueue = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => queue, () => queue);

/** Turn the result of an XP award into celebrations. */
export function celebrateAward(result: AwardResult, previousStreakToday: boolean) {
  if (result.goalJustMet) pushInbox({ id: `goal:${new Date().toDateString()}`, icon: '🎯', title: 'Daily goal reached', body: `${result.streak}-day streak. Nice work.`, url: '/learn' });
  if (result.goalJustMet) celebrate({ emoji: '🎯', title: 'Daily goal reached', detail: `${result.streak}-day streak. Same time tomorrow?`, confetti: true });
  else if (!previousStreakToday && result.streak > 1) celebrate({ emoji: '🔥', title: `${result.streak}-day streak`, detail: 'Today counts. Keep it going tomorrow.' });
  celebrateBadges(result.newBadges);
}
export function celebrateBadges(badges: Badge[]) {
  for (const b of badges) pushInbox({ id: `badge:${b.id}`, icon: b.icon, title: `Badge earned: ${b.title}`, body: b.detail, url: '/learn' });
  for (const b of badges) celebrate({ emoji: b.icon, title: `Badge: ${b.title}`, detail: b.detail, confetti: true });
}

const CONFETTI_COLOURS = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b', '#ce82ff', '#ff9600'];

export function CelebrationLayer() {
  const current = useQueue()[0];
  useEffect(() => {
    if (!current) return;
    sound.play('fanfare');
    const t = window.setTimeout(dismiss, 4200);
    return () => window.clearTimeout(t);
  }, [current]);
  if (!current) return null;
  return <div className="celebration" role="status" aria-live="polite" onClick={dismiss} data-testid="celebration">
    {current.confetti && <div className="confetti" aria-hidden>{Array.from({ length: 36 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, background: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length], animationDelay: `${(i % 9) * 0.07}s`, transform: `rotate(${i * 23}deg)` }} />)}</div>}
    <div className="celebration-card" key={current.id}>
      <div className="celebration-emoji">{current.emoji}</div>
      <p className="celebration-title">{current.title}</p>
      <p className="celebration-detail">{current.detail}</p>
      <button type="button" className="celebration-button" onClick={dismiss}>Continue</button>
    </div>
  </div>;
}

// ───────────────────────────── sounds ─────────────────────────────

const SOUND_KEY = 'study-sprint:sound';
type Cue = 'right' | 'wrong' | 'fanfare' | 'tick';

/** Short synthesised cues (no audio files): a two-note chime for right, a low buzz for wrong. */
export const sound = {
  enabled(): boolean { try { return window.localStorage.getItem(SOUND_KEY) !== 'off'; } catch { return true; } },
  set(on: boolean) { try { window.localStorage.setItem(SOUND_KEY, on ? 'on' : 'off'); } catch { /* ignore */ } },
  ctx: null as AudioContext | null,
  lastFanfare: 0,
  play(cue: Cue) {
    if (!sound.enabled()) return;
    if (cue === 'fanfare') { if (Date.now() - sound.lastFanfare < 2000) return; sound.lastFanfare = Date.now(); }
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      sound.ctx ??= new Ctx();
      const ctx = sound.ctx;
      const notes: [number, number, OscillatorType][] =
        cue === 'right' ? [[784, 0, 'sine'], [1175, 0.09, 'sine']]
          : cue === 'wrong' ? [[220, 0, 'square'], [185, 0.12, 'square']]
            : cue === 'tick' ? [[880, 0, 'sine']]
              : [[523, 0, 'triangle'], [659, 0.1, 'triangle'], [784, 0.2, 'triangle'], [1047, 0.32, 'triangle']];
      for (const [freq, at, type] of notes) {
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        osc.type = type; osc.frequency.value = freq;
        const start = ctx.currentTime + at; const len = cue === 'fanfare' && at > 0.3 ? 0.35 : 0.16;
        gain.gain.setValueAtTime(0.0001, start); gain.gain.exponentialRampToValueAtTime(cue === 'wrong' ? 0.05 : 0.12, start + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, start + len);
        osc.connect(gain).connect(ctx.destination); osc.start(start); osc.stop(start + len + 0.02);
      }
    } catch { /* audio unavailable */ }
  },
};

// ───────────────────────────── earning XP ─────────────────────────────

/** Award XP for a study action and show any celebration it unlocks. */
export function earn(xp: number, source: XpSource) {
  const activeToday = (getGame().xpByDay[dayKey()] ?? 0) > 0;
  const result = award(xp, source);
  celebrateAward(result, activeToday);
  return result;
}
