import { useId, type ReactNode } from 'react';
import type { CircuitPart, DiagramSpec, GeoShape, Pt, VennRegion } from '@workspace/study-core';

const INK = 'hsl(var(--foreground))';
const SOFT = 'hsl(var(--muted-foreground))';
const ACCENT = 'hsl(var(--primary))';
const FILL = 'hsl(var(--primary) / 0.12)';
const GRID = 'hsl(var(--border))';
const FONT = { fontSize: 13, fontFamily: 'inherit' } as const;

type Map2 = (p: Pt) => Pt;

export function Diagram({ spec, className = '' }: { spec: DiagramSpec; className?: string }) {
  const body = (() => {
    switch (spec.kind) {
      case 'geo': return <GeoDiagram spec={spec} />;
      case 'graph': return <GraphDiagram spec={spec} />;
      case 'venn': return <VennDiagram sets={spec.sets} regions={spec.regions} outside={spec.outside} shade={spec.shade} universal={spec.universal} />;
      case 'circuit': return <CircuitDiagram series={spec.series} parallel={spec.parallel} />;
      case 'code': return <pre className="overflow-x-auto rounded-xl border border-border bg-muted/50 p-4 text-left font-mono text-[13px] leading-6">{spec.lines.map((line, i) => <div key={i}><span className="mr-4 inline-block w-5 select-none text-right text-muted-foreground/60">{i + 1}</span>{line}</div>)}</pre>;
      case 'table': return <div className="overflow-x-auto"><table className="note-table"><thead><tr>{spec.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{spec.rows.map((row, r) => <tr key={r}>{row.map((cell, c) => <td key={c}>{cell}</td>)}</tr>)}</tbody></table></div>;
    }
  })();
  const caption = spec.caption ?? (spec.kind === 'geo' && spec.notToScale ? 'Not to scale' : undefined);
  return <figure className={`my-3 ${className}`} data-testid="diagram">
    <div className={`mx-auto w-full text-foreground ${spec.kind === 'code' || spec.kind === 'table' ? 'max-w-[620px]' : 'max-w-[440px]'}`}>{body}</div>
    {caption && <figcaption className="mt-1 text-center text-xs italic text-muted-foreground">{caption}</figcaption>}
  </figure>;
}

// ───────────────────────────── geometry primitives ─────────────────────────────

const ARROW_ID = 'ss-arrow';
function ArrowDefs({ id }: { id: string }) {
  return <defs><marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={INK} /></marker></defs>;
}

const DIR: Record<string, Pt> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [0.75, -0.75], nw: [-0.75, -0.75], se: [0.75, 0.75], sw: [-0.75, 0.75] };

function anchorFor(dx: number) { return dx > 0.3 ? 'start' : dx < -0.3 ? 'end' : 'middle'; }

