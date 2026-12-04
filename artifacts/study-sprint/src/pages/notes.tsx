import { Fragment, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, BrainCircuit, Check, CheckCircle2, ChevronDown, ChevronRight, Circle, ExternalLink, Lightbulb, ListChecks, PenLine, PlayCircle, Search, Sigma, Smile, Youtube } from 'lucide-react';
import { Link, useParams, useSearch } from 'wouter';
import { lectureEmbeds, noteById, notesForSubject, simpleByNoteId, questionsForTopic, subjectById, topicsBySubject, type NoteBlock, type RevisionNote } from '@workspace/study-core';
import { setNoteRead, useStudyProgress } from '@/lib/study-progress';
import { Diagram } from '@/components/diagram';
import { InteractiveBlock } from '@/components/interactive';
import { VideoPlayer } from '@/components/video-player';

export const NOTE_SUBJECTS = ['maths', 'physics', 'chemistry', 'computer-science'] as const;

/** Renders **bold** inside note text. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return <>{parts.map((part, index) => part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : <Fragment key={index}>{part}</Fragment>)}</>;
}

function Block({ block }: { block: NoteBlock }) {
  switch (block.kind) {
    case 'text':
      return <p><Rich text={block.text} /></p>;
    case 'points':
      return <div>{block.title && <h3 className="mb-2 text-base font-semibold">{block.title}</h3>}<ul className="ml-5 list-disc space-y-1.5">{block.items.map((item, i) => <li key={i}><Rich text={item} /></li>)}</ul></div>;
    case 'formula':
      return <div className="note-box note-formula"><div className="note-label"><Sigma size={13} /> {block.title ?? 'Key formulas'}{block.given && <span className="ml-auto rounded-full border border-current px-2 py-0.5 text-[9px]">Given in exam</span>}</div><ul className="space-y-1">{block.items.map((item, i) => <li key={i}><Rich text={item} /></li>)}</ul></div>;
    case 'example':
      return <div className="note-box note-example"><div className="note-label"><PenLine size={13} /> {block.title ?? 'Worked example'}</div><p className="font-medium"><Rich text={block.question} /></p><ol className="ml-5 mt-3 list-decimal space-y-1 text-[0.95rem] text-muted-foreground">{block.steps.map((step, i) => <li key={i}><Rich text={step} /></li>)}</ol><p className="mt-3 font-semibold">Answer: <Rich text={block.answer} /></p></div>;
    case 'tip':
      return <div className="note-box note-tip"><div className="note-label"><Lightbulb size={13} /> Exam tip</div><p><Rich text={block.text} /></p></div>;
    case 'mistake':
      return <div className="note-box note-mistake"><div className="note-label"><AlertTriangle size={13} /> Common mistake</div><p><Rich text={block.text} /></p></div>;
    case 'diagram':
      return <Diagram spec={block.spec} />;
    case 'interactive':
      return <InteractiveBlock widget={block.widget} />;
    case 'table':
      return <div>{block.title && <h3 className="mb-2 text-base font-semibold">{block.title}</h3>}<div className="overflow-x-auto"><table className="note-table"><thead><tr>{block.header.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{block.rows.map((row, r) => <tr key={r}>{row.map((cell, i) => <td key={i}><Rich text={cell} /></td>)}</tr>)}</tbody></table></div></div>;
  }
}

function blockText(block: NoteBlock): string {
  switch (block.kind) {
    case 'text': case 'tip': case 'mistake': return block.text;
    case 'points': case 'formula': return block.items.join(' ');
    case 'example': return `${block.question} ${block.steps.join(' ')} ${block.answer}`;
    case 'table': return block.rows.flat().join(' ');
    case 'diagram': return block.caption ?? '';
    case 'interactive': return block.title ?? '';
  }
}

function SubjectTabs({ active, hrefFor }: { active: string; hrefFor: (id: string) => string }) {
  return <div className="mb-6 flex flex-wrap gap-2" role="tablist">{NOTE_SUBJECTS.map((id) => { const s = subjectById.get(id)!; return <Link key={id} href={hrefFor(id)} role="tab" aria-selected={active === id} data-testid={`tab-subject-${id}`} className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active === id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}>{s.name} <span className="font-mono text-[10px] opacity-70">{s.code}</span></Link>; })}</div>;
}

export function NotesIndexPage() {
  const query = new URLSearchParams(useSearch());
  const subjectId = NOTE_SUBJECTS.includes(query.get('subject') as typeof NOTE_SUBJECTS[number]) ? query.get('subject')! : 'maths';
  const progress = useStudyProgress();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const notes = notesForSubject(subjectId);
  const topics = topicsBySubject(subjectId).map((topic) => ({ topic, notes: notes.filter((note) => note.topicId === topic.id) })).filter((group) => group.notes.length);
  const term = search.trim().toLowerCase();
  const matches = term ? notes.filter((note) => `${note.title} ${note.summary} ${note.blocks.map(blockText).join(' ')}`.toLowerCase().includes(term)) : [];
  const readCount = notes.filter((note) => progress.notesRead[note.id]).length;
  const subject = subjectById.get(subjectId)!;

  return <div className="page-in">
    <header className="mb-8"><p className="mono-font mb-3 text-[10px] uppercase tracking-[.2em] text-muted-foreground">Revision notes</p><h1 className="display-font text-4xl leading-tight tracking-[-.02em] md:text-5xl">Learn it, then test it.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Notes for every topic, set out in syllabus order, with exam tips, common mistakes and worked examples. Everything is readable right here, and each note links to questions on the same topic.</p></header>
    <SubjectTabs active={subjectId} hrefFor={(id) => `/notes?subject=${id}`} />
    <div className="mb-6 grid gap-3 md:grid-cols-[1fr_auto]">
      <label className="relative block"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${subject.name} notes, e.g. "surds" or "bounds"`} className="glass-input pl-11" data-testid="input-notes-search" /></label>
      <div className="glass-card flex items-center gap-4 px-5 py-3" data-testid="status-notes-progress"><ListChecks size={18} className="text-primary" /><div><p className="text-sm font-semibold">{readCount} of {notes.length} read</p><div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${notes.length ? (readCount / notes.length) * 100 : 0}%` }} /></div></div></div>
    </div>
    {term ? <div className="glass-card divide-y divide-border overflow-hidden" data-testid="list-notes-search">{matches.map((note) => <NoteRow key={note.id} note={note} read={Boolean(progress.notesRead[note.id])} />)}{matches.length === 0 && <p className="p-6 text-sm text-muted-foreground">No notes match “{search}”.</p>}</div>
      : <div className="space-y-3" data-testid="list-note-topics">{topics.map(({ topic, notes: topicNotes }, index) => {
        const done = topicNotes.filter((note) => progress.notesRead[note.id]).length;
        const isOpen = open[topic.id] ?? index === 0;
        const questionCount = questionsForTopic(subjectId, topic.id).length;
        return <section key={topic.id} className="glass-card overflow-hidden" data-testid={`section-topic-${topic.id}`}>
          <button onClick={() => setOpen((s) => ({ ...s, [topic.id]: !isOpen }))} className="flex w-full items-center gap-4 px-5 py-4 text-left" aria-expanded={isOpen}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-sm font-semibold text-accent-foreground">{index + 1}</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{topic.name}</span><span className="text-xs text-muted-foreground">{done}/{topicNotes.length} notes read{questionCount ? ` · ${questionCount} questions` : ''}</span></span>
            {done === topicNotes.length && <CheckCircle2 size={18} className="text-primary" />}
            <ChevronDown size={18} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
          {isOpen && <div className="divide-y divide-border border-t border-border">{topicNotes.map((note) => <NoteRow key={note.id} note={note} read={Boolean(progress.notesRead[note.id])} />)}</div>}
        </section>;
      })}</div>}
  </div>;
}

function NoteRow({ note, read }: { note: RevisionNote; read: boolean }) {
  return <Link href={`/notes/${note.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/60" data-testid={`link-note-${note.id}`}>
    {read ? <CheckCircle2 size={17} className="shrink-0 text-primary" /> : <Circle size={17} className="shrink-0 text-muted-foreground/50" />}
    <span className="w-14 shrink-0 font-mono text-xs text-muted-foreground">{note.ref}</span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{note.title}</span><span className="block truncate text-xs text-muted-foreground">{note.summary}</span></span>
    <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
  </Link>;
}

export function NotePage() {
  const { noteId = '' } = useParams<{ noteId: string }>();
  const note = noteById.get(noteId);
  const simple = simpleByNoteId.get(noteId);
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

  return <div className="page-in grid gap-8 lg:grid-cols-[250px_1fr]">
    <aside className="hidden lg:block"><div className="sticky top-24"><Link href={`/notes?subject=${subject.id}`} className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> {subject.name} notes</Link><p className="mono-font mb-2 text-[10px] uppercase tracking-[.16em] text-muted-foreground">{topic.name}</p><nav className="space-y-0.5">{inTopic.map((n) => <Link key={n.id} href={`/notes/${n.id}`} className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${n.id === note.id ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>{progress.notesRead[n.id] ? <Check size={14} className="mt-1 shrink-0 text-primary" /> : <span className="mt-1 w-3.5 shrink-0" />}<span><span className="font-mono text-[10px]">{n.ref}</span> {n.title}</span></Link>)}</nav></div></aside>
    <article className="min-w-0 max-w-3xl" data-testid={`article-note-${note.id}`}>
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"><Link href="/notes" className="hover:text-foreground">Revision notes</Link><ChevronRight size={12} /><Link href={`/notes?subject=${subject.id}`} className="hover:text-foreground">{subject.name} {subject.code}</Link><ChevronRight size={12} /><span>{topic.name}</span></nav>
      <p className="mono-font text-[10px] uppercase tracking-[.18em] text-primary">Syllabus {note.ref}</p>
      <h1 className="display-font mt-2 text-3xl leading-tight tracking-[-.02em] md:text-4xl">{note.title}</h1>
      <p className="mt-3 text-muted-foreground">{note.summary}</p>
      {simple && <section className="note-box note-simple mt-8" data-testid="section-explained-simply"><div className="note-label"><Smile size={13} /> Explained simply</div><div className="space-y-3 text-[1.02rem] leading-relaxed">{simple.paragraphs.map((para, i) => <p key={i}><Rich text={para} /></p>)}</div></section>}
      {(embeds.length > 0 || (simple && simple.videos.length > 0)) && <section className="mt-5 glass-card p-5" data-testid="section-videos">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><PlayCircle size={16} className="text-primary" /> Watch the lesson</p>
        {embeds.length > 0 && <VideoPlayer videos={embeds} channel="Zainematics" />}
        {simple && simple.videos.length > 0 && <details className={embeds.length ? 'mt-4' : ''} open={embeds.length === 0}><summary className="cursor-pointer text-xs font-semibold text-muted-foreground">{embeds.length ? 'More teachers on YouTube' : 'Lessons on YouTube'}</summary><ul className="mt-2 space-y-2">{simple.videos.map((video, i) => <li key={i}><a href={video.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-muted" data-testid={`link-video-${i}`}><Youtube size={16} className="shrink-0 text-red-600" /><span className="min-w-0 flex-1"><span className="block font-semibold">{video.channel}</span><span className="block truncate text-xs text-muted-foreground">{video.kind === 'page' ? video.label : `Search YouTube: ${video.label.slice(video.channel.length + 2)}`}</span></span><ExternalLink size={14} className="shrink-0 text-muted-foreground" /></a></li>)}</ul></details>}
      </section>}
      <h2 className="mt-10 text-lg font-semibold">Exam-level notes</h2>
      <div className="note-body mt-4 space-y-5">{note.blocks.map((block, i) => <Block key={i} block={block} />)}</div>
      <div className="mt-10 glass-card p-5 md:p-6" data-testid="section-note-actions">
        <button onClick={() => setNoteRead(note.id, !isRead)} data-testid="button-mark-read" className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold sm:w-auto ${isRead ? 'border-primary bg-accent text-accent-foreground' : 'border-primary bg-primary text-primary-foreground'}`}>{isRead ? <><CheckCircle2 size={16} /> Read — tap to undo</> : <><Check size={16} /> Mark as read</>}</button>
        {(questionCount > 0 || hasFlashcards) && <div className="mt-5 border-t border-border pt-5"><p className="mb-3 text-sm font-semibold">Now test yourself on {topic.name.toLowerCase()}</p><div className="flex flex-wrap gap-2">
          {questionCount > 0 && <Link href={`/questions?topic=${note.subjectId}.${note.topicId}`} className="glass-button" data-testid="link-note-questions"><PenLine size={15} /> {questionCount} exam-style questions</Link>}
          {hasFlashcards && <Link href={`/review?subject=${note.subjectId}&topic=${note.topicId}`} className="glass-button" data-testid="link-note-flashcards"><BrainCircuit size={15} /> Recall flashcards</Link>}
        </div></div>}
      </div>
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
