import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { ArrowLeft, Bell, BookOpen, Check, ChevronDown, Delete, Flag, Lightbulb, RotateCcw, Smartphone, Sparkles, Target, Timer, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { Link, useLocation, useSearch } from 'wouter';
import { noteById, subjectById, topicsBySubject } from '@workspace/study-core';
import { submitReview } from '@workspace/api-client-react';
import { Diagram } from '@/components/diagram';
import { celebrateBadges, earn, sound } from '@/components/celebrate';
import { GamePanel } from '@/components/game-widgets';
import { BookStack, DART, FlyingPlane } from '@/components/mascots';
import { InkPad } from '@/components/ink-pad';
import { APK_URL } from '@/components/reminder-settings';
import { BADGES, XP_GOALS, completeLesson, recordAnswer, setXpGoal, useGame, weakTopics } from '@/lib/gamify';
import { buildLesson, checkNumber, setLastSubject, type LessonItem, type LessonType } from '@/lib/lessons';
import { hasGenerators } from '@/lib/generators';
import { isNative } from '@/lib/native';
import { buildPath, checkpointKey, stopKey, type Path, type Stop } from '@/lib/path';
import { useReminderSettings } from '@/lib/reminders';
import { useStudyProgress } from '@/lib/study-progress';
import { MathSpan, Rich, Working } from './notes';
import { PageTitle } from './study-pages';

const PATH_SUBJECTS = ['maths', 'physics', 'chemistry', 'computer-science', 'english', 'urdu'] as const;
const lessonHref = (type: LessonType, subjectId: string, topicId?: string) => `/lesson?type=${type}&subject=${subjectId}${topicId ? `&topic=${topicId}` : ''}`;

function usePath(subjectId: string): Path {
  const progress = useStudyProgress();
  const game = useGame();
  return useMemo(() => buildPath(subjectId, progress.notesRead, game.nodes), [subjectId, progress.notesRead, game.nodes]);
}

// ───────────────────────────── snake trail ─────────────────────────────

interface Placed { x: number; y: number; stop: Stop; index: number }

/** Lay the stops out like a snake on a board: left to right, turn, right to left, turn… */
function layout(count: number, width: number) {
  const gapX = width < 520 ? 92 : 124; const rowH = width < 520 ? 128 : 150;
  const bulge = Math.min(64, rowH * 0.42);
  const usable = Math.max(200, width - 2 * (bulge + 34));
  const cols = Math.max(3, Math.min(8, Math.floor(usable / gapX) + 1));
  const x0 = (width - (cols - 1) * gapX) / 2; const top = 78;
  const pos = (i: number) => { const row = Math.floor(i / cols); const c = i % cols; const col = row % 2 === 0 ? c : cols - 1 - c; return { x: x0 + col * gapX, y: top + row * rowH, row }; };
  const rows = Math.ceil(count / cols);
  return { pos, cols, rowH, bulge, gapX, height: top + Math.max(rows - 1, 0) * rowH + 110 };
}

/** SVG path through stops a..b (inclusive): straight along a row, a U-turn between rows. */
function trackPath(points: { x: number; y: number; row: number }[], bulge: number) {
  if (!points.length) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1], q = points[i];
    if (p.row === q.row) d += ` L ${q.x} ${q.y}`;
    else { const dir = p.row % 2 === 0 ? 1 : -1; const bx = p.x + dir * bulge * 1.6; d += ` C ${bx} ${p.y}, ${bx} ${q.y}, ${q.x} ${q.y}`; }
  }
  return d;
}