export function Shapes({ shapes, map, scale, arrowId }: { shapes: GeoShape[]; map: Map2; scale: number; arrowId: string }) {
  return <>{shapes.map((shape, i) => {
    switch (shape.t) {
      case 'poly': {
        const d = shape.pts.map((p, k) => `${k ? 'L' : 'M'}${map(p).join(',')}`).join(' ') + (shape.open ? '' : ' Z');
        return <path key={i} d={d} fill={shape.fill ? FILL : 'none'} stroke={INK} strokeWidth={shape.thick ? 2.2 : 1.6} strokeDasharray={shape.dashed ? '5 4' : undefined} strokeLinejoin="round" />;
      }
      case 'seg': {
        const [x1, y1] = map(shape.a); const [x2, y2] = map(shape.b);
        const len = Math.hypot(x2 - x1, y2 - y1) || 1;
        const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
        const side = shape.side ?? 1;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const ticks = Array.from({ length: shape.ticks ?? 0 }, (_, k) => {
          const off = (k - ((shape.ticks ?? 1) - 1) / 2) * 5;
          const tx = mx + ((x2 - x1) / len) * off, ty = my + ((y2 - y1) / len) * off;
          return <line key={k} x1={tx - nx * 5} y1={ty - ny * 5} x2={tx + nx * 5} y2={ty + ny * 5} stroke={INK} strokeWidth={1.4} />;
        });
        return <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={shape.arrow ? ACCENT : INK} strokeWidth={shape.thick || shape.arrow ? 2.2 : 1.6} strokeDasharray={shape.dashed ? '5 4' : undefined} markerEnd={shape.arrow ? `url(#${arrowId})` : undefined} />
          {ticks}
          {shape.label && <text x={mx + nx * 14 * side} y={my + ny * 14 * side + 4} textAnchor={anchorFor(nx * side)} {...FONT}>{shape.label}</text>}
        </g>;
      }
      case 'circle': {
        const [cx, cy] = map(shape.c);
        return <circle key={i} cx={cx} cy={cy} r={shape.r * scale} fill={shape.fill ? FILL : 'none'} stroke={INK} strokeWidth={1.6} strokeDasharray={shape.dashed ? '5 4' : undefined} />;
      }
      case 'arc': {
        const pts: Pt[] = [];
        const steps = 40;
        let to = shape.to; if (to < shape.from) to += 360;
        for (let k = 0; k <= steps; k += 1) { const a = ((shape.from + ((to - shape.from) * k) / steps) * Math.PI) / 180; pts.push(map([shape.c[0] + shape.r * Math.cos(a), shape.c[1] + shape.r * Math.sin(a)])); }
        const mid = (((shape.from + to) / 2) * Math.PI) / 180;
        const lp = map([shape.c[0] + (shape.r + 14 / scale) * Math.cos(mid), shape.c[1] + (shape.r + 14 / scale) * Math.sin(mid)]);
        return <g key={i}><path d={pts.map((p, k) => `${k ? 'L' : 'M'}${p.join(',')}`).join(' ')} fill="none" stroke={INK} strokeWidth={1.6} />{shape.label && <text x={lp[0]} y={lp[1] + 4} textAnchor="middle" {...FONT}>{shape.label}</text>}</g>;
      }
      case 'point': {
        const [x, y] = map(shape.at); const d = DIR[shape.dir ?? 'ne'];
        return <g key={i}>{shape.dot !== false && <circle cx={x} cy={y} r={2.6} fill={INK} />}{shape.label && <text x={x + d[0] * 12} y={y + d[1] * 12 + 4} textAnchor={anchorFor(d[0])} {...FONT} fontWeight={600}>{shape.label}</text>}</g>;
      }
      case 'angle': {
        const r = shape.r ?? 20;
        const v1: Pt = [shape.from[0] - shape.at[0], shape.from[1] - shape.at[1]];
        const v2: Pt = [shape.to[0] - shape.at[0], shape.to[1] - shape.at[1]];
        let a1 = Math.atan2(v1[1], v1[0]); let a2 = Math.atan2(v2[1], v2[0]);
        let diff = a2 - a1; while (diff <= -Math.PI) diff += 2 * Math.PI; while (diff > Math.PI) diff -= 2 * Math.PI;
        if (diff < 0) { [a1, a2] = [a2, a1]; diff = -diff; }
        const ru = r / scale;
        const mid = a1 + diff / 2;
        const lab = map([shape.at[0] + (ru + 13 / scale) * Math.cos(mid), shape.at[1] + (ru + 13 / scale) * Math.sin(mid)]);
        if (shape.right) {
          const u1: Pt = [Math.cos(a1) * ru * 0.6, Math.sin(a1) * ru * 0.6]; const u2: Pt = [Math.cos(a1 + diff) * ru * 0.6, Math.sin(a1 + diff) * ru * 0.6];
          const p1 = map([shape.at[0] + u1[0], shape.at[1] + u1[1]]); const p2 = map([shape.at[0] + u1[0] + u2[0], shape.at[1] + u1[1] + u2[1]]); const p3 = map([shape.at[0] + u2[0], shape.at[1] + u2[1]]);
          return <path key={i} d={`M${p1.join(',')} L${p2.join(',')} L${p3.join(',')}`} fill="none" stroke={INK} strokeWidth={1.3} />;
        }
        const pts: string[] = [];
        for (let k = 0; k <= 24; k += 1) { const a = a1 + (diff * k) / 24; pts.push(map([shape.at[0] + ru * Math.cos(a), shape.at[1] + ru * Math.sin(a)]).join(',')); }
        return <g key={i}><path d={`M${pts.join(' L')}`} fill="none" stroke={ACCENT} strokeWidth={1.4} />{shape.label && <text x={lab[0]} y={lab[1] + 4} textAnchor="middle" {...FONT} fill={ACCENT} fontWeight={600}>{shape.label}</text>}</g>;
      }
      case 'label': {
        const [x, y] = map(shape.at);
        return <text key={i} x={x} y={y + 4} textAnchor={shape.anchor ?? 'middle'} fontSize={shape.size ?? 13} fontStyle={shape.italic ? 'italic' : undefined}>{shape.text}</text>;
      }
    }
  })}</>;
}

