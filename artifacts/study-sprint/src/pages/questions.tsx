import { useEffect, useState } from 'react';
import { InkPadToggle } from '@/components/ink-pad';
import { ArrowLeft, BookOpen, Calculator, ChevronRight, Eye, EyeOff, FileText, RotateCcw, Target } from 'lucide-react';
import { Link, useSearch } from 'wouter';
import {
  notesForSubject,
  practiceQuestions,
  questionSets,
  questionsForTopic,
  questionsInSet,
  subjectById,
  topicsBySubject,
  totalMarks,
  type PracticeQuestion,
  type QuestionDifficulty,
} from '@workspace/study-core';
import { clearScores, partKey, setPartScore, useStudyProgress, type StudyProgress } from '@/lib/study-progress';
import { Rich, Working } from './notes';
import { Diagram } from '@/components/diagram';

const QUESTION_SUBJECTS = ['maths', 'physics', 'chemistry', 'computer-science'] as const;

const DIFFICULTY_LABEL: Record<QuestionDifficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

function scoreFor(questions: PracticeQuestion[], progress: StudyProgress) {
  let scored = 0, attempted = 0, attemptedMarks = 0, total = 0;
  for (const question of questions) for (const p of question.parts) {
    total += p.marks;
    const s = progress.partScores[partKey(question.id, p.label)];
    if (s !== undefined) { scored += s; attempted += 1; attemptedMarks += p.marks; }
  }
  return { scored, attempted, attemptedMarks, total, percent: attemptedMarks ? Math.round((scored / attemptedMarks) * 100) : null };
}

