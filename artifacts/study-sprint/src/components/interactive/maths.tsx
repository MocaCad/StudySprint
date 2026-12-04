import { useMemo, useState } from 'react';
import type { VennRegion } from '@workspace/study-core';
import { VennDiagram } from '../diagram';
import { ACCENT, Choice, FILL, GRID, INK, Readouts, SOFT, Slider, WARM, WidgetFrame, deg, path, rad, round, usePlane } from './controls';

// ───────────────────────── Right-angled triangle (SOH CAH TOA) ─────────────────────────
export function RightTriangle() {
  const [angle, setAngle] = useState(35);
  const [hyp, setHyp] = useState(10);
  const opp = hyp * Math.sin(rad(angle)); const adj = hyp * Math.cos(rad(angle));
  const W = 320, H = 230;
  const scale = Math.min(250 / adj, 170 / Math.max(opp, 0.01), 22);
  const A: [number, number] = [30, H - 30]; const B: [number, number] = [30 + adj * scale, H - 30]; const C: [number, number] = [B[0], H - 30 - opp * scale];
  return <WidgetFrame title="Right-angled triangle" footer="The ratios only depend on the angle: change the hypotenuse and sin, cos and tan stay the same."
    controls={<><Slider label="Angle θ" value={angle} min={5} max={85} unit="°" onChange={setAngle} testId="slider-angle" /><Slider label="Hypotenuse" value={hyp} min={4} max={15} step={0.5} unit=" cm" onChange={setHyp} /></>}
    readouts={<Readouts items={[['opposite', `${round(opp)} cm`], ['adjacent', `${round(adj)} cm`], ['hypotenuse', `${hyp} cm`], ['sin θ = O/H', round(Math.sin(rad(angle)), 4)], ['cos θ = A/H', round(Math.cos(rad(angle)), 4)], ['tan θ = O/A', round(Math.tan(rad(angle)), 4)]]} />}>
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill={INK}>
      <path d={path([A, B, C]) + ' Z'} fill={FILL} stroke={INK} strokeWidth={2} />
      <path d={`M${B[0] - 12},${B[1]} L${B[0] - 12},${B[1] - 12} L${B[0]},${B[1] - 12}`} fill="none" stroke={INK} />
      <path d={`M${A[0] + 30},${A[1]} A30,30 0 0 0 ${A[0] + 30 * Math.cos(rad(angle))},${A[1] - 30 * Math.sin(rad(angle))}`} fill="none" stroke={ACCENT} strokeWidth={2} />
      <text x={A[0] + 36} y={A[1] - 8} fontSize={12} fill={ACCENT} fontWeight={700}>θ</text>
      <text x={(A[0] + B[0]) / 2} y={B[1] + 18} textAnchor="middle" fontSize={12}>adjacent</text>
      <text x={B[0] + 6} y={(B[1] + C[1]) / 2} fontSize={12}>opposite</text>
      <text x={(A[0] + C[0]) / 2 - 10} y={(A[1] + C[1]) / 2 - 8} textAnchor="end" fontSize={12} fill={WARM} fontWeight={600}>hypotenuse</text>
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── y = mx + c ─────────────────────────
export function LineExplorer() {
  const [m, setM] = useState(2); const [c, setC] = useState(1);
  const plane = usePlane(-6, 6, -8, 8);
  const { map } = plane;
  const xInt = m === 0 ? null : -c / m;
  const p0 = map(0, c), p1 = map(1, c), p2 = map(1, c + m);
  return <WidgetFrame title="Straight-line graphs" footer="m is the steepness (up m for every 1 across); c is where the line crosses the y-axis."
    controls={<><Slider label="Gradient m" value={m} min={-4} max={4} step={0.5} onChange={setM} testId="slider-m" /><Slider label="y-intercept c" value={c} min={-6} max={6} onChange={setC} /></>}
    readouts={<Readouts items={[['equation', `y = ${m === 0 ? '' : `${m === 1 ? '' : m === -1 ? '−' : m}x`}${c === 0 && m !== 0 ? '' : c >= 0 ? `${m === 0 ? '' : ' + '}${c}` : ` − ${-c}`}`], ['crosses y-axis', `(0, ${c})`], ['crosses x-axis', xInt === null ? (c === 0 ? 'everywhere' : 'never') : `(${round(xInt)}, 0)`], ['parallel gradient', m], ['perpendicular gradient', m === 0 ? 'vertical line' : round(-1 / m, 3)]]} />}>
    <svg viewBox={`0 0 ${plane.W} ${plane.H}`} className="h-auto w-full" fill={INK}>
      {plane.grid}
      <defs><clipPath id="line-explorer-clip"><rect x={plane.pad} y={plane.pad} width={plane.W - 2 * plane.pad} height={plane.H - 2 * plane.pad} /></clipPath></defs>
      <path d={path([map(-6, c - 6 * m), map(6, c + 6 * m)])} stroke={ACCENT} strokeWidth={2.5} clipPath="url(#line-explorer-clip)" />
      <path d={path([p0, p1, p2])} fill="none" stroke={WARM} strokeWidth={2} strokeDasharray="4 3" />
      <text x={(p0[0] + p1[0]) / 2} y={p0[1] + (m >= 0 ? 14 : -6)} fontSize={11} fill={WARM} textAnchor="middle">1</text>
      <text x={p1[0] + 5} y={(p1[1] + p2[1]) / 2 + 4} fontSize={11} fill={WARM}>{m}</text>
      <circle cx={p0[0]} cy={p0[1]} r={4} fill={ACCENT} />
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Quadratics ─────────────────────────
export function QuadraticExplorer() {
  const [a, setA] = useState(1); const [b, setB] = useState(-2); const [c, setC] = useState(-3);
  const plane = usePlane(-6, 6, -10, 10);
  const { map } = plane;
  const A = a === 0 ? 0.0001 : a;
  const disc = b * b - 4 * A * c;
  const tx = -b / (2 * A), ty = c - (b * b) / (4 * A);
  const roots = disc < 0 ? [] : disc === 0 ? [tx] : [(-b - Math.sqrt(disc)) / (2 * A), (-b + Math.sqrt(disc)) / (2 * A)].sort((p, q) => p - q);
  const pts: [number, number][] = [];
  for (let x = -6; x <= 6.001; x += 0.05) { const y = A * x * x + b * x + c; if (y > -14 && y < 14) pts.push(map(x, y)); }
  const p = round(-tx, 3), q = round(ty, 3);
  return <WidgetFrame title="y = ax² + bx + c" footer="Roots are where the curve crosses the x-axis. If b² − 4ac is negative there are none. The turning point comes from completing the square."
    controls={<><Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} /><Slider label="b" value={b} min={-6} max={6} step={1} onChange={setB} /><Slider label="c" value={c} min={-8} max={8} step={1} onChange={setC} /></>}
    readouts={<Readouts items={[['b² − 4ac', round(disc, 2)], ['roots', roots.length ? roots.map((r) => round(r, 2)).join(' and ') : 'none'], ['turning point', `(${round(tx)}, ${round(ty)})`], ['shape', A > 0 ? '∪ (minimum)' : '∩ (maximum)'], ['line of symmetry', `x = ${round(tx)}`], ['completed square', a === 0 ? '—' : `${a === 1 ? '' : a}(x ${p >= 0 ? '+' : '−'} ${Math.abs(p)})² ${q >= 0 ? '+' : '−'} ${Math.abs(q)}`]]} />}>
    <svg viewBox={`0 0 ${plane.W} ${plane.H}`} className="h-auto w-full" fill={INK}>
      {plane.grid}
      <line x1={map(tx, 0)[0]} y1={plane.pad} x2={map(tx, 0)[0]} y2={plane.H - plane.pad} stroke={SOFT} strokeDasharray="4 4" />
      <path d={path(pts)} fill="none" stroke={ACCENT} strokeWidth={2.5} />
      {roots.map((r) => { const [x, y] = map(r, 0); return <circle key={r} cx={x} cy={y} r={4.5} fill={WARM} />; })}
      {Math.abs(ty) < 10 && <circle cx={map(tx, ty)[0]} cy={map(tx, ty)[1]} r={4.5} fill={INK} />}
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Circle theorems ─────────────────────────
export function CircleTheorem() {
  const [arc, setArc] = useState(110); // angle AOB in degrees (minor arc)
  const [pos, setPos] = useState(50); // where P sits on the major arc, 0–100
  const R = 95, cx = 160, cy = 125;
  const aAng = 270 - arc / 2, bAng = 270 + arc / 2; // A and B near the bottom
  const pAng = bAng + ((360 - arc) * (0.08 + 0.84 * (pos / 100)));
  const pt = (d: number): [number, number] => [cx + R * Math.cos(rad(d)), cy - R * Math.sin(rad(d))];
  const A = pt(aAng), B = pt(bAng), P = pt(pAng);
  const angAt = (V: [number, number], X: [number, number], Y: [number, number]) => { const u = [X[0] - V[0], X[1] - V[1]], v = [Y[0] - V[0], Y[1] - V[1]]; return deg(Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])))); };
  const atP = angAt(P, A, B); const atO = angAt([cx, cy], A, B);
  return <WidgetFrame title="Angle at the centre and the circumference" footer="Move P anywhere on the major arc: angle APB stays the same (angles in the same segment) and is always half of angle AOB. Set the arc to 180° for the angle in a semicircle."
    controls={<><Slider label="Angle AOB at the centre" value={arc} min={20} max={180} unit="°" onChange={setArc} testId="slider-arc" /><Slider label="Move P round the circle" value={pos} min={0} max={100} onChange={setPos} testId="slider-p" /></>}
    readouts={<Readouts items={[['angle AOB', `${round(atO, 1)}°`], ['angle APB', `${round(atP, 1)}°`], ['AOB ÷ APB', round(atO / atP, 2)]]} />}>
    <svg viewBox="0 0 320 250" className="h-auto w-full" fill={INK}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={1.8} />
      <path d={path([A, [cx, cy], B])} fill={FILL} stroke={ACCENT} strokeWidth={2} />
      <path d={path([A, P, B])} fill="none" stroke={WARM} strokeWidth={2} />
      {arc === 180 && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={ACCENT} strokeWidth={2} />}
      {[['A', A], ['B', B], ['P', P], ['O', [cx, cy]]].map(([l, q]) => { const [x, y] = q as [number, number]; const dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy) || 1; return <g key={l as string}><circle cx={x} cy={y} r={3.5} /><text x={x + (l === 'O' ? 8 : (dx / d) * 14)} y={y + (l === 'O' ? -6 : (dy / d) * 14) + 4} textAnchor="middle" fontSize={13} fontWeight={700}>{l as string}</text></g>; })}
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Venn shading ─────────────────────────
type Members = { a: boolean; b: boolean; c: boolean };
const VENN_EXPRESSIONS: { label: string; three?: boolean; test: (m: Members) => boolean }[] = [
  { label: 'A ∩ B', test: (m) => m.a && m.b }, { label: 'A ∪ B', test: (m) => m.a || m.b }, { label: 'A′', test: (m) => !m.a },
  { label: 'A ∩ B′', test: (m) => m.a && !m.b }, { label: 'A′ ∩ B', test: (m) => !m.a && m.b }, { label: '(A ∪ B)′', test: (m) => !(m.a || m.b) },
  { label: '(A ∩ B)′', test: (m) => !(m.a && m.b) }, { label: 'A′ ∪ B', test: (m) => !m.a || m.b },
  { label: 'A ∩ B ∩ C', three: true, test: (m) => m.a && m.b && m.c }, { label: 'A ∪ B ∪ C', three: true, test: (m) => m.a || m.b || m.c },
  { label: '(A ∩ B) ∩ C′', three: true, test: (m) => m.a && m.b && !m.c }, { label: '(A ∪ B) ∩ C', three: true, test: (m) => (m.a || m.b) && m.c },
  { label: 'A′ ∩ B′ ∩ C', three: true, test: (m) => !m.a && !m.b && m.c }, { label: 'A ∩ (B ∪ C)′', three: true, test: (m) => m.a && !(m.b || m.c) },
];
export function VennExplorer() {
  const [three, setThree] = useState(false);
  const options = VENN_EXPRESSIONS.filter((e) => !!e.three === three);
  const [pick, setPick] = useState(0);
  const expr = options[Math.min(pick, options.length - 1)];
  const regions: VennRegion[] = three ? ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC', 'none'] : ['A', 'B', 'AB', 'none'];
  const shade = regions.filter((r) => expr.test({ a: r.includes('A'), b: r.includes('B'), c: r.includes('C') }));
  return <WidgetFrame title="Shading set expressions" footer="Work it out region by region: for each part of the diagram ask ‘is it in A? in B?’ and test the expression. ′ means NOT, ∩ means AND, ∪ means OR."
    controls={<><Choice value={three ? '3' : '2'} options={[{ value: '2', label: 'Two sets' }, { value: '3', label: 'Three sets' }]} onChange={(v) => { setThree(v === '3'); setPick(0); }} />
      <div className="flex flex-wrap gap-1.5">{options.map((e, i) => <button key={e.label} type="button" onClick={() => setPick(i)} className={`rounded-lg border px-2.5 py-1.5 font-mono text-sm ${expr === e ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'}`} data-testid={`venn-expr-${i}`}>{e.label}</button>)}</div></>}
    readouts={<p className="text-sm">Shaded: <b className="font-mono">{expr.label}</b> · {shade.length} region{shade.length === 1 ? '' : 's'}</p>}>
    <VennDiagram sets={three ? ['A', 'B', 'C'] : ['A', 'B']} shade={shade} />
  </WidgetFrame>;
}