function shapePoints(shape: GeoShape): Pt[] {
  switch (shape.t) {
    case 'poly': return shape.pts;
    case 'seg': return [shape.a, shape.b];
    case 'circle': case 'arc': return [[shape.c[0] - shape.r, shape.c[1] - shape.r], [shape.c[0] + shape.r, shape.c[1] + shape.r]];
    case 'point': case 'label': return [shape.at];
    case 'angle': return [shape.at];
  }
}

function GeoDiagram({ spec }: { spec: Extract<DiagramSpec, { kind: 'geo' }> }) {
  const arrowId = `${ARROW_ID}-${useId().replace(/:/g, '')}`;
  const all = spec.shapes.flatMap(shapePoints);
  const xs = all.map((p) => p[0]); const ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const W = spec.width ?? 360; const pad = 34;
  const spanX = Math.max(maxX - minX, 1e-6), spanY = Math.max(maxY - minY, 1e-6);
  const scale = Math.min((W - 2 * pad) / spanX, (W * 0.95 - 2 * pad) / spanY);
  const width = spanX * scale + 2 * pad; const height = spanY * scale + 2 * pad;
  const map: Map2 = ([x, y]) => [pad + (x - minX) * scale, pad + (maxY - y) * scale];
  return <svg viewBox={`0 0 ${width.toFixed(1)} ${height.toFixed(1)}`} className="h-auto w-full" role="img" aria-label={spec.caption ?? 'Diagram'} fill={INK}>
    <ArrowDefs id={arrowId} />
    <Shapes shapes={spec.shapes} map={map} scale={scale} arrowId={arrowId} />
  </svg>;
}

// ───────────────────────────── graphs ─────────────────────────────

const fmt = (n: number) => (Math.abs(n) >= 1000 || Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));

