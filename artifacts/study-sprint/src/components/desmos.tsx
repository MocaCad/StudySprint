import { Calculator, ExternalLink, Maximize2, X } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link } from 'wouter';

export type DesmosTool = 'graphing' | 'scientific';

const TOOLS: { id: DesmosTool; label: string; url: string }[] = [
  { id: 'graphing', label: 'Graphing', url: 'https://www.desmos.com/calculator' },
  { id: 'scientific', label: 'Scientific', url: 'https://www.desmos.com/scientific' },
];

const TOOL_KEY = 'study-sprint:desmos-tool';
const readTool = (): DesmosTool => { try { return localStorage.getItem(TOOL_KEY) === 'scientific' ? 'scientific' : 'graphing'; } catch { return 'graphing'; } };

/** A tiny shared store so the sidebar, header, flashcards and the panel agree on whether Desmos is open. */
let state = { open: false, tool: readTool() as DesmosTool };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export const desmos = {
  subscribe(listener: () => void) { listeners.add(listener); return () => listeners.delete(listener); },
  get: () => state,
  open(tool?: DesmosTool) { state = { open: true, tool: tool ?? state.tool }; emit(); },
  close() { state = { ...state, open: false }; emit(); },
  toggle() { state = { ...state, open: !state.open }; emit(); },
  setTool(tool: DesmosTool) { state = { ...state, tool }; try { localStorage.setItem(TOOL_KEY, tool); } catch { /* storage unavailable */ } emit(); },
};
export const useDesmos = () => useSyncExternalStore(desmos.subscribe, desmos.get, desmos.get);

function ToolTabs({ tool }: { tool: DesmosTool }) {
  return <div className="flex rounded-full border border-border bg-muted/50 p-0.5" role="tablist" aria-label="Desmos calculator">
    {TOOLS.map((t) => <button key={t.id} type="button" role="tab" aria-selected={tool === t.id} onClick={() => desmos.setTool(t.id)} data-testid={`tab-desmos-${t.id}`} className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${tool === t.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>{t.label}</button>)}
  </div>;
}

/** Keeps each calculator mounted once opened, so its work survives switching tabs or closing the panel. */
function Frames({ tool, className }: { tool: DesmosTool; className: string }) {
  const [loaded, setLoaded] = useState<Record<DesmosTool, boolean>>({ graphing: false, scientific: false });
  useEffect(() => { setLoaded((l) => (l[tool] ? l : { ...l, [tool]: true })); }, [tool]);
  return <>{TOOLS.filter((t) => loaded[t.id] || t.id === tool).map((t) => <iframe key={t.id} src={t.url} title={`Desmos ${t.label.toLowerCase()} calculator`} allow="clipboard-read; clipboard-write; fullscreen" className={`${className} ${t.id === tool ? '' : 'hidden'}`} data-testid={`frame-desmos-${t.id}`} />)}</>;
}

/** Right-hand Desmos panel, available on every page. */
export function DesmosPanel() {
  const { open, tool } = useDesmos();
  const [everOpened, setEverOpened] = useState(false);
  useEffect(() => { if (open) setEverOpened(true); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') desmos.close(); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  if (!everOpened) return null;
  const current = TOOLS.find((t) => t.id === tool)!;
  return <aside className={`desmos-panel fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border bg-card shadow-2xl md:w-[var(--desmos-width)] ${open ? '' : 'hidden'}`} aria-label="Desmos" data-testid="panel-desmos">
    <div className="flex items-center gap-2 border-b border-border px-4 py-3">
      <Calculator size={16} className="text-primary" />
      <span className="text-sm font-semibold">Desmos</span>
      <div className="ml-2"><ToolTabs tool={tool} /></div>
      <div className="ml-auto flex items-center gap-1">
        <Link href="/desmos" onClick={() => desmos.close()} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Open full screen" title="Full screen" data-testid="link-desmos-fullscreen"><Maximize2 size={15} /></Link>
        <a href={current.url} target="_blank" rel="noreferrer" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Open on desmos.com" title="Open on desmos.com"><ExternalLink size={15} /></a>
        <button type="button" onClick={() => desmos.close()} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Close Desmos" title="Close (Esc)" data-testid="button-desmos-close"><X size={16} /></button>
      </div>
    </div>
    <div className="relative min-h-0 flex-1"><Frames tool={tool} className="absolute inset-0 h-full w-full border-0" /></div>
  </aside>;
}

/** Full-page Desmos at /desmos. */
export function DesmosPage() {
  const { tool } = useDesmos();
  useEffect(() => { desmos.close(); }, []);
  return <div className="page-in">
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mono-font mb-3 text-[10px] uppercase tracking-[.2em] text-muted-foreground">Calculator</p><h1 className="display-font text-4xl leading-tight tracking-[-.02em]">Desmos</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Graph equations, check intersections and turning points, or use the scientific calculator. It's also in the sidebar, so it can sit next to any note or question.</p></div>
      <ToolTabs tool={tool} />
    </header>
    <div className="glass-card relative h-[calc(100dvh-260px)] min-h-[480px] overflow-hidden"><Frames tool={tool} className="absolute inset-0 h-full w-full border-0" /></div>
  </div>;
}
