import { useEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { ArrowLeft, CheckCircle2, FilePlus2, FileText, Loader2, Lock, RotateCcw, Trash2, Upload } from 'lucide-react';
import { Link, useLocation, useParams } from 'wouter';
import { openPdf, scanPaper } from '@/lib/pdf';
import { attachMarkScheme, deletePaper, getPaperFile, pageLabel, paperScoreId, savePaper, usePapers, type PaperRecord } from '@/lib/paper-store';
import { clearScores, partKey, setPartScore, useStudyProgress, type StudyProgress } from '@/lib/study-progress';

const sizeLabel = (bytes: number) => (bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`);
const paperTotal = (paper: PaperRecord) => paper.pageMarks.reduce((a, b) => a + b, 0);

function paperScore(paper: PaperRecord, progress: StudyProgress) {
  let scored = 0;
  let marked = 0;
  paper.pageMarks.forEach((max, i) => {
    const value = progress.partScores[partKey(paperScoreId(paper.id), pageLabel(i + 1))];
    if (max > 0 && value !== undefined) {
      scored += value;
      marked += max;
    }
  });
  return { scored, marked };
}

function titleFromFile(name: string) {
  return name.replace(/\.pdf$/i, '').replace(/^[0-9a-f]{8}-/, '').replace(/[_]+/g, ' ').trim() || 'Untitled paper';
}

export function PapersPage() {
  const { papers, loaded } = usePapers();
  const progress = useStudyProgress();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const supported = typeof indexedDB !== 'undefined';

  async function addFiles(files: FileList | null) {
    if (!files) return;
    setError(null);
    for (const file of Array.from(files)) {
      if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
        setError(`${file.name} is not a PDF.`);
        continue;
      }
      setBusy(`Reading ${file.name}…`);
      try {
        const scan = await scanPaper(file);
        const title = scan.code ? `${scan.code}${scan.session ? ` · ${scan.session}` : ''}` : titleFromFile(file.name);
        await savePaper({ id: crypto.randomUUID(), title, code: scan.code, session: scan.session, pageCount: scan.pageCount, pageMarks: scan.pageMarks, statedTotal: scan.statedTotal, fileName: file.name, size: file.size, addedAt: new Date().toISOString() }, file);
      } catch {
        setError(`Couldn't read ${file.name}. Is it a normal (not password-protected) PDF?`);
      }
    }
    setBusy(null);
    if (input.current) input.current.value = '';
  }

  return <div className="page-in space-y-6">
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div><p className="mono-font text-[10px] uppercase tracking-[.18em] text-primary">Private to this device</p><h1 className="display-font mt-2 text-3xl tracking-[-.02em] md:text-4xl">My papers</h1><p className="mt-2 max-w-2xl text-muted-foreground">Add exam papers as PDFs and work through them here. Mark yourself page by page and keep your score. Nothing is uploaded.</p></div>
      <div><input ref={input} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(e) => void addFiles(e.target.files)} data-testid="input-paper-file" /><button className="glass-button" disabled={!supported || Boolean(busy)} onClick={() => input.current?.click()} data-testid="button-add-paper">{busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Add paper (PDF)</button></div>
    </header>
    <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm"><Lock size={16} className="mt-0.5 shrink-0 text-primary" /><p>Papers you add are saved <b>only on this device</b>, inside this browser. They are not uploaded and not part of the public website. Add them again on another device if you need them there.</p></div>
    {busy && <p className="text-sm text-muted-foreground" data-testid="text-paper-busy">{busy}</p>}
    {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
    {!supported && <p className="text-sm font-semibold text-destructive">This browser can't store files. Try Chrome or Edge.</p>}
    {loaded && papers.length === 0 && <div className="glass-card p-10 text-center"><FileText size={28} className="mx-auto text-muted-foreground" /><p className="mt-3 font-semibold">No papers yet</p><p className="mt-1 text-sm text-muted-foreground">Tap "Add paper" and pick a question paper PDF. You can attach its mark scheme afterwards.</p></div>}
    <div className="grid gap-4 md:grid-cols-2">
      {papers.map((paper) => {
        const total = paperTotal(paper);
        const { scored, marked } = paperScore(paper, progress);
        return <div key={paper.id} className="glass-card p-5" data-testid={`card-paper-${paper.id}`}>
          <p className="font-semibold">{paper.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{paper.pageCount} pages · {total || paper.statedTotal || '?'} marks · {sizeLabel(paper.size)}{paper.markScheme ? ' · mark scheme added' : ''}</p>
          {marked > 0 && <div className="mt-3"><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${(marked / Math.max(total, 1)) * 100}%` }} /></div><p className="mt-1.5 text-xs text-muted-foreground">Marked {marked}/{total} · scored <b className="text-foreground">{scored}/{marked}</b> ({Math.round((scored / marked) * 100)}%)</p></div>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/papers/${paper.id}`} className="glass-button" data-testid={`link-open-paper-${paper.id}`}><FileText size={15} /> Open</Link>
            <MarkSchemeButton paper={paper} />
            <button className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-destructive" onClick={() => { if (window.confirm(`Remove ${paper.title} from this device? Your marks for it are removed too.`)) { clearScores([paperScoreId(paper.id)]); void deletePaper(paper.id); } }} data-testid={`button-delete-paper-${paper.id}`}><Trash2 size={14} /> Remove</button>
          </div>
        </div>;
      })}
    </div>
  </div>;
}

function MarkSchemeButton({ paper }: { paper: PaperRecord }) {
  const input = useRef<HTMLInputElement>(null);
  return <><input ref={input} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) void attachMarkScheme(paper.id, file); }} data-testid={`input-markscheme-${paper.id}`} /><button className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm hover:bg-muted" onClick={() => input.current?.click()}><FilePlus2 size={14} /> {paper.markScheme ? 'Replace mark scheme' : 'Add mark scheme'}</button></>;
}