export function GraphDiagram({ spec }: { spec: Extract<DiagramSpec, { kind: 'graph' }> }) {
  const arrowId = `${ARROW_ID}-${useId().replace(/:/g, '')}`;
  const clip = `clip-${useId().replace(/:/g, '')}`;
  const [x0, x1, xs] = spec.x; const [y0, y1, ys] = spec.y;
  const W = spec.width ?? 380; const H = Math.round(W * 0.72);
  const L = 44, R = 14, T = 14, B = 36;
  const sx = (W - L - R) / (x1 - x0); const sy = (H - T - B) / (y1 - y0);
  const map: Map2 = ([x, y]) => [L + (x - x0) * sx, T + (y1 - y) * sy];
  const ticksX: number[] = []; for (let v = Math.ceil(x0 / xs) * xs; v <= x1 + 1e-9; v += xs) ticksX.push(+v.toFixed(6));
  const ticksY: number[] = []; for (let v = Math.ceil(y0 / ys) * ys; v <= y1 + 1e-9; v += ys) ticksY.push(+v.toFixed(6));
  const axisY = x0 <= 0 && x1 >= 0 ? 0 : x0; const axisX = y0 <= 0 && y1 >= 0 ? 0 : y0;
  const curves = (spec.curves ?? []).map((curve, i) => {
    let pts: Pt[] = curve.points ?? [];
    let segments: Pt[][] = [pts];
    if (curve.f) {
      const a = curve.from ?? x0, b = curve.to ?? x1; segments = []; let cur: Pt[] = [];
      for (let k = 0; k <= 300; k += 1) {
        const x = a + ((b - a) * k) / 300; const y = curve.f(x);
        if (!Number.isFinite(y) || Math.abs(y) > (y1 - y0) * 20) { if (cur.length > 1) segments.push(cur); cur = []; continue; }
        cur.push([x, y]);
      }
      if (cur.length > 1) segments.push(cur);
      pts = segments.flat();
    }
    return <g key={i}>
      {!curve.noLine && segments.map((seg, k) => <path key={k} d={seg.map((p, j) => `${j ? 'L' : 'M'}${map(p).map((v) => v.toFixed(1)).join(',')}`).join(' ')} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray={curve.dashed ? '6 4' : undefined} clipPath={`url(#${clip})`} />)}
      {curve.marks && (curve.points ?? []).map((p, k) => { const [x, y] = map(p); return <path key={k} d={`M${x - 4},${y - 4} L${x + 4},${y + 4} M${x - 4},${y + 4} L${x + 4},${y - 4}`} stroke={INK} strokeWidth={1.6} />; })}
      {curve.label && pts.length > 0 && (() => { const [lx, ly] = map(pts[Math.floor(pts.length * 0.85)]); return <text x={lx + 4} y={ly - 6} {...FONT} fill={ACCENT} fontWeight={600}>{curve.label}</text>; })()}
    </g>;
  });
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={spec.caption ?? 'Graph'} fill={INK}>
    <ArrowDefs id={arrowId} />
    <defs><clipPath id={clip}><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath></defs>
    {spec.grid !== false && ticksX.map((v) => <line key={`gx${v}`} x1={map([v, y0])[0]} y1={T} x2={map([v, y0])[0]} y2={H - B} stroke={GRID} strokeWidth={1} />)}
    {spec.grid !== false && ticksY.map((v) => <line key={`gy${v}`} x1={L} y1={map([x0, v])[1]} x2={W - R} y2={map([x0, v])[1]} stroke={GRID} strokeWidth={1} />)}
    {(spec.bars ?? []).map((bar, i) => { const [bx, by] = map([bar.x0, bar.h]); const [bx2, by2] = map([bar.x1, 0]); return <g key={`b${i}`}><rect x={bx} y={by} width={bx2 - bx} height={by2 - by} fill={FILL} stroke={ACCENT} strokeWidth={1.5} />{bar.label && <text x={(bx + bx2) / 2} y={by - 5} textAnchor="middle" fontSize={11}>{bar.label}</text>}</g>; })}
    <line x1={L} y1={map([x0, axisX])[1]} x2={W - R} y2={map([x0, axisX])[1]} stroke={INK} strokeWidth={1.4} />
    <line x1={map([axisY, y0])[0]} y1={T} x2={map([axisY, y0])[0]} y2={H - B} stroke={INK} strokeWidth={1.4} />
    {ticksX.map((v) => <text key={`tx${v}`} x={map([v, y0])[0]} y={Math.min(H - B, map([x0, axisX])[1]) + 15} textAnchor="middle" fontSize={10} fill={SOFT}>{v === 0 && axisY === 0 && axisX === 0 ? '' : fmt(v)}</text>)}
    {ticksY.map((v) => <text key={`ty${v}`} x={map([axisY, v])[0] - 6} y={map([x0, v])[1] + 3.5} textAnchor="end" fontSize={10} fill={SOFT}>{v === 0 && axisX === 0 ? '0' : fmt(v)}</text>)}
    {spec.xLabel && <text x={W - R} y={H - 6} textAnchor="end" {...FONT} fontStyle="italic">{spec.xLabel}</text>}
    {spec.yLabel && <text x={L + 4} y={T + 2} {...FONT} fontStyle="italic" dominantBaseline="hanging">{spec.yLabel}</text>}
    {curves}
    {(spec.points ?? []).map((p, i) => { const [x, y] = map(p.at); return <g key={`p${i}`}><circle cx={x} cy={y} r={3} fill={INK} />{p.label && <text x={x + 6} y={y - 6} {...FONT} fontWeight={600}>{p.label}</text>}</g>; })}
    {spec.shapes && <Shapes shapes={spec.shapes} map={map} scale={sx} arrowId={arrowId} />}
  </svg>;
}