function SnakeTrail({ path, onPick, selected }: { path: Path; onPick: (i: number) => void; selected: number | null }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(760);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el); setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const { stops, nextIndex } = path;
  const L = layout(stops.length, width);
  const pts = stops.map((_, i) => L.pos(i));
  const trail = trackPath(pts.slice(0, Math.min(nextIndex + 1, pts.length)), L.bulge);
  const ahead = trackPath(pts.slice(Math.min(nextIndex, pts.length - 1)), L.bulge);
  const headIndex = Math.min(nextIndex, pts.length - 1);
  // the plane flies the last couple of stops every time the path opens, drawing its trail behind it
  const flight = trackPath(pts.slice(Math.max(0, headIndex - 2), headIndex + 1), L.bulge);
  const placed: Placed[] = stops.map((stop, index) => ({ ...pts[index], stop, index }));
  const chapterStarts = new Set(path.chapters.map((c) => stops.indexOf(c.stops[0])));
  return <div ref={box} className="snake-board" style={{ height: L.height }} data-testid="snake-board">
    <svg className="snake-svg" width={width} height={L.height} aria-hidden>
      <path d={ahead} className="snake-ahead" />
      {nextIndex > 0 && <path d={trail} className="snake-done" />}
    </svg>
    {placed.map(({ x, y, stop, index }) => {
      const isNext = index === nextIndex; const ch = path.chapters[stop.chapter];
      return <div key={stop.key}>
        {chapterStarts.has(index) && <span className="snake-chapter" style={{ left: Math.max(8, Math.min(x - 40, width - 230)), top: y - 66 }}>Chapter {stop.chapter + 1} · {ch.name}</span>}
        <button type="button" onClick={() => onPick(index)} className={`snake-stop is-${stop.kind} ${stop.done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${stop.read && !stop.done ? 'is-half' : ''} ${selected === index ? 'is-selected' : ''}`} style={{ left: x, top: y }} data-testid={`stop-${index}`} aria-label={`${stop.title}${stop.done ? ', done' : isNext ? ', next' : ''}`}>
          {stop.done ? <Check size={20} strokeWidth={3} /> : stop.kind === 'checkpoint' ? <Flag size={18} strokeWidth={2.4} /> : <span className="snake-stop-n">{index + 1}</span>}
        </button>
        <span className={`snake-label ${isNext ? 'is-next' : ''}`} style={{ left: x, top: y + 30, width: L.gapX - 8 }}>{stop.kind === 'checkpoint' ? 'Checkpoint' : stop.title}</span>
      </div>;
    })}
    {pts.length > 0 && <svg className="snake-svg is-top" width={width} height={L.height} aria-hidden data-testid="path-plane">
      <g key={`${headIndex}-${width}`}>
        <g className="plane-bob" transform="translate(-44 0)">
          <path d="M -92 18 C -76 18, -58 16, -54 4 C -50 -8, -62 -17, -70 -8 C -78 1, -64 13, -48 7 C -38 3, -28 0, -18 0" className="plane-trail" />
          <path d={DART} className="plane-dart" transform="scale(1.35)" />
        </g>
        <animateMotion dur="1.5s" begin="0.15s" fill="freeze" rotate="auto" path={flight} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".35 0 .2 1" />
      </g>
    </svg>}
  </div>;
}

/** What a stop involves, with the button to do the next part. */
function StopPanel({ stop, index, onClose }: { stop: Stop; index: number; onClose: () => void }) {
  const note = stop.note;
  const chapterName = topicsBySubject(stop.subjectId).find((t) => t.id === stop.topicId)?.name ?? stop.topicId;
  const lesson = stop.kind === 'note' ? `/lesson?type=stop&subject=${stop.subjectId}&topic=${stop.topicId}&note=${note!.id}` : `/lesson?type=checkpoint&subject=${stop.subjectId}&topic=${stop.topicId}`;
  return <div className="stop-panel" role="dialog" aria-label={stop.title} data-testid="stop-panel">
    <button type="button" className="stop-panel-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
    <p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">Stop {index + 1} · {chapterName}</p>
    <h2 className="mt-1 text-xl font-semibold leading-tight">{stop.kind === 'checkpoint' ? `Checkpoint: ${chapterName}` : stop.title}</h2>
    {note && <p className="mt-1 text-sm text-muted-foreground">{note.summary}</p>}
    <ol className="stop-steps">
      {stop.kind === 'note' && <li className={stop.read ? 'is-done' : ''}>
        <span className="stop-step-dot">{stop.read ? <Check size={14} strokeWidth={3} /> : 1}</span>
        <div className="flex-1"><p className="font-semibold">Read the note</p><p className="text-xs text-muted-foreground">Then come back here.</p></div>
        <Link href={`/notes/${note!.id}?from=path`} className={stop.read ? 'glass-button' : 'lesson-check'} data-testid="link-stop-read"><BookOpen size={15} /> {stop.read ? 'Read again' : 'Read'}</Link>
      </li>}
      <li className={stop.practised ? 'is-done' : ''}>
        <span className="stop-step-dot">{stop.practised ? <Check size={14} strokeWidth={3} /> : stop.kind === 'note' ? 2 : 1}</span>
        <div className="flex-1"><p className="font-semibold">{stop.kind === 'note' ? 'Practise it' : 'Chapter check'}</p><p className="text-xs text-muted-foreground">{stop.kind === 'note' ? 'Recall, fill the gaps in worked examples, fresh questions.' : 'Exam questions, fresh and online questions, flashcards.'}</p></div>
        <Link href={lesson} className={stop.kind === 'note' && !stop.read ? 'glass-button' : 'lesson-check'} data-testid="link-stop-practise"><Target size={15} /> {stop.practised ? 'Again' : 'Start'}</Link>
      </li>
    </ol>
  </div>;
}

