import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, FlaskConical, RotateCcw, X } from 'lucide-react';

/**
 * Shared parts for the virtual labs: a frame, buttons, a results table, a live graph that
 * plots readings as crosses with a best-fit line, a reading checker and an animation clock.
 * Every lab is our own simulation, written for Study Sprint and modelled on how the real
 * apparatus behaves (and on what lab simulations such as PhET's let you try).
 */

export const LAB_INK = 'hsl(var(--foreground))';
export const LAB_SOFT = 'hsl(var(--muted-foreground))';
export const LAB_LINE = 'hsl(var(--border))';
export const LAB_ACCENT = 'hsl(var(--primary))';
export const LAB_GLASS = 'hsl(200 60% 70% / .18)';
export const LAB_WATER = 'hsl(205 85% 60% / .35)';

export const rnd = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
export const pickOne = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
export const fix = (x: number, dp: number) => (Number.isFinite(x) ? x.toFixed(dp) : '–');
export const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

export function LabFrame({ title, goal, stage, side, footer, testId = 'lab' }: { title: string; goal?: ReactNode; stage: ReactNode; side?: ReactNode; footer?: ReactNode; testId?: string }) {
  return <section className="lab" data-testid={testId}>
    <div className="lab-head"><FlaskConical size={15} /> Virtual lab · {title}</div>
    {goal && <p className="lab-goal">{goal}</p>}
    <div className="lab-grid">
      <div className="lab-stage">{stage}</div>
      {side && <div className="lab-side">{side}</div>}
    </div>
    {footer && <div className="lab-footer">{footer}</div>}
  </section>;
}

export function LabButton({ onClick, children, kind = 'ghost', disabled = false, testId, active = false }: { onClick: () => void; children: ReactNode; kind?: 'primary' | 'ghost' | 'warn'; disabled?: boolean; testId?: string; active?: boolean }) {
  return <button type="button" onClick={onClick} disabled={disabled} data-testid={testId} className={`lab-btn is-${kind} ${active ? 'is-active' : ''}`}>{children}</button>;
}

export function LabRow({ children }: { children: ReactNode }) { return <div className="flex flex-wrap items-center gap-1.5">{children}</div>; }

export function LabSlider({ label, value, min, max, step = 1, unit = '', onChange, testId, show }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; testId?: string; show?: string }) {
  return <label className="block text-xs">
    <span className="mb-1 flex justify-between font-medium"><span>{label}</span><span className="font-mono text-primary">{show ?? value}{unit}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))]" data-testid={testId} />
  </label>;
}

/** The results table, headed "quantity / unit" the way Paper 4 wants. */
export function DataTable({ head, rows, onClear, highlight }: { head: string[]; rows: (string | number)[][]; onClear?: () => void; highlight?: (row: number) => string | undefined }) {
  return <div className="lab-table">
    <table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.length ? rows.map((r, i) => <tr key={i} className={highlight?.(i) ?? ''}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>) : <tr><td colSpan={head.length} className="text-center text-muted-foreground">No readings yet</td></tr>}</tbody>
    </table>
    {onClear && rows.length > 0 && <button type="button" onClick={onClear} className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground underline"><RotateCcw size={11} /> Clear table</button>}
  </div>;
}

const niceStep = (span: number, n = 5) => { const raw = span / n; const p = 10 ** Math.floor(Math.log10(raw)); const m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };

export interface Series { points: [number, number][]; color?: string; fit?: 'origin' | 'line' | 'none'; curve?: [number, number][]; label?: string; circled?: number[] }