// ───────────────────────────── Venn diagrams ─────────────────────────────

const VENN_LAYOUT: Record<number, { c: Pt; r: number }[]> = {
  2: [{ c: [135, 120], r: 72 }, { c: [225, 120], r: 72 }],
  3: [{ c: [148, 105], r: 66 }, { c: [212, 105], r: 66 }, { c: [180, 162], r: 66 }],
};
const REGION_LABEL_POS: Record<number, Partial<Record<VennRegion, Pt>>> = {
  2: { A: [105, 124], B: [255, 124], AB: [180, 124], none: [36, 216] },
  3: { A: [118, 86], B: [242, 86], C: [180, 200], AB: [180, 78], AC: [146, 146], BC: [214, 146], ABC: [180, 122], none: [32, 228] },
};

function regionSets(region: VennRegion, all: string[]) {
  const inside = region === 'none' ? [] : region.split('').map((ch) => 'ABC'.indexOf(ch));
  return { inside, outside: all.map((_, i) => i).filter((i) => !inside.includes(i)) };
}

export function VennDiagram({ sets, regions, outside, shade, universal }: { sets: string[]; regions?: Partial<Record<VennRegion, string>>; outside?: string; shade?: VennRegion[]; universal?: string }) {
  const uid = useId().replace(/:/g, '');
  const n = sets.length === 3 ? 3 : 2;
  const layout = VENN_LAYOUT[n];
  const W = 360, H = 240;
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Venn diagram" fill={INK}>
    <defs>
      {layout.map((circle, i) => <clipPath key={i} id={`${uid}-c${i}`}><circle cx={circle.c[0]} cy={circle.c[1]} r={circle.r} /></clipPath>)}
      {(shade ?? []).map((region) => {
        const { outside: out } = regionSets(region, sets);
        return <mask key={region} id={`${uid}-m${region}`}><rect x={0} y={0} width={W} height={H} fill="white" />{out.map((i) => <circle key={i} cx={layout[i].c[0]} cy={layout[i].c[1]} r={layout[i].r} fill="black" />)}</mask>;
      })}
    </defs>
    {(shade ?? []).map((region) => {
      const { inside } = regionSets(region, sets);
      let node = <rect x={6} y={6} width={W - 12} height={H - 12} fill="hsl(var(--primary) / 0.32)" mask={`url(#${uid}-m${region})`} />;
      for (const i of inside) node = <g clipPath={`url(#${uid}-c${i})`}>{node}</g>;
      return <g key={region} data-testid={`venn-shade-${region}`}>{node}</g>;
    })}
    <rect x={6} y={6} width={W - 12} height={H - 12} fill="none" stroke={INK} strokeWidth={1.6} rx={4} />
    <text x={16} y={26} fontSize={15} fontWeight={600}>{universal ?? 'ℰ'}</text>
    {layout.map((circle, i) => <circle key={i} cx={circle.c[0]} cy={circle.c[1]} r={circle.r} fill="none" stroke={INK} strokeWidth={1.8} />)}
    {layout.map((circle, i) => { const lx = n === 2 ? circle.c[0] + (i ? 52 : -52) : [circle.c[0] - 58, circle.c[0] + 58, circle.c[0] + 60][i]; const ly = n === 2 ? 40 : [40, 40, 224][i]; return <text key={`l${i}`} x={lx} y={ly} fontSize={16} fontWeight={700} textAnchor="middle" fill={ACCENT}>{sets[i]}</text>; })}
    {regions && Object.entries(regions).map(([region, value]) => { const pos = REGION_LABEL_POS[n][region as VennRegion]; return pos ? <text key={region} x={pos[0]} y={pos[1]} textAnchor="middle" fontSize={13}>{value}</text> : null; })}
    {outside && <text x={REGION_LABEL_POS[n].none![0] + 300} y={REGION_LABEL_POS[n].none![1]} textAnchor="end" fontSize={13}>{outside}</text>}
  </svg>;
}

