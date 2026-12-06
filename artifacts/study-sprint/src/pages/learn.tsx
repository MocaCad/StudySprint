import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { ArrowLeft, Bell, BookOpen, BrainCircuit, Check, ChevronDown, Delete, Lightbulb, Puzzle, RotateCcw, Smartphone, Target, Timer, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { APK_URL } from '@/components/reminder-settings';
import { isNative } from '@/lib/native';
import { useReminderSettings } from '@/lib/reminders';
import { Link, useLocation, useSearch } from 'wouter';
import { notesForSubject, subjectById, topicsBySubject, type RevisionNote } from '@workspace/study-core';
import { Diagram } from '@/components/diagram';
import { celebrateBadges, earn, sound } from '@/components/celebrate';
import { GamePanel } from '@/components/game-widgets';
import { BADGES, XP_GOALS, completeLesson, recordAnswer, setXpGoal, useGame, weakTopics } from '@/lib/gamify';
import { buildLesson, checkNumber, gapItemsFor, partItemsFor, setLastSubject, type LessonItem, type LessonType } from '@/lib/lessons';
import { useStudyProgress } from '@/lib/study-progress';
import { MathSpan, Rich, Working } from './notes';
import { PageTitle } from './study-pages';

const PATH_SUBJECTS = ['maths', 'physics', 'chemistry', 'computer-science'] as const;

// ───────────────────────────── learning path ─────────────────────────────

interface PathNode { key: string; kind: 'read' | 'gaps' | 'practice' | 'cards'; label: string; href: string; done: boolean }
interface Unit { topicId: string; name: string; notes: RevisionNote[]; nodes: PathNode[] }

const lessonHref = (type: LessonType, subjectId: string, topicId?: string) => `/lesson?type=${type}&subject=${subjectId}${topicId ? `&topic=${topicId}` : ''}`;

function useUnits(subjectId: string): Unit[] {
  const progress = useStudyProgress();
  const game = useGame();
  return useMemo(() => {
    const notes = notesForSubject(subjectId);
    const names = new Map(topicsBySubject(subjectId).map((t) => [t.id, t.name]));
    const order: string[] = [];
    for (const n of notes) if (!order.includes(n.topicId)) order.push(n.topicId);
    return order.map((topicId) => {
      const topicNotes = notes.filter((n) => n.topicId === topicId);
      const unread = topicNotes.find((n) => !progress.notesRead[n.id]);
      const readCount = topicNotes.filter((n) => progress.notesRead[n.id]).length;
      const nodes: PathNode[] = [{ key: `read:${subjectId}:${topicId}`, kind: 'read', label: topicNotes.length > 1 ? `Read the notes (${readCount}/${topicNotes.length})` : 'Read the note', href: `/notes/${(unread ?? topicNotes[0]).id}`, done: !unread }];
      if (gapItemsFor(subjectId, topicId).length) nodes.push({ key: `gaps:${subjectId}:${topicId}`, kind: 'gaps', label: 'Fill the gaps', href: lessonHref('gaps', subjectId, topicId), done: Boolean(game.nodes[`gaps:${subjectId}:${topicId}`]) });
      if (partItemsFor(subjectId, topicId).length) nodes.push({ key: `practice:${subjectId}:${topicId}`, kind: 'practice', label: 'Exam practice', href: lessonHref('practice', subjectId, topicId), done: Boolean(game.nodes[`practice:${subjectId}:${topicId}`]) });
      nodes.push({ key: `cards:${subjectId}:${topicId}`, kind: 'cards', label: 'Recall flashcards', href: `/review?subject=${subjectId}&topic=${topicId}`, done: false });
      return { topicId, name: names.get(topicId) ?? topicId, notes: topicNotes, nodes };
    });
  }, [subjectId, progress.notesRead, game.nodes]);
}

const NODE_ICON = { read: BookOpen, gaps: Puzzle, practice: Target, cards: BrainCircuit } as const;
const ZIGZAG = [0, 56, 84, 56, 0, -56, -84, -56];

export function LearnPage() {
  const params = new URLSearchParams(useSearch());
  const requested = params.get('subject') ?? 'maths';
  const subjectId = (PATH_SUBJECTS as readonly string[]).includes(requested) ? requested : 'maths';
  const subject = subjectById.get(subjectId)!;
  const units = useUnits(subjectId);
  const game = useGame();
  const weak = weakTopics(game, subjectId);
  const mistakes = game.mistakes.filter((m) => m.subjectId === subjectId).length;
  const nextKey = units.flatMap((u) => u.nodes).find((n) => !n.done && n.kind !== 'cards')?.key;
  const nextRef = useRef<HTMLAnchorElement | null>(null);
  useEffect(() => { setLastSubject(subjectId); nextRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [subjectId]);
  let step = 0;

  return <div className="page-in">
    <PageTitle eyebrow="Learn · one small lesson at a time" title={<>Your path<br /><span className="text-muted-foreground">through {subject.name.toLowerCase()}.</span></>} note="Each unit is one topic: read the note, fill the gaps in worked solutions, then answer exam questions. Mistakes come back until you get them right." />
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap gap-2" role="tablist">
          {PATH_SUBJECTS.map((id) => { const s = subjectById.get(id)!; return <Link key={id} href={`/learn?subject=${id}`} role="tab" aria-selected={id === subjectId} data-testid={`tab-learn-${id}`} className={`rounded-full border px-4 py-2 text-sm font-semibold ${id === subjectId ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}>{s.name}</Link>; })}
          <Link href="/language?subject=english" className="rounded-full border border-dashed border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground">English &amp; Urdu → Language lab</Link>
        </div>
        {(weak.length > 0 || mistakes > 0) && <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {weak.length > 0 && <Link href={lessonHref('weak', subjectId)} className="learn-action is-weak" data-testid="link-weak-spots"><Target size={20} /><span><strong>Practise weak spots</strong><span>{weak.map((w) => topicsBySubject(subjectId).find((t) => t.id === w.topicId)?.name ?? w.topicId).slice(0, 3).join(', ')}</span></span></Link>}
          {mistakes > 0 && <Link href={lessonHref('mistakes', subjectId)} className="learn-action is-mistakes" data-testid="link-fix-mistakes"><RotateCcw size={20} /><span><strong>Fix your mistakes</strong><span>{mistakes} question{mistakes === 1 ? '' : 's'} to get right</span></span></Link>}
        </div>}
        <div className="learn-path" data-testid="learn-path">
          {units.map((unit, u) => <section key={unit.topicId} className="learn-unit" data-testid={`unit-${unit.topicId}`}>
            <header className="learn-unit-head">
              <div><p className="mono-font text-[10px] uppercase tracking-[.18em] opacity-75">Unit {u + 1}</p><h2 className="text-lg font-semibold leading-tight">{unit.name}</h2></div>
              <span className="text-xs opacity-80">{unit.nodes.filter((n) => n.done).length}/{unit.nodes.filter((n) => n.kind !== 'cards').length}</span>
            </header>
            <div className="learn-nodes">
              {unit.nodes.map((node) => {
                const Icon = NODE_ICON[node.kind];
                const isNext = node.key === nextKey;
                const offset = ZIGZAG[step++ % ZIGZAG.length];
                return <div key={node.key} className="learn-node-row" style={{ transform: `translateX(${offset}px)` }}>
                  <Link href={node.href} ref={isNext ? nextRef : undefined} className={`learn-node is-${node.kind} ${node.done ? 'is-done' : ''} ${isNext ? 'is-next' : ''}`} data-testid={`node-${node.key}`} aria-label={`${node.label}${node.done ? ' (done)' : ''}`}>
                    {isNext && <span className="learn-node-start">Start</span>}
                    {node.done ? <Check size={28} strokeWidth={3} /> : <Icon size={26} strokeWidth={2.2} />}
                  </Link>
                  <span className="learn-node-label">{node.label}</span>
                </div>;
              })}
            </div>
          </section>)}
        </div>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <GamePanel compact />
        <div className="glass-card p-5">
          <p className="mb-3 text-sm font-semibold">Daily goal</p>
          <div className="grid grid-cols-2 gap-2">{XP_GOALS.map((g) => <button key={g.value} type="button" onClick={() => setXpGoal(g.value)} data-testid={`button-goal-${g.value}`} className={`rounded-xl border px-3 py-2 text-left text-xs ${game.xpGoal === g.value ? 'border-primary bg-accent text-accent-foreground' : 'border-border hover:border-primary/50'}`}><strong className="block text-sm">{g.label} · {g.value} XP</strong><span className="text-muted-foreground">{g.note}</span></button>)}</div>
        </div>
        <div className="glass-card p-5">
          <p className="mb-1 text-sm font-semibold">How XP works</p>
          <p className="text-xs leading-5 text-muted-foreground">Lesson: 10 XP plus 1 per first-try answer and 5 for no mistakes. Note read: 5. Flashcard: 2. Self-marked exam part: 2. Focus session: 1 per 2 minutes. Any XP keeps the streak alive; a freeze covers one missed day.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/focus" className="glass-button" data-testid="link-learn-focus"><Timer size={15} /> Focus session</Link>
            <Link href="/how-to-learn" className="glass-button"><Lightbulb size={15} /> How to learn</Link>
          </div>
        </div>
        <ReminderPrompt />
        <Badges />
      </aside>
    </div>
  </div>;
}

/** Duolingo asks early: a nudge to turn on reminders (and get the app) until they're on. */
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

const LESSON_TITLE: Record<LessonType, string> = { gaps: 'Fill the gaps', practice: 'Exam practice', weak: 'Weak spots', mistakes: 'Fix your mistakes' };

export function LessonPage() {
  const params = new URLSearchParams(useSearch());
  const type = (params.get('type') ?? 'gaps') as LessonType;
  const subjectId = params.get('subject') ?? 'maths';
  const topicId = params.get('topic') ?? undefined;
  const [, navigate] = useLocation();
  const [seed] = useState(() => `${type}:${subjectId}:${topicId}:${Date.now()}`);
  const [items, setItems] = useState<LessonItem[]>(() => buildLesson({ type, subjectId, topicId, seed }));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('answer');
  const [input, setInput] = useState('');
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [requeued, setRequeued] = useState<Set<string>>(() => new Set());
  const [combo, setCombo] = useState(0);
  const [muted, setMuted] = useState(() => !sound.enabled());
  const [result, setResult] = useState<null | { xp: number; correct: number; total: number; seconds: number }>(null);
  const startedAt = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);
  const back = `/learn?subject=${subjectId}`;
  const topicName = topicId ? topicsBySubject(subjectId).find((t) => t.id === topicId)?.name : undefined;
  const item = items[index];

  useEffect(() => { if (phase === 'answer') inputRef.current?.focus({ preventScroll: true }); }, [index, phase]);

  const mark = (right: boolean) => {
    if (!item) return;
    // Only first attempts count towards topic accuracy and the mistakes list: getting it right
    // straight after seeing the answer doesn't prove it has stuck, so it stays in "Fix your mistakes".
    if (!(item.id in firstTry)) {
      setFirstTry((f) => ({ ...f, [item.id]: right }));
      recordAnswer(item.subjectId, item.topicId, right, { kind: item.kind, ref: item.id });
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
    const nodeKey = (type === 'gaps' || type === 'practice') && topicId ? `${type}:${subjectId}:${topicId}` : undefined;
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
    {item.kind === 'gap' ? <GapView item={item} phase={phase} input={input} setInput={setInput} inputRef={inputRef} /> : <PartView item={item} phase={phase} input={input} setInput={setInput} inputRef={inputRef} />}

    <div className={`lesson-footer is-${phase}`} data-testid="lesson-footer">
      {target && phase === 'answer' && <Keypad onKey={(k) => { setInput((v) => (k === 'del' ? v.slice(0, -1) : v + k)); inputRef.current?.focus({ preventScroll: true }); }} />}
      <div className="lesson-footer-inner">
        {phase === 'answer' && target && <><span className="text-sm text-muted-foreground">Work it out on paper, then type the answer.</span><button type="button" className="lesson-check" disabled={!input.trim()} onClick={check} data-testid="button-check">Check</button></>}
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
    <div className="lesson-done-emoji">{accuracy === 100 ? '🏆' : accuracy >= 70 ? '🎉' : '💪'}</div>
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

