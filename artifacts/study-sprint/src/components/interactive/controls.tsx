import type { ReactNode } from 'react';

export const INK = 'hsl(var(--foreground))';
export const SOFT = 'hsl(var(--muted-foreground))';
export const ACCENT = 'hsl(var(--primary))';
export const FILL = 'hsl(var(--primary) / 0.14)';
export const WARM = 'hsl(24 90% 50%)';
export const GRID = 'hsl(var(--border))';

export const round = (n: number, dp = 2) => (Number.isFinite(n) ? +n.toFixed(dp) : NaN);
export const deg = (rad: number) => (rad * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;

export function Slider({ label, value, min, max, step = 1, unit = '', onChange, testId }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; testId?: string }) {
  return <label className="block text-xs">
    <span className="mb-1 flex justify-between font-medium"><span>{label}</span><span className="font-mono text-primary">{value}{unit}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))]" data-testid={testId} />
  </label>;
}

export function Choice<T extends string>({ value, options, onChange }: { value: T; options: { value: NoInfer<T>; label: string }[]; onChange: (v: NoInfer<T>) => void }) {
  return <div className="flex flex-wrap gap-1.5">{options.map((o) => <button key={o.value} type="button" onClick={() => onChange(o.value)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${value === o.value ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'}`}>{o.label}</button>)}</div>;
}

export function Readouts({ items }: { items: [string, ReactNode][] }) {
  return <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">{items.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[11px] text-muted-foreground">{k}</dt><dd className="break-words font-mono font-semibold">{v}</dd></div>)}</dl>;
}

export function WidgetFrame({ title, children, controls, readouts, footer }: { title: string; children: ReactNode; controls?: ReactNode; readouts?: ReactNode; footer?: ReactNode }) {
  return <section className="note-box note-interactive" data-testid="interactive-widget">
    <div className="note-label">Try it · {title}</div>
    <div className="grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start">
      <div className="rounded-xl border border-border bg-card p-2">{children}</div>
      <div className="space-y-3">{controls}{readouts}</div>
    </div>
    {footer && <p className="mt-3 text-xs text-muted-foreground">{footer}</p>}
  </section>;
}

/** Simple maths-coordinate plane: returns a mapper and the grid/axes. */
export function usePlane(x0: number, x1: number, y0: number, y1: number, W = 320, H = 260) {
  const pad = 22;
  const sx = (W - 2 * pad) / (x1 - x0); const sy = (H - 2 * pad) / (y1 - y0);
  const map = (x: number, y: number): [number, number] => [pad + (x - x0) * sx, pad + (y1 - y) * sy];
  const grid: ReactNode[] = [];
  for (let x = Math.ceil(x0); x <= x1; x += 1) { const [px] = map(x, 0); grid.push(<line key={`gx${x}`} x1={px} y1={pad} x2={px} y2={H - pad} stroke={GRID} strokeWidth={x === 0 ? 0 : 0.8} />); }
  for (let y = Math.ceil(y0); y <= y1; y += 1) { const [, py] = map(0, y); grid.push(<line key={`gy${y}`} x1={pad} y1={py} x2={W - pad} y2={py} stroke={GRID} strokeWidth={y === 0 ? 0 : 0.8} />); }
  const [ox, oy] = map(Math.max(x0, Math.min(0, x1)), Math.max(y0, Math.min(0, y1)));
  grid.push(<line key="ax" x1={pad} y1={oy} x2={W - pad} y2={oy} stroke={INK} strokeWidth={1.3} />, <line key="ay" x1={ox} y1={pad} x2={ox} y2={H - pad} stroke={INK} strokeWidth={1.3} />);
  grid.push(<text key="lx" x={W - pad + 4} y={oy + 4} fontSize={11} fill={SOFT}>x</text>, <text key="ly" x={ox + 4} y={pad - 6} fontSize={11} fill={SOFT}>y</text>);
  return { map, grid, W, H, sx, sy, pad };
}

export const path = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
