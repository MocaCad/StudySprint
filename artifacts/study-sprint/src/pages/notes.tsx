import { Fragment, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import katex from 'katex';
import { plainToLatex } from '@/lib/math';
import { AlertTriangle, ArrowLeft, Maximize2, Quote, Route, ArrowRight, BookOpen, BrainCircuit, Check, CheckCircle2, ChevronDown, ChevronRight, Circle, ExternalLink, Languages, Lightbulb, ListChecks, PenLine, PlayCircle, Search, Sigma, Smile, X, Youtube } from 'lucide-react';
import { Link, useParams, useSearch } from 'wouter';
import { lectureEmbeds, noteById, notesForSubject, simpleByNoteId, questionsForTopic, subjectById, topicsBySubject, type NoteBlock, type RevisionNote } from '@workspace/study-core';
import { setNoteRead, useStudyProgress } from '@/lib/study-progress';
import { Diagram } from '@/components/diagram';
import { InteractiveBlock } from '@/components/interactive';
import { VideoPlayer } from '@/components/video-player';
import { LearnWithAI } from '@/components/ai-prompts';

export const NOTE_SUBJECTS = ['maths', 'physics', 'chemistry', 'computer-science', 'english', 'urdu'] as const;

const SEARCH_EXAMPLES: Record<string, string> = {
  maths: '"surds" or "bounds"',
  physics: '"half-life" or "refraction"',
  chemistry: '"electrolysis" or "titration"',
  'computer-science': '"bubble sort" or "parity"',
  english: '"summary" or "speech"',
  urdu: '"translation" or "محاورے"',
};

const ARABIC = '\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF';
/** A run of Urdu (Arabic-script) text, allowing spaces and Urdu punctuation inside it. */
const URDU_RUN = new RegExp(`([${ARABIC}](?:[${ARABIC}\\s/…’‘]*[${ARABIC}])?)`, 'g');

/** Wraps Urdu runs in <bdi> so they keep their own right-to-left order inside English sentences. */
function WithUrdu({ text }: { text: string }) {
  if (!/[\u0600-\u06FF]/.test(text)) return <>{text}</>;
  return <>{text.split(URDU_RUN).map((part, i) => i % 2 ? <bdi key={i} lang="ur" className="urdu-text">{part}</bdi> : <Fragment key={i}>{part}</Fragment>)}</>;
}

const mathCache = new Map<string, string>();
/** Typesets a ⟦…⟧ maths span with KaTeX (see lib/math.ts for the notation). */
export function MathSpan({ src }: { src: string }) {
  let html = mathCache.get(src);
  if (html === undefined) {
    try { html = katex.renderToString(plainToLatex(src), { throwOnError: false, strict: false }); } catch { html = ''; }
    mathCache.set(src, html);
  }
  return html ? <span className="math" dangerouslySetInnerHTML={{ __html: html }} /> : <>{src}</>;
}

/** Text with ⟦maths⟧ spans and Urdu runs. */
function Inline({ text }: { text: string }) {
  if (!text.includes('⟦')) return <WithUrdu text={text} />;
  return <>{text.split(/(⟦[^⟧]*⟧)/g).map((part, i) => part.startsWith('⟦') && part.endsWith('⟧') ? <MathSpan key={i} src={part.slice(1, -1)} /> : <WithUrdu key={i} text={part} />)}</>;
}

/** Renders **bold**, ⟦maths⟧ and Urdu inside note and question text. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return <>{parts.map((part, index) => part.startsWith('**') && part.endsWith('**') ? <strong key={index}><Inline text={part.slice(2, -2)} /></strong> : <Inline key={index} text={part} />)}</>;
}

const MATH_ONLY = /^⟦[^⟧]*⟧[.,;]?$/;

/**
 * Step-by-step working, set out like the formula box: one line per step, with lines that are
 * pure maths shown at display size and without a trailing full stop (as in a mark scheme).
 */
export function Working({ steps, answer }: { steps: string[]; answer?: string }) {
  return <div className="working" data-testid="working">
    {steps.map((step, i) => {
      const mathOnly = MATH_ONLY.test(step.trim());
      return <div key={i} className={`working-line${mathOnly ? ' is-math' : ''}`}><Rich text={mathOnly ? step.trim().replace(/[.,;]$/, '') : step} /></div>;
    })}
    {answer !== undefined && <div className="working-answer"><span className="working-answer-label">Answer</span><span className="working-answer-value"><bdi><Rich text={answer} /></bdi></span></div>}
  </div>;
}

/** Plain-text version of content (maths marks removed), for search and previews. */
export const plainText = (value: string) => value.replace(/[⟦⟧]/g, '').replace(/\*\*/g, '');

function Block({ block }: { block: NoteBlock }) {
  switch (block.kind) {
    case 'text':
      return <p><Rich text={block.text} /></p>;
    case 'points':
      return <div>{block.title && <h3 className="mb-2 text-base font-semibold"><Rich text={block.title} /></h3>}<ul className="ml-5 list-disc space-y-1.5">{block.items.map((item, i) => <li key={i}><Rich text={item} /></li>)}</ul></div>;
    case 'formula':
      return <div className="note-box note-formula"><div className="note-label"><Sigma size={13} /> {block.title ?? 'Key formulas'}{block.given && <span className="ml-auto rounded-full border border-current px-2 py-0.5 text-[9px]">Given in exam</span>}</div><ul className="space-y-1">{block.items.map((item, i) => <li key={i}><Rich text={item} /></li>)}</ul></div>;
    case 'example':
      return <div className="note-box note-example"><div className="note-label"><PenLine size={13} /> {block.title ? <Rich text={block.title} /> : 'Worked example'}</div><p className="font-medium leading-8"><Rich text={block.question} /></p><Working steps={block.steps} answer={block.answer} /></div>;
    case 'tip':
      return <div className="note-box note-tip"><div className="note-label"><Lightbulb size={13} /> Exam tip</div><p><Rich text={block.text} /></p></div>;
    case 'mistake':
      return <div className="note-box note-mistake"><div className="note-label"><AlertTriangle size={13} /> Common mistake</div><p><Rich text={block.text} /></p></div>;
    case 'diagram':
      return <Diagram spec={block.spec} />;
    case 'interactive':
      return <InteractiveBlock widget={block.widget} />;
    case 'image':
      return <NoteFigure block={block} />;
    case 'exam':
      return <div className="note-box note-exam"><div className="note-label"><Quote size={13} /> Exam line</div>{block.cue && <p className="note-exam-cue"><Rich text={block.cue} /></p>}<p className="note-exam-line">“<Rich text={block.text} />”</p></div>;
    case 'flow':
      return <div className="note-box note-flow"><div className="note-label"><Route size={13} /> {block.title ?? 'In arrows'}</div><ul className="space-y-2">{block.items.map((item, i) => <li key={i}>{item.split(/\s*→\s*/).map((step, k) => <Fragment key={k}>{k > 0 && <span className="flow-arrow" aria-label="then">→</span>}<span className="flow-step"><Rich text={step} /></span></Fragment>)}</li>)}</ul></div>;
    case 'table':
      return <div>{block.title && <h3 className="mb-2 text-base font-semibold"><Rich text={block.title} /></h3>}<div className="overflow-x-auto"><table className="note-table"><thead><tr>{block.header.map((h, i) => <th key={i} dir="auto"><Rich text={h} /></th>)}</tr></thead><tbody>{block.rows.map((row, r) => <tr key={r}>{row.map((cell, i) => <td key={i} dir="auto"><Rich text={cell} /></td>)}</tr>)}</tbody></table></div></div>;
  }
}

function blockText(block: NoteBlock): string {
  switch (block.kind) {
    case 'text': case 'tip': case 'mistake': return block.text;
    case 'points': case 'formula': return `${block.title ?? ''} ${block.items.join(' ')}`;
    case 'example': return `${block.question} ${block.steps.join(' ')} ${block.answer}`;
    case 'table': return `${block.title ?? ''} ${block.header.join(' ')} ${block.rows.flat().join(' ')}`;
    case 'diagram': return `${block.caption ?? ''} ${block.spec.kind === 'code' ? block.spec.lines.join(' ') : block.spec.kind === 'table' ? block.spec.rows.flat().join(' ') : ''}`;
    case 'interactive': return block.title ?? '';
    case 'image': return `${block.alt} ${block.caption ?? ''}`;
    case 'exam': return `${block.cue ?? ''} ${block.text}`;
    case 'flow': return `${block.title ?? ''} ${block.items.join(' ')}`;
  }
}

/** A drawn figure. Tap to open it full screen; tap again to zoom in and pan around. */
function NoteFigure({ block }: { block: Extract<NoteBlock, { kind: 'image' }> }) {
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const src = `${import.meta.env.BASE_URL}${block.src}`;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [open]);
  return <figure className="note-figure">
    <button type="button" className="note-figure-open" onClick={() => { setZoomed(false); setOpen(true); }} aria-label={`Enlarge: ${block.alt}`}>
      <img src={src} alt={block.alt} width={block.w} height={block.h} loading="lazy" decoding="async" />
      <span className="note-figure-hint"><Maximize2 size={12} /> Enlarge</span>
    </button>
    {block.caption && <figcaption><Rich text={block.caption} /></figcaption>}
    {open && createPortal(<div className="figure-viewer" role="dialog" aria-modal="true" aria-label={block.alt} onClick={() => setOpen(false)}>
      <button type="button" className="figure-viewer-close" onClick={() => setOpen(false)} aria-label="Close"><X size={20} /></button>
      <div className={`figure-viewer-scroll ${zoomed ? 'is-zoomed' : ''}`} onClick={(e) => e.stopPropagation()}>
        <img src={src} alt={block.alt} width={block.w} height={block.h} onClick={() => setZoomed((z) => !z)} />
      </div>
      <p className="figure-viewer-hint">{zoomed ? 'Drag to move around · tap to fit' : 'Tap the picture to zoom in'}</p>
    </div>, document.body)}
  </figure>;
}

