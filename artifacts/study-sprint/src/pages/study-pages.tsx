import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BarChart3, BookMarked, Calculator, Download, Library, PenLine, Sun, Upload, Check, CheckCircle2, ChevronRight, CircleHelp, Clock3, ExternalLink, FileText, Flame, Languages, Moon, Plus, RotateCcw, Target, Timer, Trash2, TrendingUp, UserRound, X , BrainCircuit } from 'lucide-react';
import { Link, useParams, useSearch } from 'wouter';
import {
  getGetReviewCardsQueryKey,
  getGetStudyOverviewQueryKey,
  getGetSubjectDefinitionsQueryKey,
  getGetSubjectTopicsQueryKey,
  getGetSubjectsQueryKey,
  getGetMissingWordPracticeQueryKey,
  getGetVocabularyPracticeQueryKey,
  useCheckLanguageAnswer,
  useCreateSubjectDefinition,
  useDeleteSubjectDefinition,
  useGetMissingWordPractice,
  useGetReviewCards,
  useGetStudyOverview,
  useGetSubjectDefinitions,
  useGetSubjectTopics,
  useGetSubjects,
  useGetVocabularyPractice,
  useSubmitReview,
  type LanguageAnswerResult,
  type LanguagePracticeItem,
  type ReviewCard,
  type ReviewInputRating,
  type Topic,
} from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';
import { desmos } from '@/components/desmos';
import { Rich } from './notes';
import { savePreferences, setTheme, usePreferences, type DailyGoal } from '@/lib/preferences';
import { partKey, reloadStudyProgress, useStudyProgress } from '@/lib/study-progress';
import { reconcileStreak, reloadGame, seedStreak, useGame } from '@/lib/gamify';
import { earn } from '@/components/celebrate';
import { GamePanel, useGameSummary } from '@/components/game-widgets';
import { FlyingPlane } from '@/components/mascots';
import { InkPad } from '@/components/ink-pad';
import { ReminderSettings } from '@/components/reminder-settings';
import { notesForSubject, questionsInSet, revisionNotes, totalMarks } from '@workspace/study-core';
import { secondsSince, userTimeZone } from '@/lib/time';
import { counts as localCounts, exportBackup, importBackup, isStorageWorking } from '@/local-api';

const STANDALONE = import.meta.env.VITE_STANDALONE === 'true';

const bloomLevels = [
  ['Remember', 'Recall the precise definition, fact, or equation.'],
  ['Understand', 'Explain the idea in your own words and connect it to meaning.'],
  ['Apply', 'Use the idea correctly in a new numerical or familiar context.'],
  ['Analyze', 'Separate the information and identify the relationship or pattern.'],
  ['Evaluate', 'Judge a method, result, or claim against evidence and criteria.'],
  ['Create', 'Construct a justified response, model, method, or experiment.'],
] as const;

const RATINGS: Array<[ReviewInputRating, string, string]> = [
  ['again', 'Again', '10m'],
  ['hard', 'Hard', '1d'],
  ['good', 'Good', '4d'],
  ['easy', 'Easy', '10d'],
];

const STATUS_LABEL: Record<Topic['status'], string> = {
  strong: 'Strong',
  improving: 'Improving',
  'needs-attention': 'Needs attention',
  'not-started': 'Not started',
};

const overviewParams = { tz: userTimeZone };

function useInvalidateProgress() {
  const queryClient = useQueryClient();
  return (subjectId?: string) => {
    queryClient.invalidateQueries({ queryKey: getGetStudyOverviewQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetSubjectsQueryKey() });
    if (subjectId) queryClient.invalidateQueries({ queryKey: getGetSubjectTopicsQueryKey(subjectId) });
  };
}

export function PageTitle({ eyebrow, title, note }: { eyebrow: string; title: ReactNode; note?: string }) {
  return <header className="mb-9 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="mono-font mb-3 text-[10px] uppercase tracking-[.2em] text-muted-foreground">{eyebrow}</p><h1 className="display-font text-5xl leading-[.96] tracking-[-.04em] md:text-6xl">{title}</h1>{note && <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">{note}</p>}</div></header>;
}

function LoadingBlocks({ count = 3 }: { count?: number }) {
  return <div className="space-y-3" data-testid="status-loading">{Array.from({ length: count }).map((_, index) => <div key={index} className="h-20 animate-pulse border border-border bg-muted" />)}</div>;
}

function ErrorState({ label = 'This area could not be loaded.', onRetry }: { label?: string; onRetry?: () => void }) {
  return <div className="border border-border bg-card p-10 text-center" data-testid="status-error"><CircleHelp className="mx-auto mb-3 text-muted-foreground" size={23} /><p className="text-sm text-muted-foreground">{label}</p>{onRetry && <button onClick={onRetry} data-testid="button-retry" className="mt-5 border border-foreground px-4 py-2 text-xs font-semibold">Try again</button>}</div>;
}

