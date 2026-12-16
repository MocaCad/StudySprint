import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eraser, Hand, Highlighter, Maximize, NotebookPen, Pen, Plus, Redo2, Trash2, Undo2 } from 'lucide-react';
import { isNative } from '@/lib/native';

/**
 * Notebook: handwritten notes for a stylus.
 *
 * Palm rejection: once a stylus has been used, fingers no longer draw (one finger moves the page,
 * two fingers zoom). While the pen is touching or hovering just above the screen, every touch is
 * ignored, and touches with a large contact area (a resting hand) are ignored at any time. If a
 * palm lands a moment before the pen, that stray mark is removed when the pen arrives.
 */

// ───────────────────────────── storage (IndexedDB) ─────────────────────────────

type Tool = 'pen' | 'highlighter' | 'eraser';
type Paper = 'blank' | 'lined' | 'grid' | 'dots';
interface Stroke { tool: 'pen' | 'highlighter'; color: string; size: number; pts: number[] /* x, y, pressure, … */ }
interface Page { id: string; strokes: Stroke[] }
interface Book { id: string; title: string; paper: Paper; pages: Page[]; updatedAt: number }

const DB = 'study-sprint-ink'; const STORE = 'books';
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
  });
}
async function allBooks(): Promise<Book[]> {
  const d = await db();
  return new Promise((resolve) => { const r = d.transaction(STORE).objectStore(STORE).getAll(); r.onsuccess = () => resolve((r.result as Book[]).sort((a, b) => b.updatedAt - a.updatedAt)); r.onerror = () => resolve([]); });
}
async function putBook(b: Book) { const d = await db(); d.transaction(STORE, 'readwrite').objectStore(STORE).put(b); }
async function deleteBook(id: string) { const d = await db(); d.transaction(STORE, 'readwrite').objectStore(STORE).delete(id); }
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const newBook = (title = 'My notes', paper: Paper = 'lined'): Book => ({ id: uid(), title, paper, pages: [{ id: uid(), strokes: [] }], updatedAt: Date.now() });

// ───────────────────────────── drawing ─────────────────────────────

const PAGE_W = 1000; const PAGE_H = 1414;
const COLOURS = ['#111827', '#1d4ed8', '#dc2626', '#047857', '#7c3aed', '#ea580c'];
const HIGHLIGHTS = ['#fde047', '#86efac', '#7dd3fc', '#f9a8d4'];
const PALM_SIZE = 38; // CSS px: contact wider than this is a hand, not a fingertip
const PEN_KEY = 'study-sprint:ink-pen-seen';

interface View { s: number; ox: number; oy: number }

function paperPattern(ctx: CanvasRenderingContext2D, paper: Paper) {
  ctx.save();
  if (paper === 'lined') { ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.2; for (let y = 140; y < PAGE_H - 40; y += 44) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(PAGE_W - 40, y); ctx.stroke(); } ctx.strokeStyle = '#fca5a5'; ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(110, PAGE_H); ctx.stroke(); }
  if (paper === 'grid') { ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1; for (let x = 0; x <= PAGE_W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, PAGE_H); ctx.stroke(); } for (let y = 0; y <= PAGE_H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PAGE_W, y); ctx.stroke(); } }
  if (paper === 'dots') { ctx.fillStyle = '#cbd5e1'; for (let x = 40; x < PAGE_W; x += 40) for (let y = 40; y < PAGE_H; y += 40) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}

const widthAt = (s: Stroke, p: number) => (s.tool === 'highlighter' ? s.size * 4 : s.size * (0.35 + Math.min(1, p) * 0.95));