function SubjectTabs({ active, hrefFor }: { active: string; hrefFor: (id: string) => string }) {
  return <div className="mb-6 flex flex-wrap gap-2" role="tablist">{NOTE_SUBJECTS.map((id) => { const s = subjectById.get(id)!; return <Link key={id} href={hrefFor(id)} role="tab" aria-selected={active === id} data-testid={`tab-subject-${id}`} className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active === id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}>{s.name} <span className="font-mono text-[10px] opacity-70">{s.code}</span></Link>; })}</div>;
}

/** Lower-case, strip ** markers, and fold away Urdu/Arabic diacritics so searches are forgiving. */
const normalise = (value: string) => plainText(value).toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '');
const noteText = (note: RevisionNote) => normalise(`${note.title} ${note.summary} ${note.ref} ${note.blocks.map(blockText).join(' ')}`);

interface SearchHit { note: RevisionNote; score: number; snippet?: string }

function searchNotes(notes: RevisionNote[], term: string): SearchHit[] {
  const tokens = normalise(term).split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const hits: SearchHit[] = [];
  for (const note of notes) {
    const body = noteText(note);
    if (!tokens.every((token) => body.includes(token))) continue;
    const title = normalise(note.title);
    const summary = normalise(note.summary);
    const score = tokens.reduce((sum, token) => sum + (title.includes(token) ? 10 : summary.includes(token) ? 4 : 1), 0);
    let snippet: string | undefined;
    if (!tokens.some((token) => title.includes(token) || summary.includes(token))) {
      const raw = plainText(note.blocks.map(blockText).join(' · '));
      const at = normalise(raw).indexOf(tokens[0]);
      if (at >= 0) snippet = `${at > 50 ? '…' : ''}${raw.slice(Math.max(0, at - 50), at + 90).trim()}…`;
    }
    hits.push({ note, score, snippet });
  }
  return hits.sort((a, b) => b.score - a.score);
}