/** Least-squares line (through the origin if asked): returns gradient and intercept. */
export function bestFit(points: [number, number][], throughOrigin = false): { m: number; c: number } | null {
  if (points.length < 2) return null;
  if (throughOrigin) { const sxy = points.reduce((s, [x, y]) => s + x * y, 0); const sxx = points.reduce((s, [x]) => s + x * x, 0); return sxx ? { m: sxy / sxx, c: 0 } : null; }
  const n = points.length; const mx = points.reduce((s, p) => s + p[0], 0) / n; const my = points.reduce((s, p) => s + p[1], 0) / n;
  const sxx = points.reduce((s, [x]) => s + (x - mx) ** 2, 0); if (!sxx) return null;
  const m = points.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / sxx;
  return { m, c: my - m * mx };
}

/** A small live graph: crosses for readings, a best-fit line or a smooth curve, axes with units. */
export function LabGraph({ xLabel, yLabel, series, xMax, yMax, xMin = 0, yMin = 0, width = 300, height = 210, extra }: { xLabel: string; yLabel: string; series: Series[]; xMax?: number; yMax?: number; xMin?: number; yMin?: number; width?: number; height?: number; extra?: (map: (x: number, y: number) => [number, number]) => ReactNode }) {
  const all = series.flatMap((s) => [...s.points, ...(s.curve ?? [])]);
  const X1 = xMax ?? Math.max(1e-9, ...all.map((p) => p[0])) * 1.1; const Y1 = yMax ?? Math.max(1e-9, ...all.map((p) => p[1])) * 1.15;
  const L = 44, R = 10, T = 10, B = 34;
  const map = (x: number, y: number): [number, number] => [L + ((x - xMin) / (X1 - xMin)) * (width - L - R), height - B - ((y - yMin) / (Y1 - yMin)) * (height - T - B)];
  const sx = niceStep(X1 - xMin), sy = niceStep(Y1 - yMin);
  const xt: number[] = []; for (let v = Math.ceil(xMin / sx) * sx; v <= X1 + 1e-9; v += sx) xt.push(+v.toPrecision(6));
  const yt: number[] = []; for (let v = Math.ceil(yMin / sy) * sy; v <= Y1 + 1e-9; v += sy) yt.push(+v.toPrecision(6));
  return <svg viewBox={`0 0 ${width} ${height}`} className="lab-graph" role="img" aria-label={`Graph of ${yLabel} against ${xLabel}`}>
    {xt.map((v) => { const [x] = map(v, yMin); return <g key={`x${v}`}><line x1={x} x2={x} y1={T} y2={height - B} stroke={LAB_LINE} strokeWidth={0.6} /><text x={x} y={height - B + 12} fontSize={9} textAnchor="middle" fill={LAB_SOFT}>{v}</text></g>; })}
    {yt.map((v) => { const [, y] = map(xMin, v); return <g key={`y${v}`}><line x1={L} x2={width - R} y1={y} y2={y} stroke={LAB_LINE} strokeWidth={0.6} /><text x={L - 4} y={y + 3} fontSize={9} textAnchor="end" fill={LAB_SOFT}>{v}</text></g>; })}
    <line x1={L} x2={width - R} y1={height - B} y2={height - B} stroke={LAB_INK} strokeWidth={1.2} />
    <line x1={L} x2={L} y1={T} y2={height - B} stroke={LAB_INK} strokeWidth={1.2} />
    <text x={(L + width - R) / 2} y={height - 4} fontSize={10} textAnchor="middle" fill={LAB_INK}>{xLabel}</text>
    <text x={11} y={(T + height - B) / 2} fontSize={10} textAnchor="middle" fill={LAB_INK} transform={`rotate(-90 11 ${(T + height - B) / 2})`}>{yLabel}</text>
    {series.map((s, k) => {
      const color = s.color ?? LAB_ACCENT;
      const fit = s.fit && s.fit !== 'none' ? bestFit(s.points.filter((_, i) => !s.circled?.includes(i)), s.fit === 'origin') : null;
      return <g key={k}>
        {s.curve && s.curve.length > 1 && <path d={s.curve.map((p, i) => { const [x, y] = map(p[0], p[1]); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join(' ')} fill="none" stroke={color} strokeWidth={1.8} />}
        {fit && (() => { const xa = s.fit === 'origin' ? 0 : Math.min(...s.points.map((p) => p[0])); const xb = Math.max(...s.points.map((p) => p[0])); const [x1, y1] = map(xa, fit.m * xa + fit.c); const [x2, y2] = map(xb, fit.m * xb + fit.c); return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.4} />; })()}
        {s.points.map(([px, py], i) => { const [x, y] = map(px, py); return <g key={i}><path d={`M${x - 3.5},${y - 3.5} L${x + 3.5},${y + 3.5} M${x - 3.5},${y + 3.5} L${x + 3.5},${y - 3.5}`} stroke={color} strokeWidth={1.6} />{s.circled?.includes(i) && <circle cx={x} cy={y} r={7} fill="none" stroke="hsl(0 75% 55%)" strokeWidth={1.4} />}</g>; })}
      </g>;
    })}
    {extra?.(map)}
  </svg>;
}

/** Type a reading or result and check it. `tol` is the allowed difference. */
export function ReadingCheck({ label, unit, truth, tol, hint, testId }: { label: string; unit?: string; truth: number; tol: number; hint?: string; testId?: string }) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<'right' | 'wrong' | null>(null);
  useEffect(() => { setResult(null); }, [truth]);
  const check = () => { const v = Number(value.replace('−', '-').replace(',', '.')); setResult(Number.isFinite(v) && Math.abs(v - truth) <= tol + 1e-9 ? 'right' : 'wrong'); };
  return <div className="lab-check" data-testid={testId}>
    <label className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium">{label}</span>
      <input value={value} onChange={(e) => { setValue(e.target.value); setResult(null); }} inputMode="decimal" className="lab-input" aria-label={label} onKeyDown={(e) => { if (e.key === 'Enter') check(); }} />{unit && <span className="text-muted-foreground">{unit}</span>}
      <button type="button" onClick={check} disabled={!value.trim()} className="lab-btn is-primary">Check</button>
    </label>
    {result === 'right' && <p className="lab-verdict is-right"><Check size={14} /> Right.</p>}
    {result === 'wrong' && <p className="lab-verdict is-wrong"><X size={14} /> Not quite.{hint ? ` ${hint}` : ''} <button type="button" className="underline" onClick={() => setValue(String(+truth.toFixed(4)))}>Show it</button></p>}
  </div>;
}