function drawStroke(ctx: CanvasRenderingContext2D, st: Stroke) {
  const p = st.pts; const n = p.length / 3;
  if (!n) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = st.color; ctx.fillStyle = st.color;
  if (st.tool === 'highlighter') {
    ctx.globalAlpha = 0.38; ctx.lineWidth = widthAt(st, 0.5); ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 1; i < n; i++) ctx.lineTo(p[i * 3], p[i * 3 + 1]);
    ctx.stroke(); ctx.restore(); return;
  }
  if (n === 1) { ctx.beginPath(); ctx.arc(p[0], p[1], widthAt(st, p[2]) / 2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
  // smooth: quadratic curves through midpoints, width from pressure per segment
  let mx = p[0], my = p[1];
  for (let i = 1; i < n; i++) {
    const x = p[i * 3], y = p[i * 3 + 1];
    const nx = i < n - 1 ? (x + p[(i + 1) * 3]) / 2 : x; const ny = i < n - 1 ? (y + p[(i + 1) * 3 + 1]) / 2 : y;
    ctx.lineWidth = widthAt(st, p[i * 3 + 2]);
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(x, y, nx, ny); ctx.stroke();
    mx = nx; my = ny;
  }
  ctx.restore();
}

function hitStroke(st: Stroke, x: number, y: number, r: number) {
  const p = st.pts; const rr = (r + widthAt(st, 0.6) / 2) ** 2;
  for (let i = 0; i < p.length; i += 3) if ((p[i] - x) ** 2 + (p[i + 1] - y) ** 2 <= rr) return true;
  return false;
}

// ───────────────────────────── page ─────────────────────────────

export function NotebookPage() {
  const [books, setBooks] = useState<Book[] | null>(null);
  const [bookId, setBookId] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState(COLOURS[0]);
  const [hl, setHl] = useState(HIGHLIGHTS[0]);
  const [size, setSize] = useState(3);
  const [finger, setFinger] = useState<'auto' | 'draw' | 'move'>('auto');
  const [penSeen, setPenSeen] = useState(() => { try { return window.localStorage.getItem(PEN_KEY) === '1'; } catch { return false; } });
  const [version, setVersion] = useState(0); // bumps on every change, to redraw and save
  const book = books?.find((b) => b.id === bookId) ?? null;
  const page = book?.pages[Math.min(pageIndex, (book?.pages.length ?? 1) - 1)] ?? null;

  useEffect(() => { void allBooks().then(async (list) => { if (!list.length) { const b = newBook('My notes'); await putBook(b); list = [b]; } setBooks(list); setBookId(list[0].id); }).catch(() => { const b = newBook(); setBooks([b]); setBookId(b.id); }); }, []);

  // autosave
  useEffect(() => {
    if (!book || version === 0) return;
    const t = window.setTimeout(() => { book.updatedAt = Date.now(); void putBook(book); }, 500);
    return () => window.clearTimeout(t);
  }, [version, book]);

  // undo/redo per page: snapshots of the stroke list
  const history = useRef(new Map<string, { undo: Stroke[][]; redo: Stroke[][] }>());
  const hist = (id: string) => { let h = history.current.get(id); if (!h) { h = { undo: [], redo: [] }; history.current.set(id, h); } return h; };
  const commit = useCallback((next: Stroke[]) => {
    if (!page) return;
    const h = hist(page.id); h.undo.push(page.strokes); if (h.undo.length > 60) h.undo.shift(); h.redo = [];
    page.strokes = next; setVersion((v) => v + 1);
  }, [page]);
  const undo = () => { if (!page) return; const h = hist(page.id); const prev = h.undo.pop(); if (!prev) return; h.redo.push(page.strokes); page.strokes = prev; setVersion((v) => v + 1); };
  const redo = () => { if (!page) return; const h = hist(page.id); const nxt = h.redo.pop(); if (!nxt) return; h.undo.push(page.strokes); page.strokes = nxt; setVersion((v) => v + 1); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); } };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });

  const addPage = () => { if (!book) return; book.pages.splice(pageIndex + 1, 0, { id: uid(), strokes: [] }); setPageIndex(pageIndex + 1); setVersion((v) => v + 1); };
  const createBook = async () => { const b = newBook(`Notebook ${(books?.length ?? 0) + 1}`, book?.paper ?? 'lined'); await putBook(b); setBooks([b, ...(books ?? [])]); setBookId(b.id); setPageIndex(0); };
  const removeBook = async () => {
    if (!book || !books) return;
    if (!window.confirm(`Delete "${book.title}" and all its pages?`)) return;
    await deleteBook(book.id);
    let rest = books.filter((b) => b.id !== book.id);
    if (!rest.length) { const b = newBook(); await putBook(b); rest = [b]; }
    setBooks(rest); setBookId(rest[0].id); setPageIndex(0);
  };
  const exportPng = () => {
    if (!page || !book) return;
    const c = document.createElement('canvas'); c.width = PAGE_W * 2; c.height = PAGE_H * 2;
    const ctx = c.getContext('2d')!; ctx.scale(2, 2); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PAGE_W, PAGE_H); paperPattern(ctx, book.paper); page.strokes.forEach((st) => drawStroke(ctx, st));
    c.toBlob((blob) => { if (!blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${book.title.replace(/[^\w -]+/g, '')} page ${pageIndex + 1}.png`; a.click(); window.setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  };

  if (!books || !book || !page) return <div className="glass-card p-10 text-center text-sm text-muted-foreground">Opening your notebook…</div>;

  return <div className="notebook page-in" data-testid="notebook">
    <div className="notebook-bar">
      <div className="flex min-w-0 items-center gap-2">
        <NotebookPen size={18} className="shrink-0 text-primary" />
        <select value={book.id} onChange={(e) => { setBookId(e.target.value); setPageIndex(0); }} className="notebook-select" aria-label="Notebook">{books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}</select>
        <button type="button" onClick={() => { const t = window.prompt('Notebook name', book.title); if (t?.trim()) { book.title = t.trim().slice(0, 60); setVersion((v) => v + 1); } }} className="notebook-btn" title="Rename">Rename</button>
        <button type="button" onClick={createBook} className="notebook-btn" title="New notebook" data-testid="button-new-notebook"><Plus size={16} /></button>
        <button type="button" onClick={removeBook} className="notebook-btn" title="Delete notebook"><Trash2 size={15} /></button>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => setPageIndex(Math.max(0, pageIndex - 1))} disabled={pageIndex === 0} className="notebook-btn" aria-label="Previous page"><ChevronLeft size={17} /></button>
        <span className="tabular-nums text-xs text-muted-foreground" data-testid="notebook-page">Page {pageIndex + 1} / {book.pages.length}</span>
        <button type="button" onClick={() => setPageIndex(Math.min(book.pages.length - 1, pageIndex + 1))} disabled={pageIndex >= book.pages.length - 1} className="notebook-btn" aria-label="Next page"><ChevronRight size={17} /></button>
        <button type="button" onClick={addPage} className="notebook-btn" title="Add page" data-testid="button-add-page"><Plus size={16} /> Page</button>
      </div>
    </div>
    <div className="notebook-tools" role="toolbar" aria-label="Pen tools">
      <div className="notebook-group">
        <button type="button" onClick={() => setTool('pen')} className={`notebook-tool ${tool === 'pen' ? 'is-on' : ''}`} aria-label="Pen" data-testid="tool-pen"><Pen size={18} /></button>
        <button type="button" onClick={() => setTool('highlighter')} className={`notebook-tool ${tool === 'highlighter' ? 'is-on' : ''}`} aria-label="Highlighter" data-testid="tool-highlighter"><Highlighter size={18} /></button>
        <button type="button" onClick={() => setTool('eraser')} className={`notebook-tool ${tool === 'eraser' ? 'is-on' : ''}`} aria-label="Eraser" data-testid="tool-eraser"><Eraser size={18} /></button>
      </div>
      <div className="notebook-group">{(tool === 'highlighter' ? HIGHLIGHTS : COLOURS).map((c) => <button key={c} type="button" onClick={() => (tool === 'highlighter' ? setHl(c) : (setColor(c), tool === 'eraser' && setTool('pen')))} className={`notebook-swatch ${(tool === 'highlighter' ? hl : color) === c ? 'is-on' : ''}`} style={{ background: c }} aria-label={`Colour ${c}`} />)}</div>
      <div className="notebook-group">{[2, 3, 5, 8].map((w) => <button key={w} type="button" onClick={() => setSize(w)} className={`notebook-size ${size === w ? 'is-on' : ''}`} aria-label={`Size ${w}`}><span style={{ width: w * 2 + 2, height: w * 2 + 2 }} /></button>)}</div>
      <div className="notebook-group">
        <button type="button" onClick={undo} className="notebook-tool" aria-label="Undo" data-testid="button-undo"><Undo2 size={18} /></button>
        <button type="button" onClick={redo} className="notebook-tool" aria-label="Redo"><Redo2 size={18} /></button>
      </div>
      <div className="notebook-group">
        <select value={book.paper} onChange={(e) => { book.paper = e.target.value as Paper; setVersion((v) => v + 1); }} className="notebook-select" aria-label="Paper"><option value="lined">Lined</option><option value="grid">Squared</option><option value="dots">Dotted</option><option value="blank">Plain</option></select>
        <select value={finger} onChange={(e) => setFinger(e.target.value as typeof finger)} className="notebook-select" aria-label="What fingers do" data-testid="select-finger"><option value="auto">Fingers: auto</option><option value="draw">Fingers draw</option><option value="move">Fingers only move</option></select>
        {!isNative() && <button type="button" onClick={exportPng} className="notebook-tool" aria-label="Save page as image"><Download size={18} /></button>}
      </div>
    </div>
    <InkCanvas key={page.id} book={book} page={page} tool={tool} color={tool === 'highlighter' ? hl : color} size={size} fingerDraws={finger === 'draw' || (finger === 'auto' && !penSeen)} onPen={() => { if (!penSeen) { setPenSeen(true); try { window.localStorage.setItem(PEN_KEY, '1'); } catch { /* ignore */ } } }} commit={commit} version={version} />
    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Hand size={13} /> {penSeen && finger !== 'draw' ? 'Stylus detected: fingers move and zoom the page, your palm is ignored.' : finger === 'draw' ? 'Fingers draw. Use two fingers to move and zoom.' : 'Draw with a finger or stylus. Once you use a stylus, fingers switch to moving the page and your palm is ignored.'} Saved automatically on this device.</p>
  </div>;
}

function InkCanvas({ book, page, tool, color, size, fingerDraws, onPen, commit, version }: {
  book: Book; page: Page; tool: Tool; color: string; size: number; fingerDraws: boolean; onPen: () => void; commit: (s: Stroke[]) => void; version: number;
}) {
  const wrap = useRef<HTMLDivElement | null>(null);
  const base = useRef<HTMLCanvasElement | null>(null);
  const live = useRef<HTMLCanvasElement | null>(null);
  const [box, setBox] = useState({ w: 800, h: 900 });
  const view = useRef<View>({ s: 1, ox: 0, oy: 0 });
  const fitted = useRef(false);

  useLayoutEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); setBox({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const fit = useCallback(() => { const pad = 16; const s = Math.min((box.w - 2 * pad) / PAGE_W, 3); view.current = { s, ox: (box.w - PAGE_W * s) / 2, oy: pad }; }, [box.w]);

  const redraw = useCallback(() => {
    const c = base.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1; const ctx = c.getContext('2d')!; const { s, ox, oy } = view.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 18 / s; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PAGE_W, PAGE_H); ctx.restore();
    paperPattern(ctx, book.paper);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, PAGE_W, PAGE_H); ctx.clip();
    for (const st of page.strokes) drawStroke(ctx, st);
    ctx.restore();
  }, [book, page]);

  useEffect(() => {
    const dpr = window.devicePixelRatio || 1;
    for (const c of [base.current, live.current]) if (c) { c.width = Math.round(box.w * dpr); c.height = Math.round(box.h * dpr); c.style.width = `${box.w}px`; c.style.height = `${box.h}px`; }
    if (!fitted.current || box.w) { fit(); fitted.current = true; }
    redraw();
  }, [box, fit, redraw]);
  useEffect(() => { redraw(); }, [version, redraw]);

  // ── input ──
  const current = useRef<{ stroke: Stroke | null; pointerId: number; type: string; started: number; erased: boolean; next?: Stroke[] }>({ stroke: null, pointerId: -1, type: '', started: 0, erased: false });
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ d: number; cx: number; cy: number; view: View } | null>(null);
  const penUntil = useRef(0);

  const toPage = (e: PointerEvent | React.PointerEvent) => { const r = base.current!.getBoundingClientRect(); const { s, ox, oy } = view.current; return { x: (e.clientX - r.left - ox) / s, y: (e.clientY - r.top - oy) / s }; };
  const drawLive = () => {
    const c = live.current; if (!c) return; const ctx = c.getContext('2d')!; const dpr = window.devicePixelRatio || 1; const { s, ox, oy } = view.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    const st = current.current.stroke; if (!st) return;
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy); drawStroke(ctx, st);
  };
  const cancelStroke = () => { current.current = { stroke: null, pointerId: -1, type: '', started: 0, erased: false }; drawLive(); };
  const pressure = (e: PointerEvent) => (e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5);

  const startDraw = (e: PointerEvent) => {
    const { x, y } = toPage(e);
    if (tool === 'eraser') { current.current = { stroke: null, pointerId: e.pointerId, type: e.pointerType, started: Date.now(), erased: false, next: page.strokes.filter((st) => !hitStroke(st, x, y, 14)) }; current.current.erased = current.current.next!.length !== page.strokes.length; return; }
    current.current = { stroke: { tool: tool === 'highlighter' ? 'highlighter' : 'pen', color, size, pts: [x, y, pressure(e)] }, pointerId: e.pointerId, type: e.pointerType, started: Date.now(), erased: false };
    drawLive();
  };
  const extend = (e: PointerEvent) => {
    const cur = current.current;
    const events = (e.getCoalescedEvents?.() ?? []).length ? e.getCoalescedEvents() : [e];
    if (tool === 'eraser' && cur.next) {
      for (const ev of events) { const { x, y } = toPage(ev); const before = cur.next.length; cur.next = cur.next.filter((st) => !hitStroke(st, x, y, 14)); if (cur.next.length !== before) cur.erased = true; }
      if (cur.erased) { const keep = page.strokes; page.strokes = cur.next; redraw(); page.strokes = keep; }
      return;
    }
    if (!cur.stroke) return;
    for (const ev of events) { const { x, y } = toPage(ev); const p = cur.stroke.pts; const lx = p[p.length - 3], ly = p[p.length - 2]; if ((x - lx) ** 2 + (y - ly) ** 2 < 0.6) continue; p.push(x, y, pressure(ev)); }
    drawLive();
  };
  const finish = () => {
    const cur = current.current;
    if (tool === 'eraser' && cur.next && cur.erased) commit(cur.next);
    else if (cur.stroke) commit([...page.strokes, cur.stroke]);
    cancelStroke();
  };

  useEffect(() => {
    const el = live.current; if (!el) return;
    const capture = (id: number) => { try { el.setPointerCapture(id); } catch { /* pointer already gone */ } };
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'pen') {
        onPen(); penUntil.current = Infinity;
        // a palm that landed just before the pen: drop its mark
        if (current.current.type === 'touch' && Date.now() - current.current.started < 500) cancelStroke();
        touches.current.clear(); gesture.current = null;
        capture(e.pointerId); startDraw(e); e.preventDefault(); return;
      }
      if (e.pointerType === 'mouse') { if (e.button !== 0) return; capture(e.pointerId); startDraw(e); return; }
      // touch
      if (Date.now() < penUntil.current) return; // the pen is in use: this is a palm
      if (Math.max(e.width || 0, e.height || 0) > PALM_SIZE) return; // too big for a fingertip
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      capture(e.pointerId);
      if (touches.current.size >= 2) {
        if (current.current.type === 'touch') cancelStroke();
        const [a, b] = [...touches.current.values()];
        gesture.current = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, view: { ...view.current } };
      } else if (fingerDraws) startDraw(e);
      else gesture.current = { d: 0, cx: e.clientX, cy: e.clientY, view: { ...view.current } };
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'pen') {
        if (e.buttons === 0) { penUntil.current = Math.max(penUntil.current === Infinity ? 0 : penUntil.current, Date.now() + 700); return; } // hovering
        if (current.current.pointerId === e.pointerId) extend(e);
        return;
      }
      if (current.current.pointerId === e.pointerId && (e.pointerType === 'mouse' || touches.current.size < 2)) { extend(e); return; }
      if (!touches.current.has(e.pointerId)) return;
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = gesture.current; if (!g) return;
      const r = base.current!.getBoundingClientRect();
      if (touches.current.size >= 2 && g.d > 0) {
        const [a, b] = [...touches.current.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y); const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        const s = Math.min(4, Math.max(0.3, g.view.s * (d / g.d)));
        const px = (g.cx - r.left - g.view.ox) / g.view.s, py = (g.cy - r.top - g.view.oy) / g.view.s; // page point under the start centre
        view.current = { s, ox: cx - r.left - px * s, oy: cy - r.top - py * s };
      } else if (touches.current.size === 1) {
        view.current = { ...g.view, ox: g.view.ox + (e.clientX - g.cx), oy: g.view.oy + (e.clientY - g.cy) };
      }
      redraw(); drawLive();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType === 'pen') penUntil.current = Date.now() + 600;
      if (current.current.pointerId === e.pointerId) { if (e.type === 'pointercancel' && e.pointerType === 'touch') cancelStroke(); else finish(); }
      if (touches.current.delete(e.pointerId)) {
        if (touches.current.size === 1) { const [p] = [...touches.current.values()]; gesture.current = fingerDraws ? null : { d: 0, cx: p.x, cy: p.y, view: { ...view.current } }; }
        if (touches.current.size === 0) gesture.current = null;
      }
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); const r = base.current!.getBoundingClientRect(); if (e.ctrlKey) { const s = Math.min(4, Math.max(0.3, view.current.s * (1 - e.deltaY * 0.01))); const px = (e.clientX - r.left - view.current.ox) / view.current.s, py = (e.clientY - r.top - view.current.oy) / view.current.s; view.current = { s, ox: e.clientX - r.left - px * s, oy: e.clientY - r.top - py * s }; } else view.current = { ...view.current, ox: view.current.ox - e.deltaX, oy: view.current.oy - e.deltaY }; redraw(); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); };
  });

  return <div ref={wrap} className="ink-wrap" data-testid="ink-canvas">
    <canvas ref={base} className="ink-canvas" aria-hidden />
    <canvas ref={live} className="ink-canvas is-live" aria-label="Writing area" />
    <button type="button" className="ink-fit" onClick={() => { fit(); redraw(); }} aria-label="Fit page to screen"><Maximize size={16} /></button>
  </div>;
}