function Meter({ value, dark = false }: { value: number; dark?: boolean }) {
  return <div className={`h-1.5 w-full overflow-hidden ${dark ? 'bg-primary-foreground/20' : 'bg-muted'}`}><div className={`h-full transition-all duration-500 ${dark ? 'bg-primary-foreground' : 'bg-primary'}`} style={{ width: `${Math.max(0, Math.min(value, 100))}%` }} /></div>;
}

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string | number; detail: string; icon: typeof Flame }) {
  return <div className="border border-border bg-card p-5" data-testid={`metric-${label.toLowerCase().replaceAll(' ', '-')}`}><div className="mb-7 flex items-center justify-between"><span className="mono-font text-[9px] uppercase tracking-[.16em] text-muted-foreground">{label}</span><Icon size={16} className="text-muted-foreground" /></div><p className="display-font text-4xl">{value}</p><p className="mt-2 text-xs text-muted-foreground">{detail}</p></div>;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

// ───────────────────────────── reminders ─────────────────────────────

let reminderShown = false;

/** In-app nudge: when the learner opens the app with reviews waiting (and reminders are on). */
export function ReminderNudge() {
  const prefs = usePreferences();
  const { toast } = useToast();
  const { streak, doneToday } = useGameSummary();
  const { data } = useGetStudyOverview(overviewParams, { query: { enabled: prefs.reminders, queryKey: getGetStudyOverviewQueryKey(overviewParams) } });
  useEffect(() => {
    if (!prefs.reminders || reminderShown || !data || data.dueToday === 0) return;
    reminderShown = true;
    toast({ title: `${plural(data.dueToday, 'review')} waiting`, description: streak && !doneToday ? `A short session keeps your ${streak}-day streak going.` : streak ? `${streak}-day streak, safe for today.` : 'Ten focused minutes today starts a streak.' });
  }, [data, prefs.reminders, toast, streak, doneToday]);
  return null;
}

/** Keeps the streak honest: spends freezes on missed days and carries over an older flashcard streak once. */
export function GameBoot() {
  const game = useGame();
  const { data } = useGetStudyOverview(overviewParams, { query: { enabled: !game.seeded, queryKey: getGetStudyOverviewQueryKey(overviewParams) } });
  useEffect(() => {
    reconcileStreak();
    const onVisible = () => { if (document.visibilityState === 'visible') reconcileStreak(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
  useEffect(() => { if (!game.seeded && data) seedStreak(data.streak, data.completedToday > 0); }, [data, game.seeded]);
  return null;
}

/** Where to pick up: the first unfinished lesson on the maths path, or weak spots. */
function ContinueCard() {
  const { doneToday, goalMet } = useGameSummary();
  return <div className="continue-card relative overflow-hidden" data-testid="card-continue">
    <FlyingPlane size={170} className="continue-plane" />
    <div>
      <p className="mono-font text-[10px] uppercase tracking-[.18em] opacity-80">{goalMet ? 'Goal done · bonus round' : doneToday ? 'Keep going' : 'Start today'}</p>
      <h2 className="display-font mt-2 text-3xl leading-tight">{goalMet ? 'One more lesson?' : 'Pick up your path.'}</h2>
      <p className="mt-2 max-w-sm text-sm opacity-85">Bite-size lessons: fill the gaps in worked solutions, then exam questions. Five minutes counts.</p>
    </div>
    <div className="flex flex-wrap gap-2">
      <Link href="/learn" className="continue-button" data-testid="link-continue-learning">Continue learning <ArrowRight size={16} /></Link>
      <Link href="/focus" className="continue-button is-ghost" data-testid="link-dashboard-focus"><Timer size={15} /> Focus session</Link>
    </div>
  </div>;
}

// ───────────────────────────── dashboard ─────────────────────────────

export function Dashboard() {
  const prefs = usePreferences();
  const { streak, doneToday } = useGameSummary();
  const { data, isLoading, isError, refetch } = useGetStudyOverview(overviewParams, { query: { queryKey: getGetStudyOverviewQueryKey(overviewParams) } });
  if (isLoading) return <LoadingBlocks count={5} />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;
  const total = data.completedToday + data.dueToday;
  const completion = total ? Math.round((data.completedToday / total) * 100) : 0;
  const goalProgress = Math.round((data.minutesToday / prefs.dailyGoal) * 100);
  return <div className="page-in">
    <PageTitle eyebrow="Today · O-level revision" title={<>Make the next<br /><span className="text-muted-foreground">idea stick.</span></>} note="A direct view of what is due, what needs attention, and where a focused session will pay off." />
    <section className="mb-6 grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><ContinueCard /><GamePanel compact /></section>
    <section className="mb-6 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
      <Metric label="Current streak" value={plural(streak, 'day')} detail={streak ? (doneToday ? 'Safe for today' : 'Study today to keep it') : 'Study today to start one'} icon={Flame} />
      <Metric label="Due reviews" value={data.dueToday} detail={`${data.completedToday} completed today`} icon={Target} />
      <Metric label="Study time" value={`${data.weeklyMinutes} min`} detail="Last 7 days" icon={Clock3} />
      <Metric label="Overall mastery" value={`${data.overallMastery}%`} detail="Across all six subjects" icon={TrendingUp} />
    </section>
    <ExamPrep />
    <section className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
      <div className="border border-primary bg-primary p-7 text-primary-foreground md:p-9" data-testid="card-todays-review">
        <div className="flex items-center justify-between"><span className="mono-font text-[10px] uppercase tracking-[.2em] text-primary-foreground/60">{data.dueToday ? 'Due now' : 'Queue clear'}</span><span className="font-mono text-xs">{completion}% complete</span></div>
        <h2 className="display-font mt-12 max-w-md text-4xl leading-tight">{data.dueToday ? 'Recall before you reread.' : 'Nothing due. Well done.'}</h2>
        <p className="mt-4 max-w-sm text-sm leading-6 text-primary-foreground/65">The queue puts overdue reviews first, then up to ten new questions a day. Rate each answer honestly and the schedule adapts.</p>
        <div className="mt-9 max-w-sm"><div className="mb-2 flex justify-between gap-3 text-xs text-primary-foreground/60"><span>{data.completedToday} of {total} reviews</span><span className="text-right">{data.nextReviewLabel}</span></div><Meter value={completion} dark /></div>
        <div className="mt-5 max-w-sm" data-testid="status-daily-goal"><div className="mb-2 flex justify-between text-xs text-primary-foreground/60"><span>Daily goal</span><span>{data.minutesToday} / {prefs.dailyGoal} min{goalProgress >= 100 ? ' ✓' : ''}</span></div><Meter value={goalProgress} dark /></div>
        <Link href="/review" data-testid="link-open-review" className="mt-8 inline-flex items-center gap-2 border border-primary-foreground bg-primary-foreground px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">{data.dueToday ? 'Open review queue' : 'Check the queue'} <ArrowRight size={16} /></Link>
      </div>
      <div className="border border-border bg-card p-7" data-testid="card-focus-subject">
        <p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">Weakest conceptual subject</p>
        <h2 className="display-font mt-4 text-3xl">{data.focusSubjectName}</h2>
        <p className="mt-2 font-mono text-[10px] tracking-[.12em] text-muted-foreground">{data.focusSubjectCode} · weakest topic: {data.focusTopicName}</p>
        <div className="mt-14"><div className="mb-2 flex justify-between text-xs"><span className="text-muted-foreground">Mastery</span><strong>{data.focusSubjectMastery}%</strong></div><Meter value={data.focusSubjectMastery} /></div>
        <Link href={`/subjects/${data.focusSubjectId}`} data-testid="link-focus-subject" className="mt-7 flex items-center justify-between border-t border-border pt-4 text-sm font-semibold">Study this subject <ChevronRight size={16} /></Link>
      </div>
    </section>
    <section className="mt-6 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <div className="border border-border bg-card p-7" data-testid="card-past-papers-shortcut"><div className="flex items-center gap-3"><FileText size={16} /><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">Exam practice</p></div><h2 className="display-font mt-5 text-2xl">Past papers turn knowledge into marks.</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Open official Cambridge papers and break each question type into its levels of demand.</p><Link href="/past-papers" data-testid="link-open-past-papers" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">Browse past papers <ArrowRight size={15} /></Link></div>
      <div className="border border-border bg-card p-7" data-testid="card-recent-activity"><div className="mb-5 flex items-center justify-between"><h2 className="display-font text-2xl">Recent activity</h2><BarChart3 size={17} className="text-muted-foreground" /></div><div className="divide-y divide-border">{data.recentActivity.map((activity) => <div key={activity.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0" data-testid={`activity-${activity.id}`}><span className="flex h-8 w-8 shrink-0 items-center justify-center border border-border">{activity.kind === 'language' ? <Languages size={14} /> : activity.kind === 'mastery' ? <BookMarked size={14} /> : <Check size={14} />}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{activity.label}</p><p className="truncate text-xs text-muted-foreground">{activity.meta}</p></div><span className="shrink-0 font-mono text-[10px] text-muted-foreground">{activity.timeLabel}</span></div>)}{data.recentActivity.length === 0 && <p className="text-sm text-muted-foreground" data-testid="empty-recent-activity">Your first session will appear here.</p>}</div></div>
    </section>
  </div>;
}

// ───────────────────────────── review queue ─────────────────────────────

function sourceLine(card: ReviewCard) {
  if (card.sourceVerified && card.sourceYear) return `${card.subjectCode} · ${card.sourceMonth} ${card.sourceYear} · Q${card.sourceQuestionNumber}`;
  return card.sourceLabel;
}

export function ReviewPage() {
  const search = useSearch();
  const query = new URLSearchParams(search);
  const subjectFilter = query.get('subject') ?? '';
  const topicFilter = query.get('topic') ?? '';
  const params = { tz: userTimeZone, ...(subjectFilter ? { subjectId: subjectFilter } : {}), ...(topicFilter ? { topicId: topicFilter } : {}) };
  const sessionKey = `${subjectFilter}|${topicFilter}`;

  const subjectsQuery = useGetSubjects({ query: { queryKey: getGetSubjectsQueryKey() } });
  const cardsQuery = useGetReviewCards(params, { query: { queryKey: getGetReviewCardsQueryKey(params), refetchOnWindowFocus: false } });
  const submit = useSubmitReview();
  const invalidate = useInvalidateProgress();

  // The session is frozen when it starts, so ratings don't reshuffle the cards under the learner.
  const [session, setSession] = useState<{ key: string; cards: ReviewCard[] } | null>(null);
  const [completed, setCompleted] = useState<Array<{ id: string; rating: ReviewInputRating }>>([]);
  const [revealed, setRevealed] = useState(false);
  const [written, setWritten] = useState('');
  const [lastResult, setLastResult] = useState('');
  const [difficulty, setDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const shownAt = useRef(Date.now());

  useEffect(() => {
    if (cardsQuery.data && (!session || session.key !== sessionKey)) {
      setSession({ key: sessionKey, cards: cardsQuery.data });
      setCompleted([]);
      setRevealed(false);
      setLastResult('');
    }
  }, [cardsQuery.data, session, sessionKey]);

  const sessionCards = session?.key === sessionKey ? session.cards : [];
  const filtered = difficulty === 'all' ? sessionCards : sessionCards.filter((item) => item.difficulty === difficulty);
  const doneIds = new Set(completed.map((item) => item.id));
  const remaining = filtered.filter((item) => !doneIds.has(item.id));
  const card = remaining[0];
  const doneInFilter = filtered.length - remaining.length;

  useEffect(() => { shownAt.current = Date.now(); }, [card?.id]);

  const rate = (rating: ReviewInputRating) => {
    if (!card || submit.isPending) return;
    submit.mutate({ data: { cardId: card.id, rating, secondsSpent: secondsSince(shownAt.current) } }, {
      onSuccess: (result) => {
        earn(2, 'flashcard');
        setLastResult(`${result.message} Next review ${result.nextIntervalLabel}.`);
        setRevealed(false);
        setCompleted((current) => [...current, { id: card.id, rating }]);
        invalidate(card.subjectId);
      },
    });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!card || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (!revealed && (event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); setRevealed(true); }
      if (revealed && ['1', '2', '3', '4'].includes(event.key)) rate(RATINGS[Number(event.key) - 1][0]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const startNewSession = async () => {
    const result = await cardsQuery.refetch();
    if (result.data) { setSession({ key: sessionKey, cards: result.data }); setCompleted([]); setRevealed(false); setLastResult(''); }
  };

  if (cardsQuery.isLoading || (session?.key !== sessionKey && !cardsQuery.isError)) return <LoadingBlocks count={4} />;
  if (cardsQuery.isError) return <ErrorState label="The review queue could not be loaded." onRetry={() => cardsQuery.refetch()} />;

  const conceptualSubjects = (subjectsQuery.data ?? []).filter((subject) => subject.category === 'conceptual');
  const scopeLabel = topicFilter ? sessionCards[0]?.topicName ?? 'This topic' : subjectFilter ? conceptualSubjects.find((s) => s.id === subjectFilter)?.name ?? 'This subject' : 'All subjects';
  const tally = RATINGS.map(([value, label]) => [label, completed.filter((item) => item.rating === value).length] as const).filter(([, count]) => count > 0);

  return <div className="page-in mx-auto max-w-4xl">
    <PageTitle eyebrow={card ? `Question ${doneInFilter + 1} of ${filtered.length} · ${scopeLabel}` : scopeLabel} title="Do the work before the answer." note="Write or say your answer first, then reveal. Rate honestly: ‘Again’ brings it back in 10 minutes, ‘Easy’ in 10 days." />
    <div className="mb-3 flex flex-wrap gap-2" data-testid="filter-review-subject">
      <Link href="/review" className={`glass-button text-xs ${!subjectFilter && !topicFilter ? 'ring-1 ring-foreground' : ''}`}>All subjects</Link>
      {conceptualSubjects.map((subject) => <Link key={subject.id} href={`/review?subject=${subject.id}`} data-testid={`button-review-subject-${subject.id}`} className={`glass-button text-xs ${subjectFilter === subject.id && !topicFilter ? 'ring-1 ring-foreground' : ''}`}>{subject.code} · {subject.name}</Link>)}
      {topicFilter && <span className="glass-button text-xs ring-1 ring-foreground">{scopeLabel}</span>}
    </div>
    <div className="mb-5 flex flex-wrap gap-2">{(['all', 'easy', 'medium', 'hard'] as const).map((level) => <button key={level} onClick={() => { setDifficulty(level); setRevealed(false); }} data-testid={`button-difficulty-${level}`} className={`glass-button text-xs ${difficulty === level ? 'ring-1 ring-foreground' : ''}`}>{level === 'all' ? 'All levels' : level[0].toUpperCase() + level.slice(1)}</button>)}</div>
    {!card ? <div className="glass-card mx-auto max-w-2xl py-16 text-center" data-testid="status-queue-complete">
      <CheckCircle2 className="mx-auto" size={34} />
      <p className="mono-font mt-7 text-[10px] uppercase tracking-[.2em] text-muted-foreground">{completed.length ? 'Session complete' : 'Nothing due'}</p>
      <h1 className="display-font mt-3 text-5xl">Clear desk.</h1>
      <p className="mx-auto mt-4 max-w-md px-6 text-sm leading-6 text-muted-foreground">{lastResult || (difficulty === 'all' ? 'There are no due questions here right now. New questions unlock each day, or pick a topic from Subjects to study it in full.' : 'Nothing at this difficulty. Try another level.')}</p>
      {tally.length > 0 && <div className="mt-6 flex flex-wrap justify-center gap-2">{tally.map(([label, count]) => <span key={label} className="glass-chip">{label} · {count}</span>)}</div>}
      <div className="mt-8 flex flex-wrap justify-center gap-2">{subjectFilter && topicFilter && <Link href={`/lesson?type=cards&subject=${subjectFilter}&topic=${topicFilter}`} className="lesson-check" data-testid="link-practise-cards-anyway"><BrainCircuit size={15} /> Practise all of them anyway</Link>}<button onClick={startNewSession} className="glass-button" data-testid="button-check-more"><RotateCcw size={15} /> Check for more</button><Link href="/" className="glass-button">Back to today <ArrowRight size={16} /></Link></div>
    </div> : <>
      <div className="mb-5 flex items-center gap-3"><div className="h-1.5 flex-1 rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneInFilter / Math.max(filtered.length, 1)) * 100}%` }} /></div><span className="font-mono text-[10px] text-muted-foreground">{card.dueLabel}</span></div>
      {lastResult && <p className="mb-4 text-xs text-muted-foreground" data-testid="status-last-result">{lastResult}</p>}
      <article className="glass-card overflow-hidden" data-testid={`card-review-${card.id}`}>
        <div className="border-b border-border/70 p-6 md:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">{sourceLine(card)}</p><p className="mt-2 text-xs text-muted-foreground">{card.subjectName} · {card.topicName}</p></div><div className="flex gap-2">{card.isNew && <span className="glass-chip">New</span>}<span className="glass-chip">{card.difficulty}</span></div></div>
          <h2 className="mt-12 max-w-3xl text-2xl font-semibold leading-snug md:text-3xl"><Rich text={card.prompt} /></h2>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">{card.sourceVerified && card.markSchemeUrl ? <><span>✓ Checked against the official mark scheme</span><a href={card.markSchemeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">Open mark scheme <ExternalLink size={11} /></a></> : <span>Original practice question written to the syllabus — not from a past paper</span>}</div>
        </div>
        <div className="border-b border-border/70 px-6 pb-6 md:px-9 md:pb-8" data-testid="review-writing"><InkPad key={card.id} storeKey={`review:${card.id}`} testId="review-pad" onText={setWritten} /><p className="mt-2 text-xs text-muted-foreground">Write your answer here from memory, then reveal and compare.</p></div>
        <div className="border-b border-border/70 p-6 md:p-9"><details><summary className="flex cursor-pointer list-none items-center justify-between"><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">Six levels of demand</p><p className="text-xs text-muted-foreground">Stuck? Climb these</p></summary><div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{bloomLevels.map(([label, demand], levelIndex) => <div key={label} className="glass-subcard p-3"><div className="flex items-center gap-2"><span className="font-mono text-[10px] text-muted-foreground">0{levelIndex + 1}</span><span className="text-xs font-semibold">{label}</span></div><p className="mt-2 text-xs leading-5 text-muted-foreground">{demand}</p></div>)}</div></details></div>
        <div className="p-6 md:p-9">{!revealed ? <button onClick={() => setRevealed(true)} data-testid="button-reveal" className="glass-button w-full justify-center">Reveal answer and mark-scheme demand</button> : <div className="space-y-5">
          {written.trim() && <div className="glass-subcard p-4" data-testid="review-you-wrote"><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">You wrote</p><p className="mt-2 whitespace-pre-line text-base">{written}</p></div>}
          <div><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">Answer</p><p className="mt-3 whitespace-pre-line text-base leading-7"><Rich text={card.answer} /></p></div>
          <div className="glass-subcard p-4"><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">What earns the marks</p><p className="mt-2 text-sm leading-6">{card.markSchemeDemand}</p></div>
          {card.desmosExpression && <div className="glass-subcard p-4"><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">See it on a graph</p><p className="mt-2 font-mono text-sm">{card.desmosExpression}</p><button type="button" onClick={() => { desmos.open('graphing'); try { void navigator.clipboard?.writeText(card.desmosExpression ?? ''); } catch { /* clipboard unavailable */ } }} className="mt-3 inline-flex items-center gap-2 glass-button" data-testid="button-card-desmos"><Calculator size={14} /> Open Desmos (expression copied)</button><p className="mt-2 text-[10px] text-muted-foreground">Type the expression above into Desmos to see the graph.</p></div>}
          <div className="border-t border-border pt-5"><p className="mb-3 text-xs font-semibold">How well did you recall this?</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{RATINGS.map(([value, label, interval], index) => <button key={value} onClick={() => rate(value)} disabled={submit.isPending} data-testid={`button-rate-${value}`} className="glass-subcard px-2 py-3 text-center text-sm font-semibold hover:ring-1 hover:ring-foreground disabled:opacity-50"><span className="block">{label}</span><span className="mt-1 block font-mono text-[9px] font-normal text-muted-foreground">{interval} · key {index + 1}</span></button>)}</div>{submit.isError && <p className="mt-3 text-xs text-destructive">That rating didn't save. Check your connection and try again.</p>}</div>
        </div>}</div>
      </article>
    </>}
  </div>;
}

// ───────────────────────────── subjects ─────────────────────────────

export function SubjectsPage() {
  const query = useGetSubjects({ query: { queryKey: getGetSubjectsQueryKey() } });
  if (query.isLoading) return <LoadingBlocks count={6} />;
  if (query.isError) return <ErrorState label="The subject map could not be loaded." onRetry={() => query.refetch()} />;
  const subjects = query.data ?? [];
  return <div className="page-in"><PageTitle eyebrow="Cambridge subject map" title={<>Know your<br /><span className="text-muted-foreground">ground.</span></>} note="Mastery comes from your own review history. Open a subject to see which topics need another pass." /><div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">{subjects.map((subject) => <Link href={`/subjects/${subject.id}`} key={subject.id} data-testid={`card-subject-${subject.id}`} className="group bg-card p-6 hover:bg-muted"><div className="mb-12 flex items-start justify-between"><span className="border border-foreground px-2 py-1 font-mono text-xs font-semibold">{subject.code}</span><span className="font-mono text-[10px] text-muted-foreground">{subject.topicCount} topics</span></div><p className="mono-font text-[10px] uppercase tracking-[.16em] text-muted-foreground">{subject.category === 'language' ? 'Language practice' : 'Conceptual study'}</p><h2 className="mt-2 text-xl font-semibold">{subject.name}</h2><div className="mt-8"><div className="mb-2 flex justify-between text-xs"><span className="text-muted-foreground">Mastery</span><span className="font-semibold">{subject.mastery}%</span></div><Meter value={subject.mastery} /></div><div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs font-semibold"><span>Open topics</span><ChevronRight size={16} className="transition-transform group-hover:translate-x-1" /></div></Link>)}</div>{subjects.length === 0 && <div className="border border-dashed border-border p-10 text-center text-sm" data-testid="empty-subjects">No supported subjects yet.</div>}</div>;
}

export function SubjectDetailPage() {
  const { subjectId = '' } = useParams<{ subjectId: string }>();
  const subjectsQuery = useGetSubjects({ query: { queryKey: getGetSubjectsQueryKey() } });
  const topicsQuery = useGetSubjectTopics(subjectId, { query: { enabled: Boolean(subjectId), queryKey: getGetSubjectTopicsQueryKey(subjectId) } });
  const definitionsQuery = useGetSubjectDefinitions(subjectId, { query: { enabled: Boolean(subjectId), queryKey: getGetSubjectDefinitionsQueryKey(subjectId) } });
  const createDefinition = useCreateSubjectDefinition();
  const deleteDefinition = useDeleteSubjectDefinition();
  const queryClient = useQueryClient();
  const invalidate = useInvalidateProgress();
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [topicId, setTopicId] = useState('');
  const subject = subjectsQuery.data?.find((item) => item.id === subjectId);
  const topics = topicsQuery.data ?? [];
  const topicName = useMemo(() => new Map(topics.map((topic) => [topic.id, topic.name])), [topics]);

  if (subjectsQuery.isLoading || topicsQuery.isLoading || definitionsQuery.isLoading) return <LoadingBlocks count={5} />;
  if (subjectsQuery.isError || topicsQuery.isError || definitionsQuery.isError || !subject) return <ErrorState label="That subject could not be found." onRetry={() => { subjectsQuery.refetch(); topicsQuery.refetch(); definitionsQuery.refetch(); }} />;

  const definitions = definitionsQuery.data ?? [];
  const strong = topics.filter((topic) => topic.status === 'strong').length;
  const selectedTopic = topicId || topics[0]?.id || '';
  const refreshDefinitions = () => { queryClient.invalidateQueries({ queryKey: getGetSubjectDefinitionsQueryKey(subjectId) }); invalidate(); };
  const saveDefinition = () => {
    if (!term.trim() || !definition.trim() || !selectedTopic) return;
    createDefinition.mutate({ subjectId, data: { topicId: selectedTopic, term: term.trim(), definition: definition.trim() } }, { onSuccess: () => { setTerm(''); setDefinition(''); refreshDefinitions(); } });
  };
  const practiceHref = (topic: Topic) => subject.category === 'language' ? `/language?subject=${subject.id}` : `/review?subject=${subject.id}&topic=${topic.id}`;

  return <div className="page-in">
    <Link href="/subjects" data-testid="link-back-subjects" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> All subjects</Link>
    <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="mono-font text-[10px] uppercase tracking-[.2em] text-muted-foreground">{subject.code} · {subject.category === 'language' ? 'Language' : 'Concepts'}</p><h1 className="display-font mt-3 text-5xl tracking-[-.03em]">{subject.name}</h1><p className="mt-3 text-sm text-muted-foreground">{strong} of {topics.length} topics feel strong.</p></div><div className="glass-card p-5 md:min-w-[170px]"><span className="mono-font text-[9px] uppercase tracking-[.16em] text-muted-foreground">Mastery</span><p className="display-font mt-2 text-4xl">{subject.mastery}%</p><Meter value={subject.mastery} /></div></div>
    <div className="glass-card overflow-hidden" data-testid="list-subject-topics">
      <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-border bg-muted/40 px-5 py-3 font-mono text-[9px] uppercase tracking-[.16em] text-muted-foreground md:grid-cols-[1fr_150px_120px]"><span>Topic</span><span className="hidden md:block">Status</span><span className="text-right">Practise</span></div>
      {topics.map((topic) => {
        const hasContent = topic.revisedCount + topic.notDoneCount > 0;
        return <div key={topic.id} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-border/70 px-5 py-5 last:border-0 md:grid-cols-[1fr_150px_120px]" data-testid={`row-topic-${topic.id}`}>
          <div className="min-w-0"><p className="text-sm font-semibold">{topic.name}</p><div className="mt-2 flex items-center gap-3"><Meter value={topic.mastery} /><span className="font-mono text-[10px] text-muted-foreground">{topic.mastery}%</span></div>{hasContent ? <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground"><span>Revised: {topic.revisedCount}</span><span>Not done: {topic.notDoneCount}</span><span>Needs review: {topic.needsReviewCount}</span><span className="md:hidden">· {STATUS_LABEL[topic.status]}</span></div> : <p className="mt-3 text-[10px] text-muted-foreground">No practice questions yet — use past papers and your own definitions.</p>}</div>
          <span className="hidden w-fit border border-border px-2.5 py-1 text-[10px] font-semibold md:block">{STATUS_LABEL[topic.status]}</span>
          <div className="flex flex-col items-end gap-1.5 text-right">{notesForSubject(subject.id).some((n) => n.topicId === topic.id) && <Link href={`/notes/${notesForSubject(subject.id).find((n) => n.topicId === topic.id)!.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary" data-testid={`link-notes-${topic.id}`}><Library size={12} /> Notes</Link>}{hasContent ? <Link href={practiceHref(topic)} data-testid={`link-practise-${topic.id}`} className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4">{topic.dueCount ? `${topic.dueCount} to do` : 'Revisit'} <ChevronRight size={13} /></Link> : <span className="font-mono text-xs text-muted-foreground">—</span>}</div>
        </div>;
      })}
    </div>
    <section className="mt-8 glass-card p-6 md:p-8" data-testid="section-definitions">
      <div className="flex items-start justify-between gap-4"><div><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">Your definitions</p><h2 className="mt-2 text-2xl font-semibold">Build your own recall bank.</h2><p className="mt-2 text-sm text-muted-foreground">Write definitions in your own words and file them under the topic they belong to.</p></div><Plus size={18} className="text-muted-foreground" /></div>
      <div className="mt-6 grid gap-3 md:grid-cols-[.8fr_.7fr_1fr_auto]">
        <select value={selectedTopic} onChange={(e) => setTopicId(e.target.value)} className="glass-input" aria-label="Topic" data-testid="select-definition-topic">{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}</select>
        <input value={term} onChange={(e) => setTerm(e.target.value)} maxLength={120} placeholder="Term" className="glass-input" data-testid="input-definition-term" />
        <input value={definition} onChange={(e) => setDefinition(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveDefinition(); }} maxLength={1000} placeholder="Your definition" className="glass-input" data-testid="input-definition-text" />
        <button onClick={saveDefinition} disabled={createDefinition.isPending || !term.trim() || !definition.trim()} className="glass-button justify-center" data-testid="button-add-definition">{createDefinition.isPending ? 'Saving…' : 'Add definition'}</button>
      </div>
      {createDefinition.isError && <p className="mt-3 text-xs text-destructive">That definition didn't save. Try again.</p>}
      <div className="mt-6 grid gap-3">{definitions.map((item) => <div key={item.id} className="glass-subcard flex items-start gap-4 p-4" data-testid={`row-definition-${item.id}`}><div className="min-w-0 flex-1"><p className="font-semibold">{item.term}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{item.definition}</p><p className="mono-font mt-2 text-[9px] uppercase tracking-[.14em] text-muted-foreground">{topicName.get(item.topicId) ?? item.topicId}</p></div><button aria-label={`Delete ${item.term}`} disabled={deleteDefinition.isPending} onClick={() => deleteDefinition.mutate({ subjectId, definitionId: item.id }, { onSuccess: refreshDefinitions })} className="text-muted-foreground hover:text-foreground"><Trash2 size={15} /></button></div>)}{definitions.length === 0 && <p className="text-sm text-muted-foreground">No personal definitions yet.</p>}</div>
    </section>
  </div>;
}

// ───────────────────────────── language lab ─────────────────────────────

function LanguagePractice({ subjectId, mode }: { subjectId: string; mode: 'vocabulary' | 'missing-word' }) {
  const vocabularyQuery = useGetVocabularyPractice(subjectId, { query: { enabled: mode === 'vocabulary', queryKey: getGetVocabularyPracticeQueryKey(subjectId), refetchOnWindowFocus: false } });
  const missingQuery = useGetMissingWordPractice(subjectId, { query: { enabled: mode === 'missing-word', queryKey: getGetMissingWordPracticeQueryKey(subjectId), refetchOnWindowFocus: false } });
  const check = useCheckLanguageAnswer();
  const invalidate = useInvalidateProgress();
  const [selected, setSelected] = useState('');
  const [result, setResult] = useState<LanguageAnswerResult | null>(null);
  const [currentItem, setCurrentItem] = useState<LanguagePracticeItem | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const shownAt = useRef(Date.now());
  const query = mode === 'vocabulary' ? vocabularyQuery : missingQuery;
  const item = currentItem ?? query.data;
  const rtl = subjectId === 'urdu';

  useEffect(() => { shownAt.current = Date.now(); }, [item?.id]);

  const choose = (answer: string) => {
    if (!item || result || check.isPending) return;
    setSelected(answer);
    check.mutate({ subjectId, data: { itemId: item.id, answer, secondsSpent: secondsSince(shownAt.current) } }, {
      onSuccess: (response) => { setResult(response); setScore((s) => ({ right: s.right + (response.correct ? 1 : 0), total: s.total + 1 })); invalidate(subjectId); },
      onError: () => setSelected(''),
    });
  };
  const next = () => {
    if (!result) return;
    setCurrentItem(result.nextItem); setSelected(''); setResult(null);
  };
  if (query.isLoading && !currentItem) return <div className="h-[380px] animate-pulse glass-card" data-testid="status-language-loading" />;
  if (query.isError || !item) return <ErrorState label="The language practice item could not be loaded." onRetry={() => query.refetch()} />;
  return <div className="glass-card p-6 md:p-9" data-testid={`card-language-${mode}`}>
    <div className="mb-8 flex items-start justify-between gap-4"><div><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">{mode === 'vocabulary' ? 'Vocabulary' : 'Missing word'} · Item {item.sequence + 1} of {item.totalCount}{score.total > 0 && ` · ${score.right}/${score.total} this session`}</p><h2 className="mt-3 text-2xl font-semibold" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ur' : undefined}>{item.title}</h2></div><Languages size={18} className="shrink-0 text-muted-foreground" /></div>
    <p className="mb-8 text-xl font-semibold leading-snug" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ur' : undefined}>{item.prompt}</p>
    <div className="space-y-2" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ur' : undefined}>{item.options.map((option) => {
      const isAnswer = result && option === result.answer;
      const isWrongPick = result && selected === option && !result.correct;
      return <button key={option} onClick={() => choose(option)} disabled={Boolean(result) || check.isPending} data-testid={`button-option-${item.options.indexOf(option)}`} className={`glass-subcard flex w-full items-center justify-between gap-3 px-4 py-3 text-start text-sm ${selected === option ? 'ring-1 ring-foreground' : ''} ${isAnswer ? 'ring-1 ring-primary' : ''}`}><span>{option}</span>{isAnswer ? <Check size={16} /> : isWrongPick ? <X size={16} /> : selected === option && <span className="h-3 w-3 animate-pulse rounded-full bg-primary" />}</button>;
    })}</div>
    {check.isError && <p className="mt-4 text-xs text-destructive">That answer didn't reach the server. Try again.</p>}
    {result && <div className="mt-6 glass-subcard p-4" data-testid="status-language-result"><div className="flex items-center gap-2 text-sm font-semibold">{result.correct ? <CheckCircle2 size={17} /> : <RotateCcw size={17} />}{result.correct ? 'Correct.' : <span>Answer: <span dir={rtl ? 'rtl' : undefined}>{result.answer}</span></span>}</div><p className="mt-2 text-xs leading-5 text-muted-foreground" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ur' : undefined}>{result.explanation}</p><button onClick={next} className="glass-button mt-4" data-testid="button-next-item">Next question <ArrowRight size={14} /></button></div>}
  </div>;
}

export function LanguagePage() {
  const search = useSearch();
  const subjectsQuery = useGetSubjects({ query: { queryKey: getGetSubjectsQueryKey() } });
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(search).get('subject') ?? '');
  const [mode, setMode] = useState<'vocabulary' | 'missing-word'>('vocabulary');
  const languageSubjects = (subjectsQuery.data ?? []).filter((subject) => subject.category === 'language');
  const active = languageSubjects.some((s) => s.id === selectedId) ? selectedId : languageSubjects[0]?.id ?? '';
  if (subjectsQuery.isLoading) return <LoadingBlocks count={3} />;
  if (subjectsQuery.isError) return <ErrorState label="Language subjects could not be loaded." onRetry={() => subjectsQuery.refetch()} />;
  return <div className="page-in"><PageTitle eyebrow="English and Urdu practice" title={<>Keep words<br /><span className="text-muted-foreground">in motion.</span></>} note="Switch between vocabulary and missing-word practice. Items you miss come back before ones you've already got right." />
    <div className="mb-6 flex flex-wrap gap-2">{languageSubjects.map((subject) => <button key={subject.id} onClick={() => setSelectedId(subject.id)} data-testid={`button-language-subject-${subject.id}`} className={`border px-4 py-2.5 text-xs font-semibold ${active === subject.id ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground'}`}>{subject.name} · {subject.mastery}%</button>)}</div>
    <div className="mb-6 flex w-fit border border-border p-1">{(['vocabulary', 'missing-word'] as const).map((itemMode) => <button key={itemMode} onClick={() => setMode(itemMode)} data-testid={`button-language-mode-${itemMode}`} className={`px-4 py-2 text-xs font-semibold ${mode === itemMode ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{itemMode === 'vocabulary' ? 'Vocabulary' : 'Missing word'}</button>)}</div>
    {active ? <LanguagePractice key={`${active}-${mode}`} subjectId={active} mode={mode} /> : <div className="border border-dashed border-border p-10 text-center text-sm" data-testid="empty-language">English and Urdu practice will appear here.</div>}
  </div>;
}

// ───────────────────────────── preferences ─────────────────────────────

export function SettingsPage() {
  const prefs = usePreferences();
  const [name, setName] = useState(prefs.name);
  const [goal, setGoal] = useState<DailyGoal>(prefs.dailyGoal);
  const [reminders, setReminders] = useState(prefs.reminders);
  const [status, setStatus] = useState<'idle' | 'saved' | 'session-only'>('idle');
  const dirty = name !== prefs.name || goal !== prefs.dailyGoal || reminders !== prefs.reminders;
  const save = () => setStatus(savePreferences({ ...prefs, name: name.trim().slice(0, 40), dailyGoal: goal, reminders }) ? 'saved' : 'session-only');
  const touch = () => setStatus('idle');
  return <div className="page-in max-w-3xl"><PageTitle eyebrow="Preferences" title="Shape the sprint." note="Set a pace you can return to. Consistency beats heroic sessions. These settings are stored on this device." /><div className="space-y-5">
    <section className="border border-border bg-card p-6 md:p-8" data-testid="card-name"><div className="flex items-start gap-4"><UserRound size={18} className="mt-1 text-muted-foreground" /><div className="flex-1"><h2 className="text-xl font-semibold">Your name</h2><p className="mt-1 text-sm text-muted-foreground">Shown in the header and sidebar.</p><input value={name} onChange={(e) => { setName(e.target.value); touch(); }} maxLength={40} placeholder="Learner" className="glass-input mt-6" data-testid="input-name" /></div></div></section>
    <section className="border border-border bg-card p-6 md:p-8" data-testid="card-daily-goal"><div className="flex items-start gap-4"><Timer size={18} className="mt-1 text-muted-foreground" /><div className="flex-1"><h2 className="text-xl font-semibold">Daily study goal</h2><p className="mt-1 text-sm text-muted-foreground">Tracked on the Today page from the time you spend on each question.</p><div className="mt-6 grid grid-cols-3 gap-2">{([15, 25, 40] as const).map((value) => <button key={value} onClick={() => { setGoal(value); touch(); }} data-testid={`button-goal-${value}`} className={`border py-3 text-sm font-semibold ${goal === value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}>{value} min</button>)}</div></div></div></section>
    <section className="border border-border bg-card p-6 md:p-8" data-testid="card-reminders"><div className="flex items-start gap-4"><Moon size={18} className="mt-1 text-muted-foreground" /><div className="flex-1"><h2 className="text-xl font-semibold">Gentle reminders</h2><p className="mt-1 text-sm text-muted-foreground">A nudge when you open Study Sprint and reviews are waiting.</p><button onClick={() => { setReminders(!reminders); touch(); }} data-testid="button-toggle-reminders" aria-pressed={reminders} className={`mt-6 flex w-full items-center justify-between border px-4 py-3 text-left ${reminders ? 'border-primary bg-muted' : 'border-border'}`}><span className="text-sm font-semibold">{reminders ? 'Reminders are on' : 'Reminders are off'}</span><span className={`relative h-6 w-11 ${reminders ? 'bg-primary' : 'bg-muted'}`}><span className={`absolute top-1 h-4 w-4 bg-card transition-transform ${reminders ? 'translate-x-6' : 'translate-x-1'}`} /></span></button></div></div></section>
    <ReminderSettings />
    <section className="border border-border bg-card p-6 md:p-8" data-testid="card-theme"><div className="flex items-start gap-4"><Sun size={18} className="mt-1 text-muted-foreground" /><div className="flex-1"><h2 className="text-xl font-semibold">Appearance</h2><p className="mt-1 text-sm text-muted-foreground">Dark mode is gentler at night. Auto follows your device. Changes straight away.</p><div className="mt-6 grid grid-cols-3 gap-2">{([['light', 'Light'], ['dark', 'Dark'], ['system', 'Auto (device)']] as const).map(([value, label]) => <button key={value} type="button" onClick={() => setTheme(value)} data-testid={`button-theme-${value}`} aria-pressed={prefs.theme === value} className={`border py-3 text-sm font-semibold ${prefs.theme === value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}>{label}</button>)}</div></div></div></section>
    <button onClick={save} disabled={!dirty && status !== 'idle'} data-testid="button-save-preferences" className="inline-flex items-center gap-2 border border-primary bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"><Check size={16} /> {status === 'idle' || dirty ? 'Save preferences' : `Saved · ${goal} minutes`}</button>
    {status === 'saved' && !dirty && <p className="text-xs text-muted-foreground" data-testid="status-preferences-saved">Saved on this device.</p>}
    {status === 'session-only' && <p className="text-xs text-muted-foreground" data-testid="status-preferences-session">This browser blocked storage, so these settings last until you close the tab.</p>}
    {STANDALONE && <BackupSection />}
  </div></div>;
}

/** Standalone (no server) builds keep progress in this browser only, so offer a backup file. */
function BackupSection() {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const totals = localCounts();
  const download = () => {
    const blob = new Blob([exportBackup()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `study-sprint-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    setMessage('Backup downloaded. Keep it somewhere safe, e.g. Google Drive.');
  };
  const restore = async (file: File | undefined) => {
    if (!file) return;
    if (!window.confirm('Replace all progress on this device with the backup?')) return;
    try {
      importBackup(await file.text());
      reloadStudyProgress();
      reloadGame();
      await queryClient.invalidateQueries();
      setMessage('Backup restored.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'That file could not be read.');
    }
  };
  return <section className="border border-border bg-card p-6 md:p-8" data-testid="card-backup"><div className="flex items-start gap-4"><Download size={18} className="mt-1 text-muted-foreground" /><div className="flex-1">
    <h2 className="text-xl font-semibold">Your progress</h2>
    <p className="mt-1 text-sm text-muted-foreground">Progress is saved in this browser on this device ({plural(totals.reviews, 'review')}, {plural(totals.languageAnswers, 'language answer')}, {plural(totals.definitions, 'definition')}). Clearing browser data deletes it, so download a backup now and then. You can also use a backup to move your progress to another device.</p>
    {!isStorageWorking() && <p className="mt-3 text-xs text-destructive">This browser is blocking storage (private mode?), so progress will be lost when you close the tab.</p>}
    <div className="mt-6 flex flex-wrap gap-2">
      <button onClick={download} className="glass-button" data-testid="button-backup-download"><Download size={15} /> Download backup</button>
      <button onClick={() => fileInput.current?.click()} className="glass-button" data-testid="button-backup-restore"><Upload size={15} /> Restore from backup</button>
      <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = ''; }} data-testid="input-backup-file" />
    </div>
    {message && <p className="mt-3 text-xs text-muted-foreground" data-testid="status-backup">{message}</p>}
  </div></div></section>;
}

/** Exam-prep shortcuts: notes read and worksheet scores, both stored on this device. */
function ExamPrep() {
  const progress = useStudyProgress();
  const notesRead = revisionNotes.filter((note) => progress.notesRead[note.id]).length;
  const mistakes = questionsInSet('fix-my-mistakes');
  const mistakeMarks = mistakes.reduce((sum, question) => sum + totalMarks(question), 0);
  const mistakeScored = mistakes.reduce((sum, question) => sum + question.parts.reduce((s, p) => s + (progress.partScores[partKey(question.id, p.label)] ?? 0), 0), 0);
  const attemptedParts = Object.keys(progress.partScores).length;
  return <section className="mb-6 grid gap-4 md:grid-cols-3" data-testid="section-exam-prep">
    <Link href="/questions?set=fix-my-mistakes" className="glass-card p-5 ring-1 ring-primary hover:bg-accent/40" data-testid="card-fix-mistakes"><div className="flex items-center justify-between"><span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">Start here</span><PenLine size={16} className="text-primary" /></div><h2 className="mt-4 text-lg font-semibold">Common mistakes: number</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Standard form, compound depreciation, surds and speed: the question types where marks are most often dropped.</p><p className="mt-3 text-xs font-semibold">{mistakeScored}/{mistakeMarks} marks</p></Link>
    <Link href="/notes" className="glass-card p-5 hover:bg-accent/40" data-testid="card-notes-shortcut"><div className="flex items-center justify-between"><span className="mono-font text-[10px] uppercase tracking-[.16em] text-muted-foreground">Revision notes</span><Library size={16} className="text-primary" /></div><h2 className="mt-4 text-lg font-semibold">{notesRead} of {revisionNotes.length} notes read</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Every syllabus topic in all six subjects, explained simply with worked examples.</p><div className="mt-3"><Meter value={(notesRead / revisionNotes.length) * 100} /></div></Link>
    <Link href="/questions" className="glass-card p-5 hover:bg-accent/40" data-testid="card-questions-shortcut"><div className="flex items-center justify-between"><span className="mono-font text-[10px] uppercase tracking-[.16em] text-muted-foreground">Topic questions</span><PenLine size={16} className="text-primary" /></div><h2 className="mt-4 text-lg font-semibold">Worksheets and drills</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Number, LCM/HCF, statistics and mock-style questions, with worked answers. {attemptedParts ? `${attemptedParts} parts marked so far.` : 'Nothing marked yet.'}</p></Link>
  </section>;
}