// ───────────────────────────── circuits ─────────────────────────────

function Component({ part, x, y, vertical = false }: { part: CircuitPart; x: number; y: number; vertical?: boolean }) {
  const g = (children: ReactNode) => <g transform={`translate(${x},${y})${vertical ? ' rotate(90)' : ''}`}>{children}</g>;
  const label = part.label ? <text x={0} y={vertical ? 0 : -18} transform={vertical ? 'rotate(-90) translate(22,4)' : undefined} textAnchor={vertical ? 'start' : 'middle'} fontSize={11.5}>{part.label}</text> : null;
  const wipe = <rect x={-20} y={-3} width={40} height={6} fill="hsl(var(--card))" />;
  switch (part.t) {
    case 'cell': return g(<>{wipe}<line x1={-20} y1={0} x2={-4} y2={0} stroke={INK} strokeWidth={1.6} /><line x1={4} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={1.6} /><line x1={-4} y1={-13} x2={-4} y2={13} stroke={INK} strokeWidth={1.6} /><line x1={4} y1={-7} x2={4} y2={7} stroke={INK} strokeWidth={3.5} />{label}</>);
    case 'battery': return g(<>{wipe}<line x1={-20} y1={0} x2={-10} y2={0} stroke={INK} strokeWidth={1.6} /><line x1={10} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={1.6} />{[-10, 2].map((dx) => <g key={dx}><line x1={dx} y1={-13} x2={dx} y2={13} stroke={INK} strokeWidth={1.6} /><line x1={dx + 7} y1={-7} x2={dx + 7} y2={7} stroke={INK} strokeWidth={3.5} /></g>)}<line x1={-3} y1={0} x2={2} y2={0} stroke={INK} strokeDasharray="2 2" />{label}</>);
    case 'resistor': case 'variable': case 'thermistor': case 'ldr': case 'fuse':
      return g(<>{wipe}<line x1={-20} y1={0} x2={-14} y2={0} stroke={INK} strokeWidth={1.6} /><line x1={14} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={1.6} /><rect x={-14} y={-6} width={28} height={12} fill="hsl(var(--card))" stroke={INK} strokeWidth={1.6} />
        {part.t === 'fuse' && <line x1={-14} y1={0} x2={14} y2={0} stroke={INK} strokeWidth={1.2} />}
        {part.t === 'variable' && <line x1={-12} y1={10} x2={12} y2={-12} stroke={INK} strokeWidth={1.4} markerEnd="url(#circ-arrow)" />}
        {part.t === 'thermistor' && <path d="M-16,12 L-10,12 L12,-12" fill="none" stroke={INK} strokeWidth={1.4} />}
        {part.t === 'ldr' && <><circle r={16} fill="none" stroke={INK} strokeWidth={1.4} /><path d="M-18,-24 L-9,-15 M-10,-26 L-1,-17" stroke={INK} strokeWidth={1.3} markerEnd="url(#circ-arrow)" /></>}{label}</>);
    case 'lamp': return g(<>{wipe}<line x1={-20} y1={0} x2={-10} y2={0} stroke={INK} strokeWidth={1.6} /><line x1={10} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={1.6} /><circle r={10} fill="hsl(var(--card))" stroke={INK} strokeWidth={1.6} /><path d="M-7,-7 L7,7 M-7,7 L7,-7" stroke={INK} strokeWidth={1.4} />{label}</>);
    case 'ammeter': case 'voltmeter': return g(<>{wipe}<line x1={-20} y1={0} x2={-11} y2={0} stroke={INK} strokeWidth={1.6} /><line x1={11} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={1.6} /><circle r={11} fill="hsl(var(--card))" stroke={INK} strokeWidth={1.6} /><text y={4.5} textAnchor="middle" fontSize={12} fontWeight={700} transform={vertical ? 'rotate(-90)' : undefined}>{part.t === 'ammeter' ? 'A' : 'V'}</text>{label}</>);
    case 'switch': return g(<>{wipe}<line x1={-20} y1={0} x2={-10} y2={0} stroke={INK} strokeWidth={1.6} /><line x1={10} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={1.6} /><circle cx={-10} r={2.2} /><circle cx={10} r={2.2} /><line x1={-10} y1={0} x2={9} y2={-10} stroke={INK} strokeWidth={1.6} />{label}</>);
    case 'diode': return g(<>{wipe}<line x1={-20} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={1.6} /><path d="M-7,-8 L-7,8 L7,0 Z" fill={INK} /><line x1={7} y1={-8} x2={7} y2={8} stroke={INK} strokeWidth={1.8} />{label}</>);
    case 'wire': return null;
  }
}

