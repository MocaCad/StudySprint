import { useEffect, useRef, useState } from 'react';
import { CircuitDiagram } from '../diagram';
import { ACCENT, Choice, FILL, GRID, INK, Readouts, SOFT, Slider, WARM, WidgetFrame, deg, path, rad, round } from './controls';

// ───────────────────────── Waves ─────────────────────────
export function WaveExplorer() {
  const [amp, setAmp] = useState(2); const [freq, setFreq] = useState(1); const [speed, setSpeed] = useState(4);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) { last.current = null; return; }
    let id = 0;
    const tick = (now: number) => { if (last.current !== null) setT((v) => v + (now - last.current!) / 1000); last.current = now; id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  const lambda = speed / freq;
  const W = 320, H = 200, L = 30, R = 10, mid = 100, xs = (W - L - R) / 10, ys = 16;
  const pts: [number, number][] = [];
  for (let k = 0; k <= 200; k += 1) { const x = (10 * k) / 200; pts.push([L + x * xs, mid - amp * ys * Math.sin(2 * Math.PI * (x / lambda - freq * t))]); }
  const crestX = (() => { for (let x = 0; x < 10; x += 0.01) { const phase = x / lambda - freq * t; const frac = phase - Math.floor(phase); if (Math.abs(frac - 0.25) < 0.004) return x; } return null; })();
  return <WidgetFrame title="Transverse wave" footer="Wave speed = frequency × wavelength (v = fλ). Raising the frequency at the same speed squeezes the waves closer together. Amplitude doesn't change the speed."
    controls={<><Slider label="Amplitude" value={amp} min={0.5} max={4} step={0.5} unit=" m" onChange={setAmp} /><Slider label="Frequency f" value={freq} min={0.25} max={3} step={0.25} unit=" Hz" onChange={setFreq} /><Slider label="Wave speed v" value={speed} min={1} max={10} step={0.5} unit=" m/s" onChange={setSpeed} /><button type="button" onClick={() => setPlaying((p) => !p)} className="glass-button px-3 py-1.5 text-xs">{playing ? 'Pause' : 'Play'}</button></>}
    readouts={<Readouts items={[['wavelength λ = v/f', `${round(lambda)} m`], ['period T = 1/f', `${round(1 / freq)} s`], ['waves on screen', round(10 / lambda, 1)]]} />}>
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill={INK}>
      <line x1={L} y1={mid} x2={W - R} y2={mid} stroke={GRID} strokeWidth={1.5} />
      <path d={path(pts)} fill="none" stroke={ACCENT} strokeWidth={2.5} />
      {crestX !== null && crestX + lambda <= 10 && <g><line x1={L + crestX * xs} y1={mid - amp * ys - 10} x2={L + (crestX + lambda) * xs} y2={mid - amp * ys - 10} stroke={WARM} strokeWidth={2} /><text x={L + (crestX + lambda / 2) * xs} y={mid - amp * ys - 16} textAnchor="middle" fontSize={12} fill={WARM} fontWeight={700}>λ</text></g>}
      <line x1={L - 10} y1={mid} x2={L - 10} y2={mid - amp * ys} stroke={INK} strokeWidth={1.5} /><text x={L - 14} y={mid - (amp * ys) / 2} textAnchor="end" fontSize={11}>A</text>
      <text x={W - R} y={H - 8} textAnchor="end" fontSize={11} fill={SOFT}>distance (0–10 m)</text>
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Series and parallel circuits ─────────────────────────
export function CircuitExplorer() {
  const [mode, setMode] = useState<'series' | 'parallel'>('series');
  const [emf, setEmf] = useState(12); const [r1, setR1] = useState(4); const [r2, setR2] = useState(8);
  const total = mode === 'series' ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const I = emf / total;
  const I1 = mode === 'series' ? I : emf / r1; const I2 = mode === 'series' ? I : emf / r2;
  const V1 = I1 * r1; const V2 = I2 * r2;
  const label = (n: number, u: string) => `${round(n, 2)} ${u}`;
  return <WidgetFrame title="Series and parallel resistors" footer={mode === 'series' ? 'Series: the same current flows through everything and the voltages add up to the supply. Total R = R₁ + R₂.' : 'Parallel: each branch gets the full supply voltage and the currents add up. The total resistance is LESS than either resistor.'}
    controls={<><Choice value={mode} options={[{ value: 'series', label: 'Series' }, { value: 'parallel', label: 'Parallel' }]} onChange={setMode} /><Slider label="Supply e.m.f." value={emf} min={1} max={24} unit=" V" onChange={setEmf} /><Slider label="R₁" value={r1} min={1} max={30} unit=" Ω" onChange={setR1} /><Slider label="R₂" value={r2} min={1} max={30} unit=" Ω" onChange={setR2} /></>}
    readouts={<Readouts items={[['total resistance', label(total, 'Ω')], ['supply current', label(I, 'A')], ['current in R₁', label(I1, 'A')], ['current in R₂', label(I2, 'A')], ['p.d. across R₁', label(V1, 'V')], ['p.d. across R₂', label(V2, 'V')], ['total power', label(emf * I, 'W')]]} />}>
    <CircuitDiagram series={mode === 'series' ? [{ t: 'battery', label: `${emf} V` }, { t: 'ammeter', label: label(I, 'A') }, { t: 'resistor', label: `R₁ = ${r1} Ω` }, { t: 'resistor', label: `R₂ = ${r2} Ω` }] : [{ t: 'battery', label: `${emf} V` }, { t: 'ammeter', label: label(I, 'A') }]} parallel={mode === 'parallel' ? [[{ t: 'resistor', label: `R₁ = ${r1} Ω` }], [{ t: 'resistor', label: `R₂ = ${r2} Ω` }]] : undefined} />
  </WidgetFrame>;
}

// ───────────────────────── Speed–time graph ─────────────────────────
export function MotionGraph() {
  const [v, setV] = useState(12); const [t1, setT1] = useState(20); const [t2, setT2] = useState(60); const [t3, setT3] = useState(30);
  const total = t1 + t2 + t3; const dist = 0.5 * t1 * v + t2 * v + 0.5 * t3 * v;
  const W = 320, H = 210, L = 36, B = 30, T = 14, R = 10;
  const maxT = 140, maxV = 30;
  const X = (t: number) => L + (t / maxT) * (W - L - R); const Y = (s: number) => H - B - (s / maxV) * (H - B - T);
  const shape: [number, number][] = [[X(0), Y(0)], [X(t1), Y(v)], [X(t1 + t2), Y(v)], [X(total), Y(0)]];
  return <WidgetFrame title="Speed–time graph" footer="Gradient = acceleration. Area under the graph = distance travelled (two triangles and a rectangle, or one trapezium)."
    controls={<><Slider label="Top speed" value={v} min={2} max={30} unit=" m/s" onChange={setV} /><Slider label="Speeding up for" value={t1} min={2} max={40} unit=" s" onChange={setT1} /><Slider label="Steady speed for" value={t2} min={0} max={60} unit=" s" onChange={setT2} /><Slider label="Slowing down for" value={t3} min={2} max={40} unit=" s" onChange={setT3} /></>}
    readouts={<Readouts items={[['acceleration', `${round(v / t1, 3)} m/s²`], ['deceleration', `${round(v / t3, 3)} m/s²`], ['distance', `${round(dist, 1)} m`], ['total time', `${total} s`], ['average speed', `${round(dist / total, 2)} m/s`]]} />}>
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill={INK}>
      {[0, 10, 20, 30].map((s) => <g key={s}><line x1={L} y1={Y(s)} x2={W - R} y2={Y(s)} stroke={GRID} /><text x={L - 5} y={Y(s) + 4} textAnchor="end" fontSize={10} fill={SOFT}>{s}</text></g>)}
      {[0, 20, 40, 60, 80, 100, 120, 140].map((t) => <text key={t} x={X(t)} y={H - B + 14} textAnchor="middle" fontSize={10} fill={SOFT}>{t}</text>)}
      <path d={path(shape) + ' Z'} fill={FILL} stroke="none" />
      <path d={path(shape)} fill="none" stroke={ACCENT} strokeWidth={2.5} />
      <line x1={L} y1={H - B} x2={W - R} y2={H - B} stroke={INK} /><line x1={L} y1={T} x2={L} y2={H - B} stroke={INK} />
      <text x={W - R} y={H - 3} textAnchor="end" fontSize={11} fontStyle="italic">time (s)</text><text x={L + 4} y={T + 8} fontSize={11} fontStyle="italic">speed (m/s)</text>
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Half-life ─────────────────────────
export function HalfLife() {
  const [half, setHalf] = useState(5); const [t, setT] = useState(10);
  const N0 = 800; const N = N0 * Math.pow(0.5, t / half);
  const W = 320, H = 210, L = 40, B = 30, T = 12, R = 10; const maxT = 30;
  const X = (x: number) => L + (x / maxT) * (W - L - R); const Y = (n: number) => H - B - (n / N0) * (H - B - T);
  const pts: [number, number][] = []; for (let k = 0; k <= 150; k += 1) { const x = (maxT * k) / 150; pts.push([X(x), Y(N0 * Math.pow(0.5, x / half))]); }
  const marks = Array.from({ length: Math.floor(maxT / half) }, (_, i) => (i + 1) * half);
  return <WidgetFrame title="Radioactive decay and half-life" footer="After every half-life the count rate halves: 800 → 400 → 200 → 100. It never quite reaches zero, and you can't predict when any single nucleus will decay."
    controls={<><Slider label="Half-life" value={half} min={1} max={10} unit=" min" onChange={setHalf} /><Slider label="Time" value={t} min={0} max={maxT} unit=" min" onChange={setT} /></>}
    readouts={<Readouts items={[['half-lives passed', round(t / half, 2)], ['count rate', `${round(N, 1)} counts/min`], ['fraction left', `${round((N / N0) * 100, 1)}%`]]} />}>
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill={INK}>
      {[0, 200, 400, 600, 800].map((n) => <g key={n}><line x1={L} y1={Y(n)} x2={W - R} y2={Y(n)} stroke={GRID} /><text x={L - 5} y={Y(n) + 4} textAnchor="end" fontSize={10} fill={SOFT}>{n}</text></g>)}
      {marks.map((m) => <g key={m}><line x1={X(m)} y1={Y(N0 * Math.pow(0.5, m / half))} x2={X(m)} y2={H - B} stroke={WARM} strokeDasharray="3 3" /></g>)}
      <path d={path(pts)} fill="none" stroke={ACCENT} strokeWidth={2.5} />
      <circle cx={X(t)} cy={Y(N)} r={5} fill={WARM} />
      <line x1={L} y1={H - B} x2={W - R} y2={H - B} stroke={INK} /><line x1={L} y1={T} x2={L} y2={H - B} stroke={INK} />
      {[0, 10, 20, 30].map((x) => <text key={x} x={X(x)} y={H - B + 14} textAnchor="middle" fontSize={10} fill={SOFT}>{x}</text>)}
      <text x={W - R} y={H - 3} textAnchor="end" fontSize={11} fontStyle="italic">time (min)</text>
    </svg>
  </WidgetFrame>;
}

// ───────────────────────── Refraction ─────────────────────────
export function Refraction() {
  const [i, setI] = useState(40); const [n, setN] = useState(1.5); const [into, setInto] = useState<'into' | 'out'>('into');
  const n1 = into === 'into' ? 1 : n; const n2 = into === 'into' ? n : 1;
  const s = (n1 * Math.sin(rad(i))) / n2; const tir = s > 1; const r = tir ? NaN : deg(Math.asin(s));
  const critical = deg(Math.asin(1 / n));
  const W = 320, H = 240, cx = 160, cy = 120, len = 105;
  const inc: [number, number] = [cx - len * Math.sin(rad(i)), cy - len * Math.cos(rad(i))];
  const ref: [number, number] = [cx + len * Math.sin(rad(i)), cy - len * Math.cos(rad(i))];
  const out: [number, number] = tir ? ref : [cx + len * Math.sin(rad(r)), cy + len * Math.cos(rad(r))];
  return <WidgetFrame title="Refraction and total internal reflection" footer="Light bends TOWARDS the normal going into a denser material and AWAY from it coming out. Coming out, if the angle of incidence is bigger than the critical angle, all the light reflects back (total internal reflection). n = sin i ÷ sin r and sin c = 1/n."
    controls={<><Choice value={into} options={[{ value: 'into', label: 'Air → material' }, { value: 'out', label: 'Material → air' }]} onChange={setInto} /><Slider label="Angle of incidence" value={i} min={0} max={89} unit="°" onChange={setI} /><Slider label="Refractive index n" value={n} min={1.1} max={2.4} step={0.01} onChange={setN} /></>}
    readouts={<Readouts items={[['angle of refraction', tir ? 'none' : `${round(r, 1)}°`], ['critical angle', `${round(critical, 1)}°`], ['what happens', tir ? 'total internal reflection' : into === 'into' ? 'bends towards normal' : 'bends away from normal']]} />}>
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill={INK}>
      <rect x={0} y={cy} width={W} height={H - cy} fill={into === 'into' ? 'hsl(200 80% 60% / 0.18)' : 'none'} />
      <rect x={0} y={0} width={W} height={cy} fill={into === 'out' ? 'hsl(200 80% 60% / 0.18)' : 'none'} />
      <line x1={0} y1={cy} x2={W} y2={cy} stroke={INK} strokeWidth={1.5} />
      <line x1={cx} y1={10} x2={cx} y2={H - 10} stroke={SOFT} strokeDasharray="5 4" /><text x={cx + 4} y={20} fontSize={10} fill={SOFT}>normal</text>
      <text x={8} y={cy - 8} fontSize={11} fill={SOFT}>{into === 'into' ? 'air' : `material (n = ${n})`}</text><text x={8} y={cy + 18} fontSize={11} fill={SOFT}>{into === 'into' ? `material (n = ${n})` : 'air'}</text>
      <line x1={inc[0]} y1={inc[1]} x2={cx} y2={cy} stroke={WARM} strokeWidth={2.5} />
      <line x1={cx} y1={cy} x2={out[0]} y2={out[1]} stroke={tir ? WARM : ACCENT} strokeWidth={2.5} />
      {!tir && <line x1={cx} y1={cy} x2={ref[0]} y2={ref[1]} stroke={WARM} strokeWidth={1} strokeOpacity={0.35} />}
    </svg>
  </WidgetFrame>;
}