export function LearnPage() {
  const params = new URLSearchParams(useSearch());
  const requested = params.get('subject') ?? 'maths';
  const subjectId = (PATH_SUBJECTS as readonly string[]).includes(requested) ? requested : 'maths';
  const subject = subjectById.get(subjectId)!;
  const path = usePath(subjectId);
  const game = useGame();
  const weak = weakTopics(game, subjectId);
  const mistakes = game.mistakes.filter((m) => m.subjectId === subjectId).length;
  const [selected, setSelected] = useState<number | null>(null);
  const chaptersDone = path.chapters.filter((c) => c.done === c.total).length;
  const pct = path.stops.length ? Math.round((path.done / path.stops.length) * 100) : 0;
  const canFresh = topicsBySubject(subjectId).some((t) => hasGenerators(subjectId, t.id));
  useEffect(() => { setLastSubject(subjectId); setSelected(null); }, [subjectId]);
  useEffect(() => {
    const t = window.setTimeout(() => document.querySelector('.snake-stop.is-next')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250);
    return () => window.clearTimeout(t);
  }, [subjectId]);
  const sel = selected !== null ? path.stops[selected] : null;

  return <div className="page-in">
    <PageTitle eyebrow="Learn · your path" title={<>{subject.name}<br /><span className="text-muted-foreground">one stop at a time.</span></>} note="Every note is a stop on the trail: read it, then practise it. Each chapter ends with a checkpoint. The paper plane shows where you are; the trail behind it is what you've done." />
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap gap-2" role="tablist">
          {PATH_SUBJECTS.map((id) => { const s = subjectById.get(id)!; return <Link key={id} href={`/learn?subject=${id}`} role="tab" aria-selected={id === subjectId} data-testid={`tab-learn-${id}`} className={`rounded-full border px-4 py-2 text-sm font-semibold ${id === subjectId ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}>{s.name}</Link>; })}
        </div>
        <section className="path-summary" data-testid="path-summary">
          <BookStack count={chaptersDone} size={96} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{path.done} of {path.stops.length} stops · {chaptersDone} of {path.chapters.length} chapters</p>
            <div className="path-progress"><span style={{ width: `${pct}%` }} /></div>
            <p className="mt-1 text-xs text-muted-foreground">{path.nextIndex < path.stops.length ? <>Next: <strong>{path.stops[path.nextIndex].kind === 'checkpoint' ? path.stops[path.nextIndex].title : path.stops[path.nextIndex].title}</strong></> : 'Path complete. Keep it fresh with checkpoints and fresh questions.'}</p>
          </div>
          {path.nextIndex < path.stops.length && <Link href={path.stops[path.nextIndex].href} className="lesson-check" data-testid="link-continue-path">Continue</Link>}
        </section>
        {(weak.length > 0 || mistakes > 0 || canFresh) && <div className="mb-5 grid gap-3 sm:grid-cols-3">
          {canFresh && <Link href={lessonHref('fresh', subjectId)} className="learn-action is-fresh" data-testid="link-fresh"><Sparkles size={20} /><span><strong>Fresh questions</strong><span>New numbers every time</span></span></Link>}
          {weak.length > 0 && <Link href={lessonHref('weak', subjectId)} className="learn-action is-weak" data-testid="link-weak-spots"><Target size={20} /><span><strong>Weak spots</strong><span>{weak.map((w) => topicsBySubject(subjectId).find((t) => t.id === w.topicId)?.name ?? w.topicId).slice(0, 2).join(', ')}</span></span></Link>}
          {mistakes > 0 && <Link href={lessonHref('mistakes', subjectId)} className="learn-action is-mistakes" data-testid="link-fix-mistakes"><RotateCcw size={20} /><span><strong>Fix mistakes</strong><span>{mistakes} to get right</span></span></Link>}
        </div>}
        <SnakeTrail path={path} onPick={(i) => setSelected(i === selected ? null : i)} selected={selected} />
        {sel && selected !== null && <StopPanel stop={sel} index={selected} onClose={() => setSelected(null)} />}
      </div>
      <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
        <GamePanel compact />
        <div className="glass-card p-5">
          <p className="mb-3 text-sm font-semibold">Chapters</p>
          <ul className="space-y-2">{path.chapters.map((c, i) => <li key={c.topicId} className="text-xs">
            <div className="flex justify-between gap-2"><span className={c.done === c.total ? 'font-semibold' : ''}>{i + 1}. {c.name}</span><span className="tabular-nums text-muted-foreground">{c.done}/{c.total}</span></div>
            <div className="path-progress is-thin"><span style={{ width: `${(c.done / c.total) * 100}%` }} /></div>
          </li>)}</ul>
        </div>
        <div className="glass-card p-5">
          <p className="mb-3 text-sm font-semibold">Daily goal</p>
          <div className="grid grid-cols-2 gap-2">{XP_GOALS.map((g) => <button key={g.value} type="button" onClick={() => setXpGoal(g.value)} data-testid={`button-goal-${g.value}`} className={`rounded-xl border px-3 py-2 text-left text-xs ${game.xpGoal === g.value ? 'border-primary bg-accent text-accent-foreground' : 'border-border hover:border-primary/50'}`}><strong className="block text-sm">{g.label} · {g.value} XP</strong><span className="text-muted-foreground">{g.note}</span></button>)}</div>
        </div>
        <ReminderPrompt />
        <Badges />
      </aside>
    </div>
  </div>;
}

/** A nudge to turn on reminders, until they're on. */
function ReminderPrompt() {
  const reminders = useReminderSettings();
  if (reminders.enabled) return null;
  return <div className="glass-card p-5" data-testid="reminder-prompt">
    <p className="flex items-center gap-2 text-sm font-semibold"><Bell size={16} className="text-primary" /> Get a daily reminder</p>
    <p className="mt-1 text-xs leading-5 text-muted-foreground">Pick a time for a daily nudge, plus an evening check if the streak is at risk.</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <Link href="/settings" className="glass-button" data-testid="link-reminder-setup"><Bell size={15} /> Set up reminders</Link>
      {!isNative() && <a href={APK_URL} className="glass-button"><Smartphone size={15} /> Android app</a>}
    </div>
  </div>;
}

function Badges() {
  const game = useGame();
  return <div className="glass-card p-5" data-testid="badges">
    <p className="mb-3 text-sm font-semibold">Badges</p>
    <div className="grid grid-cols-3 gap-2">{BADGES.map((b) => { const got = Boolean(game.badges[b.id]); return <div key={b.id} className={`badge-tile ${got ? 'is-earned' : ''}`} title={b.detail}><span className="text-2xl">{b.icon}</span><span className="text-[11px] font-semibold leading-tight">{b.title}</span></div>; })}</div>
  </div>;
}

// ───────────────────────────── lesson player ─────────────────────────────

type Phase = 'answer' | 'reveal' | 'right' | 'wrong';

const LESSON_TITLE: Record<LessonType, string> = { stop: 'Practise the note', checkpoint: 'Chapter checkpoint', fresh: 'Fresh questions', cards: 'Flashcards', gaps: 'Fill the gaps', practice: 'Exam practice', weak: 'Weak spots', mistakes: 'Fix your mistakes' };

export function LessonPage() {
  const params = new URLSearchParams(useSearch());
  const type = (params.get('type') ?? 'gaps') as LessonType;
  const subjectId = params.get('subject') ?? 'maths';
  const topicId = params.get('topic') ?? undefined;
  const noteId = params.get('note') ?? undefined;
  const [, navigate] = useLocation();
  const [seed] = useState(() => `${type}:${subjectId}:${topicId}:${noteId}:${Date.now()}`);
  const [items, setItems] = useState<LessonItem[]>(() => buildLesson({ type, subjectId, topicId, noteId, seed }));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('answer');
  const [input, setInput] = useState('');
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [requeued, setRequeued] = useState<Set<string>>(() => new Set());
  const [combo, setCombo] = useState(0);
  const [muted, setMuted] = useState(() => !sound.enabled());
  const [result, setResult] = useState<null | { xp: number; correct: number; total: number; seconds: number }>(null);
  const startedAt = useRef(Date.now());
  const shownAt = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);
  const back = `/learn?subject=${subjectId}`;
  const topicName = noteId ? noteById.get(noteId)?.title : topicId ? topicsBySubject(subjectId).find((t) => t.id === topicId)?.name : undefined;
  const item = items[index];

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);
  // On anything with a touchscreen the keyboard would pop up over the writing bar, so only focus the answer box on keyboard-and-mouse computers.
  useEffect(() => { if (phase === 'answer') { shownAt.current = Date.now(); if (!isNative() && !window.matchMedia?.('(any-pointer: coarse)').matches) inputRef.current?.focus({ preventScroll: true }); else (document.activeElement as HTMLElement | null)?.blur?.(); } }, [index, phase]);

  const mark = (right: boolean) => {
    if (!item) return;
    // Only first attempts count towards topic accuracy and the mistakes list: getting it right
    // straight after seeing the answer doesn't prove it has stuck, so it stays in "Fix your mistakes".
    if (!(item.id in firstTry)) {
      setFirstTry((f) => ({ ...f, [item.id]: right }));
      recordAnswer(item.subjectId, item.topicId, right, { kind: item.kind === 'q' ? 'part' : item.kind, ref: item.id });
      // flashcards also feed spaced repetition, so the Flashcards page knows when they're due again
      if (item.kind === 'q' && item.cardId) void submitReview({ cardId: item.cardId, rating: right ? 'good' : 'again', secondsSpent: Math.min(600, Math.round((Date.now() - shownAt.current) / 1000)) }).catch(() => undefined);
    }
    if (!right && !requeued.has(item.id)) { setItems((list) => [...list, item]); setRequeued((s) => new Set(s).add(item.id)); }
    setCombo((c) => (right ? c + 1 : 0));
    sound.play(right ? 'right' : 'wrong');
    setPhase(right ? 'right' : 'wrong');
  };

  const target = item?.kind === 'gap' ? item.target : item?.target;
  const check = () => { if (!item || !target || !input.trim()) return; mark(checkNumber(input, target)); };

  const next = () => {
    if (index + 1 < items.length) { setIndex(index + 1); setPhase('answer'); setInput(''); window.scrollTo({ top: 0 }); return; }
    const unique = Object.keys(firstTry);
    const correct = unique.filter((id) => firstTry[id]).length;
    const perfect = correct === unique.length && unique.length > 0;
    const xp = 10 + correct + (perfect ? 5 : 0);
    setResult({ xp, correct, total: unique.length, seconds: Math.round((Date.now() - startedAt.current) / 1000) });
    const nodeKey = type === 'stop' && noteId ? stopKey(noteId) : type === 'checkpoint' && topicId ? checkpointKey(subjectId, topicId) : (type === 'gaps' || type === 'practice') && topicId ? `${type}:${subjectId}:${topicId}` : undefined;
    const badges = completeLesson(nodeKey, perfect);
    earn(xp, 'lesson');
    celebrateBadges(badges);
    sound.play('fanfare');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || result) return;
      if (phase === 'answer' && target) { e.preventDefault(); check(); }
      else if (phase === 'right' || phase === 'wrong') { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (result) return <LessonDone result={result} back={back} subjectId={subjectId} hadMistakes={Object.values(firstTry).some((v) => !v)} />;

  if (!item) return <div className="lesson mx-auto max-w-2xl" data-testid="lesson-empty"><div className="glass-card p-8 text-center">
    <p className="text-lg font-semibold">{type === 'mistakes' ? 'No mistakes waiting.' : type === 'weak' ? 'No weak spots yet.' : 'Nothing to practise here yet.'}</p>
    <p className="mt-2 text-sm text-muted-foreground">{type === 'weak' ? 'Weak spots appear once you have answered a few lesson questions in a topic.' : 'Pick another lesson on the path.'}</p>
    <Link href={back} className="glass-button mt-6"><ArrowLeft size={15} /> Back to the path</Link>
  </div></div>;

  const progress = (index + (phase === 'right' || phase === 'wrong' ? 1 : 0)) / items.length;
  return <div className="lesson mx-auto max-w-2xl pb-48" data-testid="lesson">
    <div className="lesson-top">
      <button type="button" onClick={() => navigate(back)} aria-label="Leave lesson" className="lesson-icon-button" data-testid="button-leave-lesson"><X size={20} /></button>
      <div className="lesson-progress" aria-label={`${Math.round(progress * 100)}% through the lesson`}><span style={{ width: `${Math.max(4, progress * 100)}%` }} /></div>
      {combo >= 3 ? <span className="lesson-combo" data-testid="combo">{combo} in a row</span> : null}
      <button type="button" onClick={() => { sound.set(muted); setMuted(!muted); }} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} className="lesson-icon-button">{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
    </div>
    <p className="mono-font mb-2 mt-6 text-[10px] uppercase tracking-[.18em] text-primary">{LESSON_TITLE[type]}{topicName ? ` · ${topicName}` : ''}{items.findIndex((i) => i.id === item.id) < index ? ' · second try' : ''}</p>
    {item.kind === 'gap' ? <GapView item={item} phase={phase} input={input} setInput={setInput} inputRef={inputRef} /> : item.kind === 'part' ? <PartView item={item} phase={phase} input={input} setInput={setInput} inputRef={inputRef} /> : <QView item={item} phase={phase} input={input} setInput={setInput} inputRef={inputRef} />}

    <InkPad key={item.id} storeKey={`lesson:${item.id}`} numeric={Boolean(target)} onUse={target && phase === 'answer' ? (t) => setInput(t) : undefined} />
    <div className={`lesson-footer is-${phase}`} data-testid="lesson-footer">
      {target && phase === 'answer' && <Keypad onKey={(k) => { setInput((v) => (k === 'del' ? v.slice(0, -1) : v + k)); inputRef.current?.focus({ preventScroll: true }); }} />}
      <div className="lesson-footer-inner">
        {phase === 'answer' && target && <><span className="text-sm text-muted-foreground">Work it out in the writing bar (or on paper), then type the answer.</span><button type="button" className="lesson-check" disabled={!input.trim()} onClick={check} data-testid="button-check">Check</button></>}
        {phase === 'answer' && !target && <><span className="text-sm text-muted-foreground">Write your full answer on paper first.</span><button type="button" className="lesson-check" onClick={() => setPhase('reveal')} data-testid="button-reveal">Show the answer</button></>}
        {phase === 'reveal' && <><span className="text-sm font-semibold">Mark it honestly against the answer above.</span><div className="flex gap-2"><button type="button" className="lesson-check is-wrong" onClick={() => mark(false)} data-testid="button-self-wrong">I got it wrong</button><button type="button" className="lesson-check" onClick={() => mark(true)} data-testid="button-self-right">I got it right</button></div></>}
        {(phase === 'right' || phase === 'wrong') && <>
          <div className="lesson-verdict">{phase === 'right' ? <><span className="lesson-verdict-icon"><Check size={22} strokeWidth={3} /></span><strong>{PRAISE[(index + combo) % PRAISE.length]}</strong></> : <><span className="lesson-verdict-icon"><X size={22} strokeWidth={3} /></span><span><strong>Not quite.</strong>{target && <span className="block text-sm">Answer: {target.display}{(item.kind === 'gap' ? item.gap.unit : item.unit) ?? ''}. It will come back at the end.</span>}</span></>}</div>
          <button type="button" className={`lesson-check ${phase === 'wrong' ? 'is-wrong' : ''}`} onClick={next} data-testid="button-continue">Continue</button>
        </>}
      </div>
    </div>
  </div>;
}

const PRAISE = ['Nice!', 'Correct!', 'Great work!', 'Spot on!', 'You got it!', 'Excellent!'];

interface ViewProps<T> { item: T; phase: Phase; input: string; setInput: (v: string) => void; inputRef: MutableRefObject<HTMLInputElement | null> }

function AnswerInput({ value, setInput, inputRef, disabled, width = 7 }: { value: string; setInput: (v: string) => void; inputRef: ViewProps<unknown>['inputRef']; disabled: boolean; width?: number }) {
  return <input ref={inputRef} value={value} onChange={(e) => setInput(e.target.value)} disabled={disabled} inputMode="decimal" autoComplete="off" spellCheck={false} aria-label="Your answer" data-testid="input-answer" className="lesson-input" style={{ width: `${Math.max(width, value.length + 2)}ch` }} />;
}

function GapView({ item, phase, input, setInput, inputRef }: ViewProps<Extract<LessonItem, { kind: 'gap' }>>) {
  const answered = phase === 'right' || phase === 'wrong';
  const hidden = item.steps.length - item.shown.length - (item.gap.isAnswer ? 0 : 1);
  return <div>
    <h1 className="lesson-prompt">Fill in the missing value</h1>
    <div className="glass-card p-5">
      <p className="text-sm leading-6"><Rich text={item.question} /></p>
      {item.shown.length > 0 && <div className="mt-4"><Working steps={item.shown} /></div>}
      <div className={`gap-line ${answered ? `is-${phase}` : ''}`} data-testid="gap-line">
        {item.gap.isAnswer && <span className="gap-line-label">Answer</span>}
        {item.gap.pre && <Rich text={item.gap.pre} />}
        {item.gap.math && <MathSpan src={`${item.gap.math} ${item.gap.sign}`} />}
        <AnswerInput value={input} setInput={setInput} inputRef={inputRef} disabled={phase !== 'answer'} />
        {item.gap.unit && <span>{item.gap.unit}</span>}
        {item.gap.post && <Rich text={item.gap.post} />}
      </div>
      {!answered && hidden > 0 && <p className="mt-3 text-xs text-muted-foreground">{hidden} more line{hidden === 1 ? '' : 's'} of working after this.</p>}
    </div>
    {answered && <WhyPanel open={phase === 'wrong'} steps={item.steps} answer={item.answer} noteId={item.noteId} />}
  </div>;
}

function PartView({ item, phase, input, setInput, inputRef }: ViewProps<Extract<LessonItem, { kind: 'part' }>>) {
  const q = item.question; const part = q.parts[item.partIndex];
  const earlier = q.parts.slice(0, item.partIndex);
  const showAnswer = phase !== 'answer';
  return <div>
    <h1 className="lesson-prompt">{item.target ? 'Answer the question' : 'Answer on paper, then check'}</h1>
    <div className="glass-card p-5">
      {q.stem && <p className="text-sm leading-6"><Rich text={q.stem} /></p>}
      {q.diagram && <Diagram spec={q.diagram} className="question-diagram" />}
      {earlier.map((p) => <div key={p.label} className="mt-3 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground"><span className="font-semibold">({p.label})</span> <Rich text={p.prompt} /> <span className="block mt-1">Answer: <Rich text={p.answer} /></span></div>)}
      <div className="mt-4"><p className="text-[15px] leading-7">{part.label && <span className="font-semibold">({part.label}) </span>}<Rich text={part.prompt} /> <span className="text-xs text-muted-foreground">[{part.marks}]</span></p>
        {part.diagram && <Diagram spec={part.diagram} className="question-diagram" />}
      </div>
      {item.target && <div className={`gap-line ${phase === 'right' || phase === 'wrong' ? `is-${phase}` : ''}`}>
        {item.lead ? <MathSpan src={`${item.lead} =`} /> : <span className="gap-line-label">Answer</span>}
        <AnswerInput value={input} setInput={setInput} inputRef={inputRef} disabled={phase !== 'answer'} />
        {item.unit && <span>{item.unit}</span>}
      </div>}
    </div>
    {showAnswer && <WhyPanel open={!item.target || phase === 'wrong'} steps={part.working} answer={part.answer} />}
  </div>;
}

const SOURCE_LABEL: Record<Extract<LessonItem, { kind: 'q' }>['source'], { label: string; title: string; selfTitle: string }> = {
  fresh: { label: 'Fresh question · new numbers every time', title: 'Answer the question', selfTitle: 'Answer on paper, then check' },
  online: { label: 'New from the online feed', title: 'Answer the question', selfTitle: 'Answer on paper, then check' },
  card: { label: 'Flashcard', title: 'Recall the answer', selfTitle: 'Say or write the answer, then flip' },
  recall: { label: 'Recall from memory', title: 'From memory', selfTitle: 'From memory, then check' },
};

function QView({ item, phase, input, setInput, inputRef }: ViewProps<Extract<LessonItem, { kind: 'q' }>>) {
  const meta = SOURCE_LABEL[item.source];
  const answered = phase !== 'answer';
  return <div>
    <h1 className="lesson-prompt">{item.target ? meta.title : meta.selfTitle}</h1>
    <div className={`glass-card p-5 q-card is-${item.source}`}>
      <p className="q-source">{item.source === 'fresh' ? <Sparkles size={13} /> : item.source === 'online' ? <Zap size={13} /> : item.source === 'card' ? <Lightbulb size={13} /> : <BookOpen size={13} />} {meta.label}{item.marks ? ` · ${item.marks} mark${item.marks === 1 ? '' : 's'}` : ''}</p>
      <p className="mt-2 text-[15px] leading-7"><Rich text={item.prompt} /></p>
      {item.source === 'recall' && !answered && <p className="mt-3 text-xs text-muted-foreground">Write it on paper or in your notebook first. Recalling it, even partly, is what makes it stick.</p>}
      {item.target && <div className={`gap-line ${phase === 'right' || phase === 'wrong' ? `is-${phase}` : ''}`}>
        {item.lead ? <MathSpan src={`${item.lead} =`} /> : <span className="gap-line-label">Answer</span>}
        <AnswerInput value={input} setInput={setInput} inputRef={inputRef} disabled={phase !== 'answer'} />
        {item.unit && <span>{item.unit}</span>}
      </div>}
    </div>
    {answered && (item.points
      ? <div className="mt-4 glass-card p-5" data-testid="why-panel"><p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Lightbulb size={16} className="text-primary" /> The key points</p><ul className="list-disc space-y-1.5 pl-5 text-sm leading-6">{item.points.map((pt, i) => <li key={i}><Rich text={pt} /></li>)}</ul>{item.noteId && <Link href={`/notes/${item.noteId}`} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary underline underline-offset-4"><BookOpen size={13} /> Reread the note</Link>}</div>
      : <WhyPanel open={!item.target || phase === 'wrong'} steps={item.steps} answer={item.answer} noteId={item.noteId} />)}
  </div>;
}

/** "Understand why, not just what": the full worked solution after every answer. */
function WhyPanel({ open, steps, answer, noteId }: { open: boolean; steps: string[]; answer: string; noteId?: string }) {
  const [show, setShow] = useState(open);
  return <div className="mt-4 glass-card p-5" data-testid="why-panel">
    <button type="button" onClick={() => setShow(!show)} className="flex w-full items-center justify-between text-sm font-semibold"><span className="flex items-center gap-2"><Lightbulb size={16} className="text-primary" /> Understand why</span><ChevronDown size={16} className={show ? 'rotate-180' : ''} /></button>
    {show && <div className="mt-3">{steps.length > 0 && <Working steps={steps} answer={answer} />}{steps.length === 0 && <p className="text-sm"><Rich text={answer} /></p>}
      {noteId && <Link href={`/notes/${noteId}`} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary underline underline-offset-4"><BookOpen size={13} /> Reread the note</Link>}</div>}
  </div>;
}

function Keypad({ onKey }: { onKey: (k: string) => void }) {
  const keys = ['/', '−', '.', '%', '$', 'del'];
  return <div className="lesson-keypad" aria-label="Extra keys">{keys.map((k) => <button key={k} type="button" onClick={() => onKey(k)} aria-label={k === 'del' ? 'Delete' : k}>{k === 'del' ? <Delete size={18} /> : k}</button>)}</div>;
}

function LessonDone({ result, back, subjectId, hadMistakes }: { result: { xp: number; correct: number; total: number; seconds: number }; back: string; subjectId: string; hadMistakes: boolean }) {
  const accuracy = result.total ? Math.round((result.correct / result.total) * 100) : 100;
  const mins = Math.floor(result.seconds / 60); const secs = result.seconds % 60;
  return <div className="lesson mx-auto max-w-xl py-10 text-center page-in" data-testid="lesson-done">
    <div className="flex justify-center"><FlyingPlane size={190} /></div>
    <h1 className="display-font mt-4 text-4xl">{accuracy === 100 ? 'Perfect lesson!' : 'Lesson complete!'}</h1>
    <p className="mt-2 text-sm text-muted-foreground">{accuracy === 100 ? 'No mistakes. That topic is sticking.' : 'Every mistake you fixed today is one you are less likely to make in the exam.'}</p>
    <div className="mt-8 grid grid-cols-3 gap-3">
      <div className="lesson-stat is-xp"><span>Total XP</span><strong><Zap size={18} fill="currentColor" /> {result.xp}</strong></div>
      <div className="lesson-stat is-acc"><span>Accuracy</span><strong><Target size={18} /> {accuracy}%</strong></div>
      <div className="lesson-stat is-time"><span>Time</span><strong><Timer size={18} /> {mins}:{String(secs).padStart(2, '0')}</strong></div>
    </div>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      {hadMistakes && <Link href={lessonHref('mistakes', subjectId)} className="glass-button" data-testid="link-redo-mistakes"><RotateCcw size={15} /> Redo my mistakes</Link>}
      <Link href={back} className="lesson-check" data-testid="link-lesson-continue">Continue</Link>
    </div>
  </div>;
}