// ───────────────────────── Parallel lines ─────────────────────────
export function ParallelAngles() {
  const [theta, setTheta] = useState(60);
  const [kind, setKind] = useState<'corresponding' | 'alternate' | 'co-interior'>('alternate');
  const W = 320, H = 230, y1 = 80, y2 = 160;
  const t = Math.tan(rad(theta));
  const P1: [number, number] = [160 + (y2 - y1) / (2 * t), y1];
  const P2: [number, number] = [160 - (y2 - y1) / (2 * t), y2];
  const ux = Math.cos(rad(theta)), uy = Math.sin(rad(theta));
  const T1: [number, number] = [P1[0] + ux * 75, P1[1] - uy * 75]; const T2: [number, number] = [P2[0] - ux * 75, P2[1] + uy * 75];
  const arc = (c: [number, number], a0: number, a1: number, color: string, value: number) => {
    const pts: [number, number][] = []; for (let k = 0; k <= 24; k += 1) { const a = rad(a0 + ((a1 - a0) * k) / 24); pts.push([c[0] + 20 * Math.cos(a), c[1] - 20 * Math.sin(a)]); }
    const mid = rad((a0 + a1) / 2);
    return <g><path d={`M${c[0]},${c[1]} ` + path(pts).replace('M', 'L') + ' Z'} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={2.5} /><text x={c[0] + 36 * Math.cos(mid)} y={c[1] - 36 * Math.sin(mid) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={color}>{round(value, 0)}°</text></g>;
  };
  const upperRight: [number, number] = [0, theta], lowerLeft: [number, number] = [180, 180 + theta], lowerRight: [number, number] = [180 + theta, 360];
  const topAngle = kind === 'corresponding' ? upperRight : kind === 'alternate' ? lowerLeft : lowerRight;
  const topValue = kind === 'co-interior' ? 180 - theta : theta;
  return <WidgetFrame title="Angles in parallel lines" footer={kind === 'co-interior' ? 'Co-interior angles (C/U shape) add up to 180°.' : `${kind === 'alternate' ? 'Alternate (Z shape)' : 'Corresponding (F shape)'} angles are equal.`}
    controls={<><Choice value={kind} options={[{ value: 'corresponding', label: 'Corresponding (F)' }, { value: 'alternate', label: 'Alternate (Z)' }, { value: 'co-interior', label: 'Co-interior (C)' }]} onChange={setKind} /><Slider label="Angle of the crossing line" value={theta} min={25} max={155} unit="°" onChange={setTheta} /></>}
    readouts={<Readouts items={[['top angle', `${round(topValue, 0)}°`], ['bottom angle', `${theta}°`], [kind === 'co-interior' ? 'sum' : 'difference', kind === 'co-interior' ? `${round(topValue + theta, 0)}°` : '0°']]} />}>
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill={INK}>
      {[y1, y2].map((y) => <g key={y}><line x1={10} y1={y} x2={W - 10} y2={y} stroke={INK} strokeWidth={2} /><path d={`M${W - 40},${y - 5} L${W - 32},${y} L${W - 40},${y + 5}`} fill="none" stroke={INK} strokeWidth={1.5} /></g>)}
      <line x1={T1[0]} y1={T1[1]} x2={T2[0]} y2={T2[1]} stroke={SOFT} strokeWidth={2} />
      {arc(P1, topAngle[0], topAngle[1], WARM, topValue)}
      {arc(P2, upperRight[0], upperRight[1], ACCENT, theta)}
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Sectors ─────────────────────────
export function SectorExplorer() {
  const [theta, setTheta] = useState(80); const [r, setR] = useState(9);
  const cx = 160, cy = 125, R = 90;
  const end: [number, number] = [cx + R * Math.cos(rad(theta)), cy - R * Math.sin(rad(theta))];
  const large = theta > 180 ? 1 : 0;
  const arcLen = (theta / 360) * 2 * Math.PI * r; const area = (theta / 360) * Math.PI * r * r;
  return <WidgetFrame title="Arc length and sector area" footer="A sector is a fraction θ/360 of the whole circle, so both formulas are that fraction of 2πr and πr²."
    controls={<><Slider label="Angle θ" value={theta} min={10} max={350} step={5} unit="°" onChange={setTheta} /><Slider label="Radius r" value={r} min={1} max={15} unit=" cm" onChange={setR} /></>}
    readouts={<Readouts items={[['fraction of circle', `${theta}/360`], ['arc length', `${round(arcLen)} cm`], ['sector area', `${round(area)} cm²`], ['perimeter', `${round(arcLen + 2 * r)} cm`], ['in terms of π', `${round((theta / 360) * 2 * r, 3)}π, ${round((theta / 360) * r * r, 3)}π`]]} />}>
    <svg viewBox="0 0 320 250" className="h-auto w-full" fill={INK}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={GRID} strokeWidth={1.5} strokeDasharray="4 4" />
      <path d={`M${cx},${cy} L${cx + R},${cy} A${R},${R} 0 ${large} 0 ${end[0]},${end[1]} Z`} fill={FILL} stroke={ACCENT} strokeWidth={2} />
      <path d={`M${cx + R},${cy} A${R},${R} 0 ${large} 0 ${end[0]},${end[1]}`} fill="none" stroke={WARM} strokeWidth={4} />
      <text x={cx + 26} y={cy - 8} fontSize={12} fill={ACCENT} fontWeight={700}>θ</text>
      <text x={cx + R / 2} y={cy + 16} textAnchor="middle" fontSize={12}>r = {r}</text>
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Transformations ─────────────────────────
type TransformKind = 'reflect-y' | 'reflect-x' | 'reflect-yx' | 'rot90' | 'rot-90' | 'rot180' | 'enlarge' | 'translate';
const FLAG: [number, number][] = [[1, 1], [1, 4], [3, 3.5], [1.5, 3], [1.5, 1]];
export function Transformations() {
  const [kind, setKind] = useState<TransformKind>('reflect-yx');
  const [k, setK] = useState(2); const [tx, setTx] = useState(-5); const [ty, setTy] = useState(-4);
  const plane = usePlane(-8, 8, -8, 8, 300, 300);
  const f = (x: number, y: number): [number, number] => {
    switch (kind) {
      case 'reflect-y': return [-x, y]; case 'reflect-x': return [x, -y]; case 'reflect-yx': return [y, x];
      case 'rot90': return [-y, x]; case 'rot-90': return [y, -x]; case 'rot180': return [-x, -y];
      case 'enlarge': return [k * x, k * y]; case 'translate': return [x + tx, y + ty];
    }
  };
  const describe: Record<TransformKind, string> = {
    'reflect-y': 'Reflection in the line x = 0 (the y-axis)', 'reflect-x': 'Reflection in the line y = 0 (the x-axis)', 'reflect-yx': 'Reflection in the line y = x',
    rot90: 'Rotation 90° anticlockwise about (0, 0)', 'rot-90': 'Rotation 90° clockwise about (0, 0)', rot180: 'Rotation 180° about (0, 0)',
    enlarge: `Enlargement, scale factor ${k}, centre (0, 0)`, translate: `Translation by the vector (${tx}, ${ty})`,
  };
  const obj = FLAG.map(([x, y]) => plane.map(x, y)); const img = FLAG.map(([x, y]) => { const [a, b] = f(x, y); return plane.map(a, b); });
  return <WidgetFrame title="Transformations" footer="To describe a single transformation fully you need every detail shown in the description above."
    controls={<><Choice value={kind} options={[{ value: 'reflect-y', label: 'Reflect x = 0' }, { value: 'reflect-x', label: 'Reflect y = 0' }, { value: 'reflect-yx', label: 'Reflect y = x' }, { value: 'rot90', label: 'Rotate 90° ↺' }, { value: 'rot-90', label: 'Rotate 90° ↻' }, { value: 'rot180', label: 'Rotate 180°' }, { value: 'enlarge', label: 'Enlarge' }, { value: 'translate', label: 'Translate' }]} onChange={setKind} />
      {kind === 'enlarge' && <Slider label="Scale factor" value={k} min={-2} max={2} step={0.5} onChange={(v) => setK(v === 0 ? 0.5 : v)} />}
      {kind === 'translate' && <><Slider label="Across" value={tx} min={-8} max={6} onChange={setTx} /><Slider label="Up" value={ty} min={-8} max={4} onChange={setTy} /></>}</>}
    readouts={<p className="rounded-lg bg-muted/60 p-3 text-sm font-semibold" data-testid="text-transformation">{describe[kind]}</p>}>
    <svg viewBox={`0 0 ${plane.W} ${plane.H}`} className="h-auto w-full" fill={INK}>
      {plane.grid}
      {kind === 'reflect-yx' && <line x1={plane.map(-8, -8)[0]} y1={plane.map(-8, -8)[1]} x2={plane.map(8, 8)[0]} y2={plane.map(8, 8)[1]} stroke={SOFT} strokeDasharray="5 4" />}
      <path d={path(obj) + ' Z'} fill={FILL} stroke={ACCENT} strokeWidth={2} /><text x={obj[1][0]} y={obj[1][1] - 6} fontSize={12} fontWeight={700} fill={ACCENT}>A</text>
      <path d={path(img) + ' Z'} fill="hsl(24 90% 50% / 0.15)" stroke={WARM} strokeWidth={2} /><text x={img[1][0]} y={img[1][1] - 6} fontSize={12} fontWeight={700} fill={WARM}>A′</text>
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Vectors ─────────────────────────
export function VectorExplorer() {
  const [a, setA] = useState<[number, number]>([3, 1]); const [b, setB] = useState<[number, number]>([1, 3]);
  const [show, setShow] = useState<'sum' | 'diff'>('sum');
  const plane = usePlane(-6, 7, -5, 7, 300, 280);
  const { map } = plane;
  const r: [number, number] = show === 'sum' ? [a[0] + b[0], a[1] + b[1]] : [a[0] - b[0], a[1] - b[1]];
  const arrow = (from: [number, number], to: [number, number], color: string, label: string, dashed = false) => { const [x1, y1] = map(...from); const [x2, y2] = map(...to); const ang = Math.atan2(y2 - y1, x2 - x1); return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2.5} strokeDasharray={dashed ? '5 4' : undefined} /><path d={`M${x2},${y2} L${x2 - 9 * Math.cos(ang - 0.4)},${y2 - 9 * Math.sin(ang - 0.4)} L${x2 - 9 * Math.cos(ang + 0.4)},${y2 - 9 * Math.sin(ang + 0.4)} Z`} fill={color} /><text x={(x1 + x2) / 2 + 6} y={(y1 + y2) / 2 - 6} fontSize={13} fontWeight={700} fill={color}>{label}</text></g>; };
  const col = (v: [number, number]) => `(${v[0]}, ${v[1]})`;
  return <WidgetFrame title="Adding and subtracting vectors" footer="a + b: follow a, then b. a − b = a + (−b): follow a, then go backwards along b. Magnitude = √(x² + y²)."
    controls={<><Choice value={show} options={[{ value: 'sum', label: 'a + b' }, { value: 'diff', label: 'a − b' }]} onChange={setShow} />
      <div className="grid grid-cols-2 gap-3"><Slider label="a across" value={a[0]} min={-5} max={5} onChange={(v) => setA([v, a[1]])} /><Slider label="a up" value={a[1]} min={-4} max={5} onChange={(v) => setA([a[0], v])} /><Slider label="b across" value={b[0]} min={-5} max={5} onChange={(v) => setB([v, b[1]])} /><Slider label="b up" value={b[1]} min={-4} max={5} onChange={(v) => setB([b[0], v])} /></div></>}
    readouts={<Readouts items={[['a', col(a)], ['b', col(b)], [show === 'sum' ? 'a + b' : 'a − b', col(r)], ['|a|', round(Math.hypot(...a), 3)], ['|b|', round(Math.hypot(...b), 3)], [`|${show === 'sum' ? 'a + b' : 'a − b'}|`, round(Math.hypot(...r), 3)]]} />}>
    <svg viewBox={`0 0 ${plane.W} ${plane.H}`} className="h-auto w-full" fill={INK}>
      {plane.grid}
      {arrow([0, 0], a, ACCENT, 'a')}
      {show === 'sum' ? arrow(a, r, '#6d28d9', 'b') : arrow(a, r, '#6d28d9', '−b')}
      {arrow([0, 0], r, WARM, show === 'sum' ? 'a + b' : 'a − b', true)}
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Averages ─────────────────────────
export function StatsExplorer() {
  const [raw, setRaw] = useState('6, 9, 4, 9, 12, 7, 9, 15');
  const stats = useMemo(() => {
    const data = raw.split(/[\s,;]+/).map(Number).filter((v) => Number.isFinite(v));
    if (!data.length) return null;
    const sorted = [...data].sort((x, y) => x - y); const n = sorted.length;
    const med = (arr: number[]) => (arr.length % 2 ? arr[(arr.length - 1) / 2] : (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2);
    const counts = new Map<number, number>(); sorted.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
    const top = Math.max(...counts.values()); const modes = [...counts.entries()].filter(([, c]) => c === top).map(([v]) => v);
    const lower = sorted.slice(0, Math.floor(n / 2)); const upper = sorted.slice(Math.ceil(n / 2));
    return { sorted, n, mean: sorted.reduce((s, v) => s + v, 0) / n, median: med(sorted), modes: top === 1 ? [] : modes, range: sorted[n - 1] - sorted[0], q1: lower.length ? med(lower) : sorted[0], q3: upper.length ? med(upper) : sorted[0], counts, top };
  }, [raw]);
  const W = 320, H = 150;
  return <WidgetFrame title="Mean, median, mode and range" footer="The dot plot shows each value. Notice how one big value drags the mean but hardly moves the median. (Quartiles here use the median of each half.)"
    controls={<label className="block text-xs font-medium">Your numbers (separated by commas or spaces)<input value={raw} onChange={(e) => setRaw(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm" data-testid="input-stats" /></label>}
    readouts={stats ? <Readouts items={[['n', stats.n], ['mean', round(stats.mean, 3)], ['median', stats.median], ['mode', stats.modes.length ? stats.modes.join(', ') : 'none'], ['range', stats.range], ['IQR', `${stats.q3} − ${stats.q1} = ${round(stats.q3 - stats.q1, 3)}`]]} /> : <p className="text-sm text-muted-foreground">Type some numbers.</p>}>
    {stats && (() => { const lo = stats.sorted[0], hi = stats.sorted[stats.n - 1]; const span = hi - lo || 1; const X = (v: number) => 20 + ((v - lo) / span) * (W - 40); return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill={INK}>
      <line x1={20} y1={H - 30} x2={W - 20} y2={H - 30} stroke={INK} />
      {[...stats.counts.entries()].map(([v, c]) => Array.from({ length: c }, (_, i) => <circle key={`${v}-${i}`} cx={X(v)} cy={H - 40 - i * 11} r={4.5} fill={ACCENT} />))}
      {[...stats.counts.keys()].map((v) => <text key={v} x={X(v)} y={H - 14} textAnchor="middle" fontSize={10} fill={SOFT}>{v}</text>)}
      <line x1={X(stats.mean)} y1={14} x2={X(stats.mean)} y2={H - 30} stroke={WARM} strokeWidth={2} strokeDasharray="4 3" /><text x={X(stats.mean)} y={11} textAnchor="middle" fontSize={10} fill={WARM}>mean</text>
      <line x1={X(stats.median)} y1={24} x2={X(stats.median)} y2={H - 30} stroke={INK} strokeWidth={2} /><text x={X(stats.median)} y={22} textAnchor="middle" fontSize={10}>median</text>
    </svg>; })()}
  </WidgetFrame>;
}
