import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Eraser, Maximize2, Minimize2, PenLine, ScanText, Undo2, Wand2 } from 'lucide-react';
import { PlaneLoader } from '@/components/mascots';
import { asAnswer, readerWanted, readLines, startReader, useReader } from '@/lib/handwriting';

/**
 * The writing bar under a question: write the working with the stylus (palm rejection on), and
 * the on-device handwriting reader turns it into typed text, which can go straight into the
 * answer box.
 */
type Pt = { x: number; y: number; p: number };
type Stroke = Pt[];

const PEN_KEY = 'study-sprint:pen-seen';
const penSeenBefore = () => { try { return localStorage.getItem(PEN_KEY) === '1'; } catch { return false; } };

/** Group strokes into lines of writing by how they overlap vertically. */
function splitLines(strokes: Stroke[]) {
  const boxes = strokes.filter((s) => s.length).map((s) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const q of s) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
    return { s, x0, y0, x1, y1 };
  }).sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1));
  const lines: { strokes: Stroke[]; x0: number; y0: number; x1: number; y1: number }[] = [];
  for (const b of boxes) {
    const mid = (b.y0 + b.y1) / 2;
    const line = lines.find((l) => mid >= l.y0 - 10 && mid <= l.y1 + 10);
    if (line) { line.strokes.push(b.s); line.x0 = Math.min(line.x0, b.x0); line.y0 = Math.min(line.y0, b.y0); line.x1 = Math.max(line.x1, b.x1); line.y1 = Math.max(line.y1, b.y1); }
    else lines.push({ strokes: [b.s], x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 });
  }
  return lines.sort((a, b) => a.y0 - b.y0);
}