export function CircuitDiagram({ series, parallel }: { series: CircuitPart[]; parallel?: CircuitPart[][] }) {
  const branches = parallel ?? [];
  const W = 360; const top = 46; const loopBottom = branches.length ? 150 : 150;
  const H = branches.length ? loopBottom + (branches.length - 1) * 54 + 34 : 190;
  const left = 30, right = W - 30;
  // the first cell/battery goes on the left edge
  const supplyIndex = series.findIndex((p) => p.t === 'cell' || p.t === 'battery');
  const supply = supplyIndex >= 0 ? series[supplyIndex] : undefined;
  const onTop = series.filter((_, i) => i !== supplyIndex);
  const midY = (top + loopBottom) / 2;
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Circuit diagram" fill={INK}>
    <defs><marker id="circ-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={INK} /></marker></defs>
    <path d={`M${left},${top} L${right},${top} L${right},${loopBottom} ${branches.length ? '' : `L${left},${loopBottom}`} M${left},${top} L${left},${loopBottom} ${branches.length ? '' : ''}`} fill="none" stroke={INK} strokeWidth={1.6} />
    {branches.length > 0 && <>
      <path d={`M${left},${loopBottom} L${W / 2 - 90},${loopBottom} M${right},${loopBottom} L${W / 2 + 90},${loopBottom}`} stroke={INK} strokeWidth={1.6} />
      <line x1={W / 2 - 90} y1={loopBottom} x2={W / 2 - 90} y2={loopBottom + (branches.length - 1) * 54} stroke={INK} strokeWidth={1.6} />
      <line x1={W / 2 + 90} y1={loopBottom} x2={W / 2 + 90} y2={loopBottom + (branches.length - 1) * 54} stroke={INK} strokeWidth={1.6} />
      {branches.map((branch, b) => { const y = loopBottom + b * 54; return <g key={b}><line x1={W / 2 - 90} y1={y} x2={W / 2 + 90} y2={y} stroke={INK} strokeWidth={1.6} />{branch.map((part, k) => <Component key={k} part={part} x={W / 2 - 90 + (180 * (k + 1)) / (branch.length + 1)} y={y} />)}<circle cx={W / 2 - 90} cy={y} r={2.8} /><circle cx={W / 2 + 90} cy={y} r={2.8} /></g>; })}
    </>}
    {supply && <Component part={supply} x={left} y={midY} vertical />}
    {onTop.map((part, k) => <Component key={k} part={part} x={left + ((right - left) * (k + 1)) / (onTop.length + 1)} y={top} />)}
  </svg>;
}