function ScoreBar({ questions }: { questions: PracticeQuestion[] }) {
  const progress = useStudyProgress();
  const s = scoreFor(questions, progress);
  return <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${s.total ? (s.attemptedMarks / s.total) * 100 : 0}%` }} /></div>;
}

export function QuestionsPage() {
  const query = new URLSearchParams(useSearch());
  const setId = query.get('set');
  const topicParam = query.get('topic');
  if (setId || topicParam) return <QuestionList setId={setId} topicParam={topicParam} />;
  return <QuestionsHome />;
}

function QuestionsHome() {
  const progress = useStudyProgress();
  const query = new URLSearchParams(useSearch());
  const subjectId = QUESTION_SUBJECTS.includes(query.get('subject') as typeof QUESTION_SUBJECTS[number]) ? query.get('subject')! : 'maths';
  const mathsTopics = topicsBySubject(subjectId).map((topic) => ({ topic, questions: questionsForTopic(subjectId, topic.id) })).filter((g) => g.questions.length);
  const subjectName = subjectById.get(subjectId)?.name ?? '';
  return <div className="page-in">
    <header className="mb-8"><p className="mono-font mb-3 text-[10px] uppercase tracking-[.2em] text-muted-foreground">Topic questions</p><h1 className="display-font text-4xl leading-tight tracking-[-.02em] md:text-5xl">Practise like it's the exam.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Work each question on paper, then reveal the worked answer and mark yourself honestly. Your scores show where to go back to the notes.</p></header>
    <div className="mb-8 flex flex-wrap gap-2" role="tablist">{QUESTION_SUBJECTS.map((id) => <Link key={id} href={`/questions?subject=${id}`} role="tab" aria-selected={subjectId === id} data-testid={`tab-questions-${id}`} className={`rounded-full border px-4 py-2 text-sm font-semibold ${subjectId === id ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'}`}>{subjectById.get(id)?.name} <span className="ml-1 font-normal opacity-70">{questionsForSubjectCount(id)}</span></Link>)}</div>
    <h2 className="mb-3 text-lg font-semibold">{subjectId === 'maths' ? 'Worksheets and drills' : 'Question sets'}</h2>
    <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="list-question-sets">{questionSets.filter((set) => set.subjectId === subjectId).map((set) => {
      const questions = questionsInSet(set.id);
      const s = scoreFor(questions, progress);
      const highlight = set.id === 'fix-my-mistakes';
      return <Link key={set.id} href={`/questions?set=${set.id}`} data-testid={`card-set-${set.id}`} className={`glass-card flex flex-col p-5 hover:ring-1 hover:ring-primary ${highlight ? 'ring-1 ring-primary' : ''}`}>
        <div className="mb-3 flex items-center justify-between gap-2">{highlight ? <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">Start here</span> : <FileText size={16} className="text-muted-foreground" />}<span className="font-mono text-[10px] text-muted-foreground">{questions.length} q · {s.total} marks</span></div>
        <h3 className="font-semibold leading-snug">{set.title}</h3>
        <p className="mt-1 flex-1 text-xs leading-5 text-muted-foreground">{set.description}</p>
        <div className="mt-4"><div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground"><span>{s.attempted ? `${s.scored}/${s.attemptedMarks} marks` : 'Not started'}</span>{s.percent !== null && <span className="font-semibold text-foreground">{s.percent}%</span>}</div><ScoreBar questions={questions} /></div>
      </Link>;
    })}</div>
    <h2 className="mb-3 text-lg font-semibold">By topic</h2>
    <div className="glass-card divide-y divide-border overflow-hidden" data-testid="list-question-topics">{mathsTopics.map(({ topic, questions }) => {
      const s = scoreFor(questions, progress);
      return <Link key={topic.id} href={`/questions?topic=${subjectId}.${topic.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/60" data-testid={`link-question-topic-${topic.id}`}>
        <span className="min-w-0 flex-1"><span className="block font-medium">{topic.name}</span><span className="text-xs text-muted-foreground">{questions.length} questions · {s.total} marks{s.percent !== null ? ` · scoring ${s.percent}%` : ''}</span></span>
        <div className="hidden w-32 sm:block"><ScoreBar questions={questions} /></div>
        <ChevronRight size={16} className="text-muted-foreground" />
      </Link>;
    })}</div>
    <p className="mt-4 text-xs text-muted-foreground">{subjectName}: {mathsTopics.reduce((n, g) => n + g.questions.length, 0)} questions with worked answers. Flashcards for every subject live in the <Link href="/review" className="underline">review queue</Link>.</p>
  </div>;
}

function QuestionList({ setId, topicParam }: { setId: string | null; topicParam: string | null }) {
  const progress = useStudyProgress();
  const [difficulty, setDifficulty] = useState<'all' | QuestionDifficulty>('all');
  const [revealAll, setRevealAll] = useState(false);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [setId, topicParam]);
  const set = setId ? questionSets.find((s) => s.id === setId) : undefined;
  const [subjectId, topicId] = (topicParam ?? '').split('.');
  const topic = topicParam ? topicsBySubject(subjectId).find((t) => t.id === topicId) : undefined;
  const all = set ? questionsInSet(set.id) : topic ? questionsForTopic(subjectId, topic.id) : [];
  if (!set && !topic) return <div className="glass-card p-10 text-center"><p className="text-sm text-muted-foreground">Those questions couldn't be found.</p><Link href="/questions" className="glass-button mt-6">All questions</Link></div>;
  const shown = difficulty === 'all' ? all : all.filter((q) => q.difficulty === difficulty);
  const s = scoreFor(all, progress);
  const relatedNote = topic ? notesForSubject(subjectId).find((n) => n.topicId === topic.id) : undefined;
  const title = set ? set.title : `${topic!.name}`;

  return <div className="page-in mx-auto max-w-4xl">
    <Link href="/questions" className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> All questions</Link>
    <header className="mb-6"><p className="mono-font text-[10px] uppercase tracking-[.18em] text-primary">{set ? 'Worksheet' : `${subjectById.get(subjectId)?.name} · Topic questions`}</p><h1 className="display-font mt-2 text-3xl leading-tight md:text-4xl">{title}</h1>{set && <p className="mt-2 text-sm text-muted-foreground">{set.description}</p>}</header>
    <div className="sticky top-[72px] z-20 -mx-1 mb-6 rounded-2xl border border-border bg-card/95 p-4 backdrop-blur" data-testid="status-question-score">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2"><div className="flex items-center gap-2"><Target size={16} className="text-primary" /><span className="text-sm font-semibold">{s.attempted ? `${s.scored} / ${s.attemptedMarks} marks` : 'No marks yet'}</span>{s.percent !== null && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">{s.percent}%</span>}</div><span className="text-xs text-muted-foreground">{s.attemptedMarks} of {s.total} marks attempted</span>
        <div className="ml-auto flex gap-2"><button onClick={() => setRevealAll(!revealAll)} className="glass-button px-3 py-2 text-xs" data-testid="button-reveal-all">{revealAll ? <><EyeOff size={14} /> Hide answers</> : <><Eye size={14} /> Show all answers</>}</button>{s.attempted > 0 && <button onClick={() => { if (window.confirm('Clear your marks for these questions?')) clearScores(all.map((q) => q.id)); }} className="glass-button px-3 py-2 text-xs" data-testid="button-reset-scores"><RotateCcw size={14} /> Reset</button>}</div></div>
      <div className="mt-3"><ScoreBar questions={all} /></div>
    </div>
    <div className="mb-5 flex flex-wrap gap-2">{(['all', 'easy', 'medium', 'hard'] as const).map((level) => <button key={level} onClick={() => setDifficulty(level)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${difficulty === level ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground'}`} data-testid={`button-filter-${level}`}>{level === 'all' ? `All (${all.length})` : `${DIFFICULTY_LABEL[level]} (${all.filter((q) => q.difficulty === level).length})`}</button>)}</div>
    <div className="space-y-5">{shown.map((question) => <QuestionCard key={question.id} question={question} revealAll={revealAll} showSet={!set} />)}</div>
    {relatedNote && <div className="mt-8 glass-card flex flex-wrap items-center gap-4 p-5"><BookOpen size={18} className="text-primary" /><p className="flex-1 text-sm">Dropping marks? Re-read the notes first.</p><Link href={`/notes/${relatedNote.id}`} className="glass-button">Open {topic!.name} notes</Link></div>}
  </div>;
}

function QuestionCard({ question, revealAll, showSet }: { question: PracticeQuestion; revealAll: boolean; showSet: boolean }) {
  const progress = useStudyProgress();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const marks = totalMarks(question);
  const setTitle = questionSets.find((s) => s.id === question.setId)?.title;
  return <article className="glass-card overflow-hidden" data-testid={`card-question-${question.id}`}>
    <header className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3.5"><span className="font-semibold">Question {question.number}</span><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold difficulty-${question.difficulty}`}>{DIFFICULTY_LABEL[question.difficulty]}</span><span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">{marks} mark{marks === 1 ? '' : 's'}</span>{question.subjectId === 'maths' && <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground" title={question.calculator ? 'Calculator allowed' : 'No calculator'}><Calculator size={13} className={question.calculator ? '' : 'opacity-40'} /> {question.calculator ? 'Calculator' : 'No calculator'}</span>}{showSet && setTitle && <span className="ml-auto truncate text-[11px] text-muted-foreground">{setTitle}</span>}</header>
    <div className="space-y-5 px-5 py-5">
      {question.stem && <p className="leading-7"><Rich text={question.stem} /></p>}
      {question.diagram && <Diagram spec={question.diagram} className="question-diagram" />}
      {question.parts.map((p) => {
        const key = partKey(question.id, p.label);
        const scored = progress.partScores[key];
        const isOpen = revealAll || open[key];
        return <div key={key} className={question.parts.length > 1 ? 'border-l-2 border-border pl-4' : ''} data-testid={`part-${question.id}-${p.label || 'main'}`}>
          {p.diagram && <Diagram spec={p.diagram} className="question-diagram" />}
          <div className="flex gap-3"><p className="flex-1 leading-8">{p.label && <span className="mr-2 font-semibold">({p.label})</span>}<Rich text={p.prompt} /></p><span className="shrink-0 font-mono text-xs text-muted-foreground">[{p.marks}]</span></div>
          {!isOpen && <InkPadToggle testId={`ink-${question.id}-${p.label || 'main'}`} />}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={() => setOpen((s) => ({ ...s, [key]: !s[key] }))} className="glass-button px-3 py-1.5 text-xs" data-testid={`button-answer-${question.id}-${p.label || 'main'}`}>{isOpen ? <><EyeOff size={13} /> Hide answer</> : <><Eye size={13} /> Show answer</>}</button>
            {scored !== undefined && <span className="text-xs font-semibold text-primary">You scored {scored}/{p.marks}</span>}
          </div>
          {isOpen && <div className="mt-3 rounded-xl border border-primary/30 bg-accent/40 p-4" data-testid={`answer-${question.id}-${p.label || 'main'}`}>
            <p className="font-semibold leading-8">Answer: <Rich text={p.answer} /></p>
            {p.working.length > 0 && <Working steps={p.working} />}
            <div className="mt-4 border-t border-border pt-3"><p className="mb-2 text-xs font-semibold">How many marks did you get?</p><div className="flex flex-wrap gap-1.5">{Array.from({ length: p.marks + 1 }, (_, m) => <button key={m} onClick={() => setPartScore(question.id, p.label, scored === m ? null : m)} data-testid={`button-score-${question.id}-${p.label || 'main'}-${m}`} className={`h-9 min-w-9 rounded-lg border px-2 text-sm font-semibold ${scored === m ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}>{m}</button>)}</div></div>
          </div>}
        </div>;
      })}
    </div>
  </article>;
}

export const allQuestionCount = practiceQuestions.length;
function questionsForSubjectCount(subjectId: string) { return practiceQuestions.filter((q) => q.subjectId === subjectId).length; }