/** Black ink on white, about 64 px tall: what the reader was trained on. */
function lineImage(line: ReturnType<typeof splitLines>[number]): ImageData {
  const h = Math.max(12, line.y1 - line.y0); const w = Math.max(12, line.x1 - line.x0);
  const scale = Math.min(64 / h, 1400 / w, 3);
  const pad = 16;
  const cw = Math.round(w * scale + pad * 2); const ch = Math.round(h * scale + pad * 2);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch);
  g.strokeStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.lineWidth = Math.max(2, 3.2 * Math.min(scale, 1.6));
  for (const s of line.strokes) {
    g.beginPath();
    s.forEach((q, i) => { const x = (q.x - line.x0) * scale + pad; const y = (q.y - line.y0) * scale + pad; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (s.length === 1) g.lineTo((s[0].x - line.x0) * scale + pad + 0.5, (s[0].y - line.y0) * scale + pad);
    g.stroke();
  }
  return g.getImageData(0, 0, cw, ch);
}

export function InkPad({ onUse, numeric = false, testId = 'ink-pad' }: { onUse?: (text: string) => void; numeric?: boolean; testId?: string }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const strokes = useRef<Stroke[]>([]);
  const current = useRef<Stroke | null>(null);
  const lastPen = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const [penSeen, setPenSeen] = useState(penSeenBefore);
  const [tall, setTall] = useState(false);
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const reader = useReader();

  useEffect(() => { if (readerWanted() && reader.status === 'off') startReader(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const redraw = useCallback(() => {
    const c = canvas.current; if (!c) return;
    const g = c.getContext('2d')!; const dpr = window.devicePixelRatio || 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, c.width, c.height);
    g.strokeStyle = getComputedStyle(c).color; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const s of [...strokes.current, ...(current.current ? [current.current] : [])]) {
      for (let i = 1; i < s.length; i++) { g.lineWidth = 1.2 + 2.6 * s[i].p; g.beginPath(); g.moveTo(s[i - 1].x, s[i - 1].y); g.lineTo(s[i].x, s[i].y); g.stroke(); }
      if (s.length === 1) { g.beginPath(); g.arc(s[0].x, s[0].y, 1.6, 0, Math.PI * 2); g.fillStyle = g.strokeStyle; g.fill(); }
    }
  }, []);

  useLayoutEffect(() => {
    const c = canvas.current; if (!c) return;
    const fit = () => { const dpr = window.devicePixelRatio || 1; c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr); redraw(); };
    const ro = new ResizeObserver(fit); ro.observe(c); fit();
    return () => ro.disconnect();
  }, [redraw, tall]);

  const read = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (reader.status !== 'ready' || !strokes.current.length) return;
    setBusy(true); setFailed('');
    try {
      const lines = splitLines(strokes.current).map(lineImage);
      const texts = await readLines(lines, numeric ? 24 : 48);
      setText(texts.filter(Boolean).join(numeric ? ' ' : '\n'));
    } catch (e) { setFailed(String((e as Error).message)); }
    finally { setBusy(false); }
  }, [reader.status, numeric]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pointerType === 'pen' ? Math.max(0.15, e.pressure || 0.5) : 0.5 };
  };
  const ignore = (e: React.PointerEvent) => e.pointerType === 'touch' && (penSeen || e.width > 38 || Date.now() - lastPen.current < 700);

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'pen') { lastPen.current = Date.now(); if (!penSeen) { setPenSeen(true); try { localStorage.setItem(PEN_KEY, '1'); } catch { /* ignore */ } } }
    if (ignore(e) || e.button > 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    window.clearTimeout(timer.current);
    current.current = [point(e)]; redraw();
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'pen') lastPen.current = Date.now();
    if (!current.current || ignore(e)) return;
    const events = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? [e.nativeEvent];
    const r = e.currentTarget.getBoundingClientRect();
    for (const ev of events) current.current.push({ x: ev.clientX - r.left, y: ev.clientY - r.top, p: ev.pointerType === 'pen' ? Math.max(0.15, ev.pressure || 0.5) : 0.5 });
    redraw();
  };
  const up = () => {
    if (!current.current) return;
    strokes.current.push(current.current); current.current = null; setCount(strokes.current.length); redraw();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { void read(); }, 1100);
  };
  const undo = () => { strokes.current.pop(); setCount(strokes.current.length); redraw(); if (!strokes.current.length) setText(''); };
  const clear = () => { strokes.current = []; setCount(0); setText(''); redraw(); };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const answer = numeric ? asAnswer(text) : text;
  return <div className="ink-pad" data-testid={testId}>
    <div className="ink-pad-head">
      <span className="flex items-center gap-1.5 text-xs font-semibold"><PenLine size={14} /> Work it out here{penSeen ? '' : ' (stylus or finger)'}</span>
      <span className="ml-auto flex items-center gap-1">
        <button type="button" onClick={undo} disabled={!count} aria-label="Undo" className="ink-pad-tool"><Undo2 size={15} /></button>
        <button type="button" onClick={clear} disabled={!count} aria-label="Clear" className="ink-pad-tool"><Eraser size={15} /></button>
        <button type="button" onClick={() => setTall((t) => !t)} aria-label={tall ? 'Smaller' : 'Bigger'} className="ink-pad-tool">{tall ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
      </span>
    </div>
    <canvas ref={canvas} className={`ink-pad-canvas ${tall ? 'is-tall' : ''}`} style={{ touchAction: penSeen ? 'pan-y' : 'none' }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={(e) => { if (e.pointerType !== 'pen') up(); }} data-testid={`${testId}-canvas`} aria-label="Writing area" />
    <div className="ink-pad-foot">
      {reader.status === 'off' && <button type="button" onClick={startReader} className="ink-pad-turn-on" data-testid="button-reader-on"><ScanText size={15} /> Turn my writing into text <span className="text-[11px] font-normal opacity-75">(one-time download, about 70 MB, then works offline)</span></button>}
      {reader.status === 'loading' && <PlaneLoader className="!p-1" label={`Getting the handwriting reader ready… ${Math.round(reader.progress * 100)}%`} progress={reader.progress} />}
      {reader.status === 'error' && <p className="text-xs text-rose-600">The handwriting reader couldn't load ({reader.message}). Check the internet connection, then <button type="button" className="underline" onClick={startReader}>try again</button>.</p>}
      {reader.status === 'ready' && <div className="flex flex-wrap items-center gap-2" data-testid="ink-pad-result">
        <span className="text-xs text-muted-foreground">Reads as</span>
        {busy ? <span className="ink-pad-reading"><Wand2 size={13} /> reading…</span>
          : text ? <input value={text} onChange={(e) => setText(e.target.value)} className="ink-pad-text" aria-label="Your writing as text" data-testid="ink-pad-text" />
            : <span className="text-xs text-muted-foreground">{count ? <button type="button" className="underline" onClick={() => void read()}>read it now</button> : 'write something above'}</span>}
        {onUse && text && !busy && <button type="button" onClick={() => onUse(answer)} className="ink-pad-use" data-testid="button-use-writing"><Check size={14} /> Use {numeric && answer !== text ? `“${answer}”` : 'it'} as my answer</button>}
        {failed && <span className="text-xs text-rose-600">{failed}</span>}
      </div>}
    </div>
  </div>;
}

/** A "write it by hand" button that opens the writing bar, for pages with many questions. */
export function InkPadToggle({ testId }: { testId: string }) {
  const [open, setOpen] = useState(false);
  if (open) return <InkPad testId={testId} />;
  return <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary" data-testid={`${testId}-open`}><PenLine size={13} /> Work it out by hand</button>;
}