/** Runs `tick(dt in seconds)` every animation frame while `running`. */
export function useTicker(running: boolean, tick: (dt: number) => void) {
  const ref = useRef(tick); ref.current = tick;
  useEffect(() => {
    if (!running) return;
    let last = performance.now(); let raf = 0;
    const loop = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; ref.current(dt); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}

/** A vertical scale with mm ticks, drawn from `top` (value `v0`) downwards. */
export function Ticks({ x, y0, y1, v0, v1, minor, major, label, side = 1, dp = 0 }: { x: number; y0: number; y1: number; v0: number; v1: number; minor: number; major: number; label?: boolean; side?: 1 | -1; dp?: number }) {
  const out: ReactNode[] = [];
  const n = Math.round((v1 - v0) / minor);
  for (let i = 0; i <= n; i++) {
    const v = v0 + i * minor; const y = y0 + ((y1 - y0) * i) / n;
    const isMajor = Math.abs(v / major - Math.round(v / major)) < 1e-6;
    out.push(<line key={i} x1={x} x2={x + side * (isMajor ? 9 : 5)} y1={y} y2={y} stroke={LAB_INK} strokeWidth={isMajor ? 1.1 : 0.6} />);
    if (label && isMajor) out.push(<text key={`t${i}`} x={x + side * 12} y={y + 3} fontSize={8} textAnchor={side === 1 ? 'start' : 'end'} fill={LAB_SOFT}>{v.toFixed(dp)}</text>);
  }
  return <g>{out}</g>;
}