export function NotesIndexPage() {
  const query = new URLSearchParams(useSearch());
  const subjectId = NOTE_SUBJECTS.includes(query.get('subject') as typeof NOTE_SUBJECTS[number]) ? query.get('subject')! : 'maths';
  // Keyed by subject so the search box and open sections reset whenever the tab changes.
  return <NotesIndex key={subjectId} subjectId={subjectId} />;
}

function NotesIndex({ subjectId }: { subjectId: string }) {
  const progress = useStudyProgress();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const notes = notesForSubject(subjectId);
  const topics = topicsBySubject(subjectId).map((topic) => ({ topic, notes: notes.filter((note) => note.topicId === topic.id) })).filter((group) => group.notes.length);
  const term = search.trim();
  const matches = useMemo(() => searchNotes(notes, term), [notes, term]);
  const elsewhere = useMemo(() => term ? NOTE_SUBJECTS.filter((id) => id !== subjectId).flatMap((id) => searchNotes(notesForSubject(id), term)).sort((a, b) => b.score - a.score).slice(0, 6) : [], [subjectId, term]);
  const readCount = notes.filter((note) => progress.notesRead[note.id]).length;
  const subject = subjectById.get(subjectId)!;

  return <div className="page-in">
    <header className="mb-8"><p className="mono-font mb-3 text-[10px] uppercase tracking-[.2em] text-muted-foreground">Revision notes</p><h1 className="display-font text-4xl leading-tight tracking-[-.02em] md:text-5xl">Learn it, then test it.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Notes for every topic, set out in syllabus order, with exam tips, common mistakes and worked examples. Everything is readable right here, and each note links to questions on the same topic.</p></header>
    <SubjectTabs active={subjectId} hrefFor={(id) => `/notes?subject=${id}`} />
    <div className="mb-6 grid gap-3 md:grid-cols-[1fr_auto]">
      <label className="relative block"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setSearch(''); }} placeholder={`Search ${subject.name} notes, e.g. ${SEARCH_EXAMPLES[subjectId] ?? '"key words"'}`} aria-label={`Search ${subject.name} notes`} className="glass-input search-input" data-testid="input-notes-search" />{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground" data-testid="button-clear-search"><X size={15} /></button>}</label>
      <div className="glass-card flex items-center gap-4 px-5 py-3" data-testid="status-notes-progress"><ListChecks size={18} className="text-primary" /><div><p className="text-sm font-semibold">{readCount} of {notes.length} read</p><div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${notes.length ? (readCount / notes.length) * 100 : 0}%` }} /></div></div></div>
    </div>
    {term ? <div className="space-y-6">
        <div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground" data-testid="text-search-count">{matches.length} {subject.name} {matches.length === 1 ? 'note' : 'notes'} match “{term}”</p>
          <div className="glass-card divide-y divide-border overflow-hidden" data-testid="list-notes-search">{matches.map((hit) => <NoteRow key={hit.note.id} note={hit.note} snippet={hit.snippet} read={Boolean(progress.notesRead[hit.note.id])} />)}{matches.length === 0 && <p className="p-6 text-sm text-muted-foreground">Nothing in {subject.name} matches “{term}”.{elsewhere.length ? ' It does appear in other subjects:' : ' Try a shorter or different word.'}</p>}</div>
        </div>
        {elsewhere.length > 0 && <div data-testid="list-notes-search-elsewhere">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">In other subjects</p>
          <div className="glass-card divide-y divide-border overflow-hidden">{elsewhere.map((hit) => <NoteRow key={hit.note.id} note={hit.note} snippet={hit.snippet} read={Boolean(progress.notesRead[hit.note.id])} subjectLabel={subjectById.get(hit.note.subjectId)?.name} />)}</div>
        </div>}
      </div>
      : <div className="space-y-3" data-testid="list-note-topics">{topics.map(({ topic, notes: topicNotes }, index) => {
        const done = topicNotes.filter((note) => progress.notesRead[note.id]).length;
        const isOpen = open[topic.id] ?? index === 0;
        const questionCount = questionsForTopic(subjectId, topic.id).length;
        return <section key={topic.id} className="glass-card overflow-hidden" data-testid={`section-topic-${topic.id}`}>
          <button onClick={() => setOpen((s) => ({ ...s, [topic.id]: !isOpen }))} className="flex w-full items-center gap-4 px-5 py-4 text-left" aria-expanded={isOpen}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-sm font-semibold text-accent-foreground">{index + 1}</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{topic.name}</span><span className="text-xs text-muted-foreground">{done}/{topicNotes.length} {topicNotes.length === 1 ? 'note' : 'notes'} read{questionCount ? ` · ${questionCount} questions` : ''}</span></span>
            {done === topicNotes.length && <CheckCircle2 size={18} className="text-primary" />}
            <ChevronDown size={18} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
          {isOpen && <div className="divide-y divide-border border-t border-border">{topicNotes.map((note) => <NoteRow key={note.id} note={note} read={Boolean(progress.notesRead[note.id])} />)}</div>}
        </section>;
      })}</div>}
  </div>;
}

function NoteRow({ note, read, snippet, subjectLabel }: { note: RevisionNote; read: boolean; snippet?: string; subjectLabel?: string }) {
  return <Link href={`/notes/${note.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/60" data-testid={`link-note-${note.id}`}>
    {read ? <CheckCircle2 size={17} className="shrink-0 text-primary" /> : <Circle size={17} className="shrink-0 text-muted-foreground/50" />}
    <span className="w-14 shrink-0 font-mono text-[11px] leading-tight text-muted-foreground sm:w-20">{note.ref}</span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{subjectLabel && <span className="mr-2 rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">{subjectLabel}</span>}{note.title}</span><span className="block truncate text-xs text-muted-foreground"><Inline text={snippet ?? note.summary} /></span></span>
    <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
  </Link>;
}

export function NotePage() {
  const { noteId = '' } = useParams<{ noteId: string }>();
  const note = noteById.get(noteId);
  const simple = simpleByNoteId.get(noteId);
  // a Paper 4 note's virtual lab goes first: do the experiment, then read
  const lab = note?.blocks.find((b) => b.kind === 'interactive' && b.widget.startsWith('lab-'));
  const embeds = lectureEmbeds[noteId] ?? [];
  const progress = useStudyProgress();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [noteId]);
  const siblings = useMemo(() => (note ? notesForSubject(note.subjectId) : []), [note]);
  if (!note) return <div className="glass-card p-10 text-center"><p className="text-sm text-muted-foreground">That note doesn't exist.</p><Link href="/notes" className="glass-button mt-6">All revision notes</Link></div>;
  const subject = subjectById.get(note.subjectId)!;
  const topic = topicsBySubject(note.subjectId).find((t) => t.id === note.topicId)!;
  const index = siblings.findIndex((n) => n.id === note.id);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];
  const inTopic = siblings.filter((n) => n.topicId === note.topicId);
  const isRead = Boolean(progress.notesRead[note.id]);
  const questionCount = questionsForTopic(note.subjectId, note.topicId).length;
  const hasFlashcards = subject.category === 'conceptual';
  const isLanguage = subject.category === 'language';

  return <div className="note-layout page-in grid gap-8 lg:grid-cols-[250px_1fr]">
    <aside className="note-nav hidden lg:block"><div className="sticky top-24"><Link href={`/notes?subject=${subject.id}`} className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> {subject.name} notes</Link><p className="mono-font mb-2 text-[10px] uppercase tracking-[.16em] text-muted-foreground">{topic.name}</p><nav className="space-y-0.5">{inTopic.map((n) => <Link key={n.id} href={`/notes/${n.id}`} className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${n.id === note.id ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>{progress.notesRead[n.id] ? <Check size={14} className="mt-1 shrink-0 text-primary" /> : <span className="mt-1 w-3.5 shrink-0" />}<span><span className="font-mono text-[10px]">{n.ref}</span> {n.title}</span></Link>)}</nav></div></aside>
    <article className="min-w-0 max-w-3xl" data-testid={`article-note-${note.id}`}>
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"><Link href="/notes" className="hover:text-foreground">Revision notes</Link><ChevronRight size={12} /><Link href={`/notes?subject=${subject.id}`} className="hover:text-foreground">{subject.name} {subject.code}</Link><ChevronRight size={12} /><span>{topic.name}</span></nav>
      <p className="mono-font text-[10px] uppercase tracking-[.18em] text-primary">{isLanguage ? 'In the exam' : 'Syllabus'} {note.ref}</p>
      <h1 className="display-font mt-2 text-3xl leading-tight tracking-[-.02em] md:text-4xl">{note.title}</h1>
      <p className="mt-3 text-muted-foreground"><Rich text={note.summary} /></p>
      {lab && <div className="mt-8" data-testid="section-lab"><Block block={lab} /></div>}
      {simple && <section className="note-box note-simple mt-8" data-testid="section-explained-simply"><div className="note-label"><Smile size={13} /> Explained simply</div><div className="space-y-3 text-[1.02rem] leading-relaxed">{simple.paragraphs.map((para, i) => <p key={i}><Rich text={para} /></p>)}</div></section>}
      {(embeds.length > 0 || (simple && simple.videos.length > 0)) && <section className="mt-5 glass-card p-5" data-testid="section-videos">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><PlayCircle size={16} className="text-primary" /> Watch the lesson</p>
        {embeds.length > 0 && <VideoPlayer key={noteId} videos={embeds} channel="Zainematics" />}
        {simple && simple.videos.length > 0 && <details className={embeds.length ? 'mt-4' : ''} open={embeds.length === 0}><summary className="cursor-pointer text-xs font-semibold text-muted-foreground">{embeds.length ? 'More teachers on YouTube' : 'Lessons on YouTube'}</summary><ul className="mt-2 space-y-2">{simple.videos.map((video, i) => <li key={i}><a href={video.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-muted" data-testid={`link-video-${i}`}><Youtube size={16} className="shrink-0 text-red-600" /><span className="min-w-0 flex-1"><span className="block font-semibold">{video.channel}</span><span className="block truncate text-xs text-muted-foreground">{video.kind === 'page' ? video.label : `Search YouTube: ${video.label.slice(video.channel.length + 2)}`}</span></span><ExternalLink size={14} className="shrink-0 text-muted-foreground" /></a></li>)}</ul></details>}
      </section>}
      <h2 className="mt-10 text-lg font-semibold">Exam-level notes</h2>
      <div className="note-body mt-4 space-y-5">{note.blocks.filter((b) => b !== lab).map((block, i) => <Block key={i} block={block} />)}</div>
      <div className="mt-10 glass-card p-5 md:p-6" data-testid="section-note-actions">
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-accent/60 p-3" data-testid="note-path-next">
          <p className="min-w-0 flex-1 text-sm"><strong>Done reading?</strong> Practise this note now: recall, fill the gaps, fresh questions.</p>
          <Link href={`/lesson?type=stop&subject=${note.subjectId}&topic=${note.topicId}&note=${note.id}`} onClick={() => { if (!isRead) setNoteRead(note.id, true); }} className="lesson-check" data-testid="link-practise-note">Practise this note</Link>
        </div>
        <button onClick={() => setNoteRead(note.id, !isRead)} data-testid="button-mark-read" className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold sm:w-auto ${isRead ? 'border-primary bg-accent text-accent-foreground' : 'border-primary bg-primary text-primary-foreground'}`}>{isRead ? <><CheckCircle2 size={16} /> Read — tap to undo</> : <><Check size={16} /> Mark as read</>}</button>
        {(questionCount > 0 || hasFlashcards || isLanguage) && <div className="mt-5 border-t border-border pt-5"><p className="mb-3 text-sm font-semibold">Now test yourself on {topic.name.toLowerCase()}</p><div className="flex flex-wrap gap-2">
          {questionCount > 0 && <Link href={`/questions?topic=${note.subjectId}.${note.topicId}`} className="glass-button" data-testid="link-note-questions"><PenLine size={15} /> {questionCount} exam-style questions</Link>}
          {hasFlashcards && <Link href={`/lesson?type=cards&subject=${note.subjectId}&topic=${note.topicId}`} className="glass-button" data-testid="link-note-flashcards"><BrainCircuit size={15} /> Recall flashcards</Link>}
          {isLanguage && <Link href={`/language?subject=${note.subjectId}`} className="glass-button" data-testid="link-note-language"><Languages size={15} /> {subject.name} practice</Link>}
        </div></div>}
      </div>
      <div className="mt-6"><LearnWithAI context={{ subject: subject.name, code: subject.code, topic: note.title.toLowerCase() === topic.name.toLowerCase() ? topic.name : `${note.title} (${topic.name})` }} /></div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {prev ? <Link href={`/notes/${prev.id}`} className="glass-card flex items-center gap-3 p-4 text-sm hover:ring-1 hover:ring-primary" data-testid="link-prev-note"><ArrowLeft size={16} className="shrink-0" /><span className="min-w-0"><span className="block text-xs text-muted-foreground">Previous</span><span className="block truncate font-semibold">{prev.ref} {prev.title}</span></span></Link> : <span />}
        {next && <Link href={`/notes/${next.id}`} className="glass-card flex items-center justify-end gap-3 p-4 text-right text-sm hover:ring-1 hover:ring-primary" data-testid="link-next-note"><span className="min-w-0"><span className="block text-xs text-muted-foreground">Next</span><span className="block truncate font-semibold">{next.ref} {next.title}</span></span><ArrowRight size={16} className="shrink-0" /></Link>}
      </div>
    </article>
  </div>;
}

export function NotesShortcut({ children }: { children: ReactNode }) {
  return <Link href="/notes" className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"><BookOpen size={15} /> {children}</Link>;
}
