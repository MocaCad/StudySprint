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
/** Writing kept per question for this session, so nothing is lost if the pad is redrawn. */
const saved = new Map<string, { strokes: Stroke[]; text: string }>();
const INK_PREFIX = 'study-sprint:ink:';
function loadInk(key: string) {
  const live = saved.get(key); if (live) return live;
  try { const raw = sessionStorage.getItem(INK_PREFIX + key); if (raw) { const v = JSON.parse(raw) as { strokes: Stroke[]; text: string }; saved.set(key, v); return v; } } catch { /* ignore */ }
  return undefined;
}
/** Mirrors the writing into session storage too, so it survives the app being reloaded in the background. */
function storeInk(key: string, strokes: Stroke[], text: string) {
  saved.set(key, { strokes, text });
  try {
    if (!strokes.length && !text) { sessionStorage.removeItem(INK_PREFIX + key); return; }
    const slim = strokes.map((s) => s.map((q) => ({ x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10, p: Math.round(q.p * 100) / 100 })));
    sessionStorage.setItem(INK_PREFIX + key, JSON.stringify({ strokes: slim, text }));
  } catch { /* storage full: the in-memory copy still holds it */ }
}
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

export function InkPad({ onUse, onText, numeric = false, testId = 'ink-pad', storeKey }: { onUse?: (text: string) => void; onText?: (text: string) => void; numeric?: boolean; testId?: string; storeKey?: string }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const memory = storeKey ? loadInk(storeKey) : undefined;
  const strokes = useRef<Stroke[]>(memory?.strokes ?? []);
  const current = useRef<Stroke | null>(null);
  const lastPen = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const [penSeen, setPenSeen] = useState(penSeenBefore);
  const [tall, setTall] = useState(false);
  const [count, setCount] = useState(strokes.current.length);
  const [text, setText] = useState(memory?.text ?? '');
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => { if (storeKey) storeInk(storeKey, strokes.current, text); onText?.(text); }, [count, text, storeKey]); // eslint-disable-line react-hooks/exhaustive-deps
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

  // Only the pointer that started a stroke may extend or end it: a palm landing or lifting
  // next to the pen used to end the pen's stroke part-way.
  const active = useRef<{ id: number; type: string } | null>(null);
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'pen') { lastPen.current = Date.now(); if (!penSeen) { setPenSeen(true); try { localStorage.setItem(PEN_KEY, '1'); } catch { /* ignore */ } } }
    if (ignore(e) || e.button > 0) return;
    if (active.current && active.current.id !== e.pointerId) {
      if (!(e.pointerType === 'pen' && active.current.type !== 'pen')) return; // keep the stroke in progress
      current.current = null; // a pen arriving mid finger-stroke: the finger was a palm
    }
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    active.current = { id: e.pointerId, type: e.pointerType };
    window.clearTimeout(timer.current);
    current.current = [point(e)]; redraw();
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'pen') lastPen.current = Date.now();
    if (!current.current || active.current?.id !== e.pointerId) return;
    const events = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? [e.nativeEvent];
    const r = e.currentTarget.getBoundingClientRect();
    for (const ev of events.length ? events : [e.nativeEvent]) current.current.push({ x: ev.clientX - r.left, y: ev.clientY - r.top, p: ev.pointerType === 'pen' ? Math.max(0.15, ev.pressure || 0.5) : 0.5 });
    redraw();
  };
  const up = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!current.current || active.current?.id !== e.pointerId) return;
    if (e.type === 'pointerup') { // the lift point finishes the line; its pressure reads 0, so reuse the last one
      const q = point(e); const last = current.current[current.current.length - 1];
      if (Math.hypot(q.x - last.x, q.y - last.y) > 0.5) current.current.push({ ...q, p: last.p });
    }
    active.current = null;
    strokes.current.push(current.current); current.current = null; setCount(strokes.current.length); redraw();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { void read(); }, 1400);
  };
  // A palm resting on the toolbar while writing must not undo or clear anything.
  const palm = (e: React.PointerEvent | React.MouseEvent) => ('pointerType' in e ? e.pointerType === 'touch' : false) && Date.now() - lastPen.current < 900;
  const undo = (e: React.PointerEvent) => { if (palm(e)) return; strokes.current.pop(); setCount(strokes.current.length); redraw(); if (!strokes.current.length) setText(''); };
  const clear = (e: React.PointerEvent) => {
    if (palm(e)) return;
    if (!confirmClear) { setConfirmClear(true); window.setTimeout(() => setConfirmClear(false), 2500); return; }
    strokes.current = []; setCount(0); setText(''); setConfirmClear(false); redraw();
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const answer = numeric ? asAnswer(text) : text;
  return <div className="ink-pad" data-testid={testId}>
    <div className="ink-pad-head">
      <span className="flex items-center gap-1.5 text-xs font-semibold"><PenLine size={14} /> Work it out here{penSeen ? '' : ' (stylus or finger)'}</span>
      <span className="ml-auto flex items-center gap-1">
        <button type="button" onPointerUp={undo} disabled={!count} aria-label="Undo" className="ink-pad-tool"><Undo2 size={15} /></button>
        <button type="button" onPointerUp={clear} disabled={!count} aria-label={confirmClear ? 'Tap again to clear' : 'Clear'} className={`ink-pad-tool ${confirmClear ? 'is-confirm' : ''}`} data-testid={`${testId}-clear`}><Eraser size={15} />{confirmClear && <span className="text-[11px] font-semibold">Tap again to clear</span>}</button>
        <button type="button" onClick={() => setTall((t) => !t)} aria-label={tall ? 'Smaller' : 'Bigger'} className="ink-pad-tool">{tall ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
      </span>
    </div>
    <canvas ref={canvas} className={`ink-pad-canvas ${tall ? 'is-tall' : ''}`} style={{ touchAction: 'none' }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()} data-testid={`${testId}-canvas`} aria-label="Writing area" />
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
  if (open) return <InkPad testId={testId} storeKey={testId} />;
  return <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary" data-testid={`${testId}-open`}><PenLine size={13} /> Work it out by hand</button>;
}
