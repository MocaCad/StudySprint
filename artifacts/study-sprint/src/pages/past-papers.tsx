import { useState } from 'react';
import { ExternalLink, FileText, FolderLock, LoaderCircle, RotateCcw } from 'lucide-react';
import { Link } from 'wouter';
import {
  getGetPastPaperQuestionsQueryKey,
  getGetPastPapersQueryKey,
  useGetPastPaperQuestions,
  useGetPastPapers,
} from '@workspace/api-client-react';

const levels = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];

function PaperLoading() {
  return <div className="space-y-3" data-testid="status-past-papers-loading">{[1, 2, 3, 4].map((item) => <div className="h-20 animate-pulse border border-border bg-muted" key={item} />)}</div>;
}

function PaperError({ retry }: { retry: () => void }) {
  return <div className="border border-border bg-card p-10 text-center" data-testid="status-past-papers-error"><p className="text-sm">Past papers could not be loaded.</p><button onClick={retry} className="mt-5 inline-flex items-center gap-2 border border-foreground px-4 py-2 text-xs font-semibold" data-testid="button-retry-past-papers"><RotateCcw size={14} /> Try again</button></div>;
}

export function PastPapersPage() {
  const [subjectId, setSubjectId] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const papersQuery = useGetPastPapers(subjectId ? { subjectId } : undefined, { query: { queryKey: getGetPastPapersQueryKey(subjectId ? { subjectId } : undefined) } });
  const papers = papersQuery.data ?? [];
  const selected = papers.find((paper) => paper.id === selectedId) ?? papers[0];
  const questionsQuery = useGetPastPaperQuestions(selected?.id ?? '', { query: { enabled: Boolean(selected?.id), queryKey: getGetPastPaperQuestionsQueryKey(selected?.id ?? '') } });
  const questions = questionsQuery.data ?? [];
  const subjects = Array.from(new Map(papers.map((paper) => [paper.subjectId, { id: paper.subjectId, code: paper.subjectCode, name: paper.subjectName }])).values());

  return <div className="page-in">
    <header className="mb-10 max-w-3xl">
      <p className="mono-font mb-3 text-[10px] uppercase tracking-[.2em] text-muted-foreground">Official Cambridge resources</p>
      <h1 className="display-font text-5xl leading-[.98] tracking-[-.04em] md:text-6xl">Past papers,<br />read as demands.</h1>
      <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground">Open the official Cambridge papers, then work through practice items written in each paper's style as a sequence of thinking moves — not just a mark total.</p>
    </header>

    <Link href="/papers" className="glass-card mb-8 flex items-center gap-4 p-5 hover:ring-1 hover:ring-primary" data-testid="link-my-papers"><FolderLock size={22} className="shrink-0 text-primary" /><span className="min-w-0"><span className="block font-semibold">Have exam papers as PDFs? Open them in My papers</span><span className="block text-sm text-muted-foreground">Add the PDFs, read them full-screen, flip to the mark scheme and mark yourself page by page. Kept only on your device.</span></span></Link>

    <div className="mb-8 flex flex-wrap gap-2" data-testid="past-paper-subject-filter">
      <button onClick={() => { setSubjectId(''); setSelectedId(''); }} className={`border px-3 py-2 text-xs font-semibold ${!subjectId ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground'}`} data-testid="button-filter-all-papers">All subjects</button>
      {subjects.map((subject) => <button key={subject.id} onClick={() => { setSubjectId(subject.id); setSelectedId(''); }} className={`border px-3 py-2 text-xs font-semibold ${subjectId === subject.id ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground'}`} data-testid={`button-filter-paper-${subject.id}`}>{subject.code} · {subject.name}</button>)}
    </div>

    {papersQuery.isLoading && <PaperLoading />}
    {papersQuery.isError && <PaperError retry={() => papersQuery.refetch()} />}
    {!papersQuery.isLoading && !papersQuery.isError && papers.length === 0 && <div className="border border-dashed border-border p-12 text-center" data-testid="empty-past-papers"><FileText className="mx-auto mb-4 text-muted-foreground" size={22} /><p className="text-sm">No official papers match this filter.</p></div>}
    {!papersQuery.isLoading && !papersQuery.isError && papers.length > 0 && <div className="grid gap-8 xl:grid-cols-[.9fr_1.1fr]">
      <section className="border border-border bg-card" data-testid="list-past-papers">
        <div className="border-b border-border px-5 py-4"><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">Papers</p></div>
        <div className="divide-y divide-border">{papers.map((paper) => <button key={paper.id} onClick={() => setSelectedId(paper.id)} className={`w-full p-5 text-left transition-colors hover:bg-muted ${selected?.id === paper.id ? 'bg-muted' : 'bg-card'}`} data-testid={`card-past-paper-${paper.id}`}>
          <div className="flex items-start justify-between gap-4"><div><p className="mono-font text-[10px] uppercase tracking-[.16em] text-muted-foreground">{paper.subjectCode} · {paper.session}</p><h2 className="mt-2 text-base font-semibold">{paper.paperLabel}</h2></div><span className="font-mono text-[10px] text-muted-foreground">{paper.questionCount} practice items</span></div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">{paper.demandSummary}</p>
        </button>)}</div>
      </section>
      {selected && <section className="min-w-0" data-testid={`panel-paper-analysis-${selected.id}`}>
         <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5"><div><p className="mono-font text-[10px] uppercase tracking-[.18em] text-muted-foreground">{selected.subjectCode} · {selected.session}</p><h2 className="mt-2 text-2xl font-semibold">{selected.paperLabel}</h2><p className="mt-2 text-xs text-muted-foreground" data-testid="text-paper-source">{selected.sourceLabel}</p></div><div className="flex gap-2"><a href={selected.paperUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-foreground px-3 py-2 text-xs font-semibold" data-testid={`link-paper-source-${selected.id}`}>Official past papers <ExternalLink size={13} /></a><a href={selected.markSchemeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-semibold text-muted-foreground" data-testid={`link-paper-mark-scheme-${selected.id}`}>Mark schemes <ExternalLink size={13} /></a></div></div>
        {questionsQuery.isLoading && <div className="flex items-center gap-2 border border-border p-8 text-sm text-muted-foreground" data-testid="status-paper-questions-loading"><LoaderCircle className="animate-spin" size={15} /> Loading question analysis</div>}
        {questionsQuery.isError && <PaperError retry={() => questionsQuery.refetch()} />}
        {!questionsQuery.isLoading && !questionsQuery.isError && questions.length === 0 && <div className="border border-dashed border-border p-10 text-center text-sm text-muted-foreground" data-testid="empty-paper-questions">Question analysis is not available for this paper.</div>}
        <div className="space-y-4">{questions.map((question) => <details key={question.id} className="group border border-border bg-card" data-testid={`row-paper-question-${question.id}`}><summary className="flex cursor-pointer list-none items-center gap-4 p-5"><span className="flex h-8 w-8 shrink-0 items-center justify-center border border-border font-mono text-xs">{question.number}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{question.topic}</span><span className="mt-1 block text-xs text-muted-foreground">{question.marks} marks · {question.markSchemeDemand}</span></span><span className="text-xs text-muted-foreground group-open:rotate-90">›</span></summary><div className="space-y-5 border-t border-border px-5 pb-6 pt-5"><p className="text-sm leading-6">{question.questionText}</p><div className="border-l-2 border-foreground pl-4"><p className="mono-font text-[10px] uppercase tracking-[.16em] text-muted-foreground">Mark-scheme demand</p><p className="mt-2 text-sm leading-6">{question.markSchemeDemand}</p></div><div><p className="mono-font mb-3 text-[10px] uppercase tracking-[.16em] text-muted-foreground">Bloom analysis</p><div className="grid gap-2 sm:grid-cols-2">{levels.map((level, index) => { const step = question.bloomSteps.find((item) => item.label.toLowerCase() === level.toLowerCase()) ?? question.bloomSteps[index]; return <div key={level} className="border border-border p-3" data-testid={`bloom-step-${question.id}-${level.toLowerCase()}`}><div className="flex justify-between gap-2"><span className="text-xs font-semibold">{level}</span><span className="font-mono text-[9px] uppercase text-muted-foreground">{step?.level ?? level.toLowerCase()}</span></div><p className="mt-2 text-xs leading-5 text-muted-foreground">{step?.demand ?? 'Identify the knowledge or reasoning this level would require.'}</p>{step?.prompt && <p className="mt-2 text-xs italic leading-5">{step.prompt}</p>}</div>; })}</div></div></div></details>)}</div>
      </section>}
    </div>}
  </div>;
}