export function PaperViewerPage() {
  const { paperId = '' } = useParams<{ paperId: string }>();
  const { papers, loaded } = usePapers();
  const paper = papers.find((p) => p.id === paperId);
  const progress = useStudyProgress();
  const [, navigate] = useLocation();
  const [view, setView] = useState<'paper' | 'markScheme'>('paper');
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let opened: PDFDocumentProxy | null = null;
    setDoc(null);
    setFailed(false);
    if (!paper) return;
    getPaperFile(paper.id, view).then((blob) => (blob ? openPdf(blob) : null)).then((loadedDoc) => {
      opened = loadedDoc;
      if (!cancelled) setDoc(loadedDoc);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; void opened?.destroy(); };
  }, [paper?.id, view]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!paper) return <div className="glass-card p-10 text-center"><p className="text-sm text-muted-foreground">This paper isn't on this device.</p><Link href="/papers" className="glass-button mt-6">My papers</Link></div>;

  const total = paperTotal(paper);
  const { scored, marked } = paperScore(paper, progress);
  const scoreId = paperScoreId(paper.id);

  return <div className="page-in">
    <div className="sticky top-[72px] z-20 -mx-4 mb-5 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => navigate('/papers')} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={15} /> My papers</button>
        <p className="min-w-0 flex-1 truncate font-semibold" data-testid="text-paper-title">{paper.title}</p>
        {paper.markScheme && <div className="flex rounded-xl border border-border p-0.5 text-sm">{(['paper', 'markScheme'] as const).map((v) => <button key={v} onClick={() => setView(v)} className={`rounded-lg px-3 py-1.5 ${view === v ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`} data-testid={`button-view-${v}`}>{v === 'paper' ? 'Question paper' : 'Mark scheme'}</button>)}</div>}
        <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground" data-testid="text-paper-score">{scored}/{marked || 0}{marked > 0 ? ` · ${Math.round((scored / marked) * 100)}%` : ''} <span className="font-normal text-muted-foreground">of {total}</span></span>
        {marked > 0 && <button onClick={() => { if (window.confirm('Clear all your marks for this paper?')) clearScores([scoreId]); }} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><RotateCcw size={13} /> Reset</button>}
      </div>
      {!paper.markScheme && <p className="mt-2 text-xs text-muted-foreground">Tip: add the mark scheme from My papers to flip between the paper and the answers here.</p>}
    </div>
    {failed && <p className="text-sm font-semibold text-destructive">Couldn't open this file.</p>}
    {!doc && !failed && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={15} className="animate-spin" /> Opening…</p>}
    {doc && <div className="mx-auto max-w-4xl space-y-6">{Array.from({ length: doc.numPages }, (_, i) => {
      const pageNo = i + 1;
      const max = view === 'paper' ? paper.pageMarks[i] ?? 0 : 0;
      const value = progress.partScores[partKey(scoreId, pageLabel(pageNo))];
      return <section key={`${view}-${pageNo}`} className="glass-card overflow-hidden" data-testid={`paper-page-${pageNo}`}>
        <PdfPage doc={doc} pageNo={pageNo} />
        {max > 0 && <div className="flex flex-wrap items-center gap-2 border-t border-border p-3 text-sm">
          <span className="mr-1 font-semibold">Page {pageNo} · {max} mark{max === 1 ? '' : 's'}</span>
          {Array.from({ length: max + 1 }, (_, score) => <button key={score} onClick={() => setPartScore(scoreId, pageLabel(pageNo), value === score ? null : score)} className={`h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold ${value === score ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'}`} data-testid={`button-page-${pageNo}-score-${score}`}>{score}</button>)}
          {value !== undefined && <CheckCircle2 size={16} className="text-primary" />}
        </div>}
      </section>;
    })}</div>}
  </div>;
}

/** Renders one PDF page to a canvas when it scrolls near the screen. */
function PdfPage({ doc, pageNo }: { doc: PDFDocumentProxy; pageNo: number }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(pageNo <= 2);
  const [ratio, setRatio] = useState(1.414);

  useEffect(() => {
    const element = holder.current;
    if (!element || visible) return;
    const observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) setVisible(true); }, { rootMargin: '800px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    void doc.getPage(pageNo).then((page) => {
      if (cancelled || !canvas.current || !holder.current) return;
      const base = page.getViewport({ scale: 1 });
      setRatio(base.height / base.width);
      const width = holder.current.clientWidth || 800;
      const scale = (width / base.width) * Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale });
      const context = canvas.current.getContext('2d');
      if (!context) return;
      canvas.current.width = viewport.width;
      canvas.current.height = viewport.height;
      task = page.render({ canvasContext: context, viewport });
      task.promise.catch(() => undefined);
    });
    return () => { cancelled = true; task?.cancel(); };
  }, [doc, pageNo, visible]);

  const style = useMemo(() => ({ aspectRatio: `1 / ${ratio}` }), [ratio]);
  return <div ref={holder} className="w-full bg-white" style={style}><canvas ref={canvas} className="block h-full w-full" aria-label={`Page ${pageNo}`} /></div>;
}
