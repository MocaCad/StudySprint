import { useMemo, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus, Power, RotateCcw, Save, Timer } from 'lucide-react';
import { DataTable, LabButton, LabFrame, LabGraph, LabRow, LabSlider, LAB_ACCENT, LAB_GLASS, LAB_INK, LAB_LINE, LAB_SOFT, LAB_WATER, ReadingCheck, Ticks, bestFit, clamp, fix, pickOne, rnd, useTicker } from './lab-kit';

const G = 9.81;

// ───────────────────────────── micrometer ─────────────────────────────

/** Close the jaws on a wire with the ratchet, read sleeve + thimble, allow for the zero error. */
export function MicrometerLab() {
  const [d, setD] = useState(() => Math.round(rnd(60, 790)) / 100);
  const [zero, setZero] = useState(0);
  const [wire, setWire] = useState(true);
  const [open, setOpen] = useState(9);
  const reading = +(open + zero).toFixed(2);
  const touching = wire ? Math.abs(open - d) < 1e-6 : open < 1e-6;
  const turn = (by: number) => setOpen((o) => +clamp(o + by, wire ? d : 0, 10).toFixed(2));
  const ratchet = () => setOpen(wire ? d : 0);
  const fresh = () => { setD(Math.round(rnd(60, 790)) / 100); setOpen(9); };
  // drawing
  const px = 19; const x0 = 130; const edge = x0 + clamp(reading, -0.5, 10.5) * px;
  const thimbleUnits = ((reading * 100) % 50 + 50) % 50;
  const jaw = 66 + open * 4.2;
  return <LabFrame title="Micrometer screw gauge" testId="lab-micrometer"
    goal={<>Check the zero first (take the wire out, close the jaws with the ratchet). Then measure the wire: sleeve reading + thimble reading − zero error.</>}
    stage={<svg viewBox="36 56 320 104" className="lab-svg">
      {/* frame */}
      <path d="M58 96 L58 160 Q58 178 76 178 L118 178 L118 120" fill="none" stroke={LAB_INK} strokeWidth={7} strokeLinecap="round" />
      <rect x={50} y={84} width={16} height={24} fill={LAB_SOFT} />
      <rect x={jaw} y={88} width={x0 - jaw} height={16} fill={LAB_SOFT} opacity={0.75} />
      {wire && <circle cx={66 + (d * 4.2) / 2} cy={96} r={(d * 4.2) / 2} fill="hsl(28 70% 50%)" stroke={LAB_INK} strokeWidth={0.6} />}
      {/* sleeve with mm ticks above and half-mm below the datum line */}
      <rect x={x0} y={84} width={200} height={24} fill="hsl(var(--muted))" stroke={LAB_LINE} />
      <line x1={x0} x2={x0 + 200} y1={96} y2={96} stroke={LAB_INK} strokeWidth={1} />
      {Array.from({ length: 21 }, (_, i) => { const x = x0 + (i / 2) * px; if (x > edge) return null; const whole = i % 2 === 0; return <g key={i}><line x1={x} x2={x} y1={96} y2={whole ? 86 : 104} stroke={LAB_INK} strokeWidth={whole && (i / 2) % 5 === 0 ? 1.4 : 0.9} />{whole && (i / 2) % 5 === 0 && <text x={x} y={82} fontSize={9} textAnchor="middle" fill={LAB_INK}>{i / 2}</text>}</g>; })}
      {/* thimble */}
      <rect x={edge} y={70} width={70} height={52} rx={4} fill="hsl(var(--card))" stroke={LAB_INK} strokeWidth={1.2} />
      <rect x={edge + 70} y={78} width={26} height={36} rx={3} fill={LAB_SOFT} opacity={0.6} />
      {Array.from({ length: 11 }, (_, k) => { const u = Math.round(thimbleUnits) - 5 + k; const y = 96 + (u - thimbleUnits) * 4.6; const val = ((u % 50) + 50) % 50; return <g key={k}><line x1={edge} x2={edge + (val % 5 === 0 ? 12 : 7)} y1={y} y2={y} stroke={LAB_INK} strokeWidth={0.9} />{val % 5 === 0 && <text x={edge + 15} y={y + 3} fontSize={8} fill={LAB_INK}>{val}</text>}</g>; })}
      <text x={x0} y={150} fontSize={9} fill={touching ? 'hsl(142 60% 38%)' : LAB_SOFT}>{touching ? 'Ratchet clicks: the jaws are closed on the wire' : wire ? 'Turn the thimble until the ratchet clicks' : 'No wire: close the jaws to check the zero'}</text>
    </svg>}
    side={<div className="space-y-3">
      <LabRow>
        <LabButton onClick={() => turn(-0.5)} testId="mic-close-big"><Minus size={13} /> 0.5 mm</LabButton>
        <LabButton onClick={() => turn(-0.01)}><Minus size={13} /> 0.01</LabButton>
        <LabButton onClick={() => turn(0.01)}><Plus size={13} /> 0.01</LabButton>
        <LabButton onClick={() => turn(0.5)}><Plus size={13} /> 0.5 mm</LabButton>
      </LabRow>
      <LabRow>
        <LabButton kind="primary" onClick={ratchet} testId="mic-ratchet">Use the ratchet</LabButton>
        <LabButton onClick={() => { setWire(!wire); setOpen(9); }} active={!wire}>{wire ? 'Take the wire out' : 'Put the wire back'}</LabButton>
      </LabRow>
      <LabRow>
        <LabButton onClick={() => setZero(zero ? 0 : pickOne([0.01, 0.02, 0.03, -0.01, -0.02]))} active={zero !== 0}>{zero ? 'Worn micrometer (has a zero error)' : 'Perfect micrometer'}</LabButton>
        <LabButton onClick={fresh}><RotateCcw size={13} /> New wire</LabButton>
      </LabRow>
      <ReadingCheck label="Scale reading" unit="mm" truth={reading} tol={0.005} hint="Sleeve (whole and half mm showing) + thimble line on the datum ÷ 100." testId="mic-check-reading" />
      {wire && touching && <ReadingCheck label="Diameter of the wire" unit="mm" truth={d} tol={0.005} hint="Subtract the zero error (a negative zero error is added)." testId="mic-check-d" />}
    </div>} />;
}

// ───────────────────────────── pendulum ─────────────────────────────

/** A real swinging pendulum (the full equation of motion, not a fixed period) and a stop-watch you work yourself. */
export function PendulumLab() {
  const [l, setL] = useState(0.6);
  const [amp, setAmp] = useState(10);
  const [running, setRunning] = useState(true);
  const s = useRef({ th: (10 * Math.PI) / 180, w: 0, t: 0, lastSide: 1, passes: 0 });
  const [, force] = useState(0);
  const [watch, setWatch] = useState<{ on: boolean; t: number; n: number }>({ on: false, t: 0, n: 0 });
  const [rows, setRows] = useState<[number, number, number][]>([]);
  const reset = (len = l, a = amp) => { s.current = { th: (a * Math.PI) / 180, w: 0, t: 0, lastSide: 1, passes: 0 }; setWatch({ on: false, t: 0, n: 0 }); void len; };
  useTicker(running, (dt) => {
    const st = s.current; const steps = 20; const h = dt / steps;
    for (let i = 0; i < steps; i++) { st.w += (-(G / l) * Math.sin(st.th)) * h; st.th += st.w * h; }
    st.t += dt;
    // one oscillation = passing the marker (lowest point) going the same way again
    const side = Math.sign(st.th) || st.lastSide;
    if (side !== st.lastSide && st.w > 0) setWatch((w) => (w.on ? { ...w, n: w.n + 1 } : w));
    st.lastSide = side;
    setWatch((w) => (w.on ? { ...w, t: w.t + dt } : w));
    force((n) => (n + 1) % 1000);
  });
  const L = 40 + l * 190; const bx = 180 + L * Math.sin(s.current.th); const by = 18 + L * Math.cos(s.current.th);
  const pts = rows.map(([len, , T]) => [len, T * T] as [number, number]);
  const fit = bestFit(pts, true);
  return <LabFrame title="Simple pendulum" testId="lab-pendulum"
    goal={<>Start the stop-watch as the bob passes the marker, stop it after 20 oscillations, then record. Repeat for different lengths and watch T² against l come out as a straight line.</>}
    stage={<svg viewBox="0 0 360 290" className="lab-svg">
      <rect x={120} y={10} width={120} height={8} fill={LAB_SOFT} />
      <line x1={180} y1={18} x2={bx} y2={by} stroke={LAB_INK} strokeWidth={1.2} />
      <circle cx={bx} cy={by} r={9} fill={LAB_ACCENT} />
      <line x1={180} y1={18 + L + 14} x2={180} y2={18 + L + 34} stroke="hsl(0 70% 50%)" strokeWidth={3} />
      <text x={186} y={18 + L + 32} fontSize={9} fill={LAB_SOFT}>fiducial marker</text>
      <text x={14} y={20} fontSize={10} fill={LAB_SOFT}>l = {l.toFixed(2)} m</text>
    </svg>}
    side={<div className="space-y-3">
      <div className="lab-watch flex-wrap" data-testid="pendulum-watch"><Timer size={16} /> <span className="font-mono text-2xl">{watch.t.toFixed(2)}</span> s <span className="ml-auto text-xs">oscillations: <strong className="text-base">{watch.n}</strong></span></div>
      <LabRow>
        <LabButton kind="primary" onClick={() => setWatch((w) => ({ ...w, on: !w.on, ...(w.on ? {} : w.t === 0 ? { n: 0 } : {}) }))} testId="pendulum-startstop">{watch.on ? <><Pause size={13} /> Stop</> : <><Play size={13} /> Start</>}</LabButton>
        <LabButton onClick={() => setWatch({ on: false, t: 0, n: 0 })}>Reset watch</LabButton>
        <LabButton onClick={() => { if (watch.t > 0 && watch.n > 0) { setRows((r) => [...r, [l, +watch.t.toFixed(1), +(watch.t / watch.n).toFixed(3)]]); setWatch({ on: false, t: 0, n: 0 }); } }} disabled={watch.on || watch.n === 0} testId="pendulum-record"><Save size={13} /> Record</LabButton>
      </LabRow>
      <LabSlider label="Length l" value={l} min={0.2} max={1.2} step={0.05} unit=" m" onChange={(v) => { setL(v); reset(v); }} testId="pendulum-length" show={l.toFixed(2)} />
      <LabSlider label="Release angle" value={amp} min={5} max={40} step={1} unit="°" onChange={(v) => { setAmp(v); reset(l, v); }} />
      <LabButton onClick={() => setRunning(!running)}>{running ? 'Freeze' : 'Let it swing'}</LabButton>
      <DataTable head={['l / m', `time / s`, 'T / s', 'T² / s²']} rows={rows.map(([len, t, T]) => [len.toFixed(2), t.toFixed(1), T.toFixed(2), (T * T).toFixed(2)])} onClear={() => setRows([])} />
    </div>}
    footer={rows.length > 0 && <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
      <LabGraph xLabel="l / m" yLabel="T² / s²" series={[{ points: pts, fit: 'origin' }]} xMax={1.3} />
      <p className="text-sm">{fit ? <>Gradient = <strong>{fit.m.toFixed(2)} s²/m</strong>. Theory: T² = (4π²/g) l, so g = 4π² ÷ gradient = <strong>{(4 * Math.PI ** 2 / fit.m).toFixed(1)} m/s²</strong>. Big swings (over about 15°) make T a little longer.</> : 'Record at least two lengths to draw the line.'}</p>
    </div>} />;
}

// ───────────────────────────── density by displacement ─────────────────────────────

const ROCKS = [{ name: 'stone', rho: 2.65, fill: 'hsl(30 12% 52%)' }, { name: 'aluminium block', rho: 2.70, fill: 'hsl(210 10% 75%)' }, { name: 'brass weight', rho: 8.5, fill: 'hsl(45 70% 50%)' }, { name: 'glass marble', rho: 2.5, fill: 'hsl(190 60% 70%)' }, { name: 'iron bolt', rho: 7.87, fill: 'hsl(220 8% 40%)' }] as const;

/** Lower an object into a measuring cylinder and read both water levels at the bottom of the meniscus. */
export function DensityLab() {
  const [rock, setRock] = useState(() => pickOne(ROCKS));
  const [vol, setVol] = useState(() => Math.round(rnd(8, 26)));
  const [v1] = useState(() => pickOne([40, 50, 60]));
  const [state, setState] = useState<'out' | 'lowering' | 'in' | 'splashed'>('out');
  const [depth, setDepth] = useState(0);
  const [bubble, setBubble] = useState(false);
  const mass = +(rock.rho * vol).toFixed(1);
  const lost = state === 'splashed' ? 3 : 0;
  const level = v1 - lost + (bubble ? 1 : 0) + vol * depth;
  useTicker(state === 'lowering', (dt) => setDepth((dd) => { const n = Math.min(1, dd + dt * 0.7); if (n >= 1) setState('in'); return n; }));
  const fresh = () => { setRock(pickOne(ROCKS)); setVol(Math.round(rnd(8, 26))); setState('out'); setDepth(0); setBubble(false); };
  const cyl = { x: 120, top: 26, bottom: 266, w: 64 }; const yOf = (v: number) => cyl.bottom - (v / 100) * (cyl.bottom - cyl.top);
  const ly = yOf(level);
  const zoomV = Math.round(level);
  return <LabFrame title="Density by displacement" testId="lab-density"
    goal={<>Read the water level, lower the {rock.name} in on its thread, read the new level. Volume = V₂ − V₁; density = mass ÷ volume.</>}
    stage={<svg viewBox="0 0 360 290" className="lab-svg">
      <rect x={cyl.x} y={cyl.top} width={cyl.w} height={cyl.bottom - cyl.top} fill={LAB_GLASS} stroke={LAB_INK} strokeWidth={1.2} />
      <path d={`M${cyl.x} ${ly} Q${cyl.x + cyl.w / 2} ${ly + 5} ${cyl.x + cyl.w} ${ly} L${cyl.x + cyl.w} ${cyl.bottom} L${cyl.x} ${cyl.bottom} Z`} fill={LAB_WATER} />
      <Ticks x={cyl.x} y0={cyl.top} y1={cyl.bottom} v0={100} v1={0} minor={2} major={10} label side={-1} />
      {state !== 'out' && <rect x={cyl.x + 18} y={yOf(v1) - 30 + depth * (cyl.bottom - 30 - yOf(v1) + 20)} width={28} height={22} rx={6} fill={rock.fill} stroke={LAB_INK} strokeWidth={0.6} />}
      {state !== 'out' && <line x1={cyl.x + 32} y1={4} x2={cyl.x + 32} y2={yOf(v1) - 30 + depth * (cyl.bottom - 30 - yOf(v1) + 20)} stroke={LAB_SOFT} />}
      {bubble && <circle cx={cyl.x + 48} cy={cyl.bottom - 22} r={4} fill="#fff" opacity={0.8} />}
      {state === 'splashed' && <text x={cyl.x - 6} y={cyl.top - 8} fontSize={10} fill="hsl(0 70% 50%)">Splash! Some water jumped out.</text>}
      {/* magnifier on the meniscus */}
      <g transform="translate(230 40)">
        <rect width={110} height={120} rx={10} fill="hsl(var(--card))" stroke={LAB_LINE} />
        <text x={8} y={14} fontSize={9} fill={LAB_SOFT}>close-up, eye level</text>
        {Array.from({ length: 9 }, (_, i) => { const v = zoomV + 4 - i; const y = 24 + i * 11; return <g key={i}><line x1={8} x2={v % 5 === 0 ? 30 : 20} y1={y} y2={y} stroke={LAB_INK} strokeWidth={v % 5 === 0 ? 1.2 : 0.7} />{v % 5 === 0 && <text x={33} y={y + 3} fontSize={9} fill={LAB_INK}>{v}</text>}</g>; })}
        <path d={`M8 ${24 + (zoomV + 4 - level) * 11 - 6} Q55 ${24 + (zoomV + 4 - level) * 11 + 1} 102 ${24 + (zoomV + 4 - level) * 11 - 6}`} fill="none" stroke="hsl(205 85% 45%)" strokeWidth={2} />
      </g>
      <g transform="translate(230 190)"><rect width={110} height={44} rx={6} fill={LAB_SOFT} opacity={0.35} /><rect x={20} y={8} width={70} height={22} rx={3} fill="hsl(150 30% 12%)" /><text x={55} y={24} fontSize={13} textAnchor="middle" fill="hsl(120 80% 65%)" fontFamily="monospace">{state === 'out' ? `${mass.toFixed(1)} g` : '-- g'}</text><text x={55} y={40} fontSize={8} textAnchor="middle" fill={LAB_SOFT}>balance (weigh it first)</text></g>
    </svg>}
    side={<div className="space-y-3">
      <LabRow>
        <LabButton kind="primary" onClick={() => { setState('lowering'); setDepth(0); }} disabled={state !== 'out'} testId="density-lower">Lower it gently on a thread</LabButton>
        <LabButton kind="warn" onClick={() => { setState('splashed'); setDepth(1); }} disabled={state !== 'out'}>Drop it in</LabButton>
      </LabRow>
      <LabRow>
        <LabButton onClick={() => setBubble(!bubble)} disabled={state === 'out'} active={bubble}>{bubble ? 'Air bubble stuck to it' : 'Add a stuck bubble'}</LabButton>
        <LabButton onClick={() => setBubble(false)} disabled={!bubble}>Tap the cylinder</LabButton>
        <LabButton onClick={fresh}><RotateCcw size={13} /> New object</LabButton>
      </LabRow>
      <p className="text-xs text-muted-foreground">Object: {rock.name}. Mass {mass.toFixed(1)} g.</p>
      <ReadingCheck label="V₁ (before)" unit="cm³" truth={v1} tol={0.5} testId="density-v1" />
      {state === 'in' && !bubble && <ReadingCheck label="V₂ (after)" unit="cm³" truth={v1 + vol} tol={0.5} testId="density-v2" />}
      {state === 'in' && !bubble && <ReadingCheck label="Density" unit="g/cm³" truth={mass / vol} tol={0.06} hint="mass ÷ (V₂ − V₁)." testId="density-rho" />}
      {(state === 'splashed' || bubble) && <p className="lab-verdict is-wrong">{state === 'splashed' ? 'Water was lost, so V₂ − V₁ is too small and the density comes out too big. Lower it on a thread.' : 'The bubble adds volume, so the density comes out too small. Tap the cylinder.'}</p>}
      <p className="text-xs text-muted-foreground">Book value for {rock.name}: {rock.rho} g/cm³. Within 10%? Find the difference ÷ book value.</p>
    </div>} />;
}

// ───────────────────────────── spring ─────────────────────────────

/** Load a spring 1 N at a time, read the pointer on the metre rule, and plot extension against load. */
export function SpringLab() {
  const [k] = useState(() => +rnd(0.9, 1.8).toFixed(2)); // cm per N
  const [limit] = useState(() => pickOne([5, 6]));
  const [l0] = useState(() => +rnd(10, 18).toFixed(1));
  const [load, setLoad] = useState(0);
  const [maxLoad, setMaxLoad] = useState(0);
  const [rows, setRows] = useState<[number, number][]>([]);
  const ext = (F: number) => k * F + (F > limit ? 0.6 * k * (F - limit) ** 2 : 0) + (maxLoad > limit + 1 ? 0.25 * k * (maxLoad - limit - 1) : 0);
  const pointer = +(l0 + ext(load)).toFixed(1);
  const add = (by: number) => { const n = clamp(load + by, 0, 9); setLoad(n); setMaxLoad((m) => Math.max(m, n)); };
  const pxPerCm = 6; const ry = (cm: number) => 20 + cm * pxPerCm;
  const coils = 14; const top = 20; const bottom = ry(pointer) - 26;
  const springPath = Array.from({ length: coils * 2 + 1 }, (_, i) => `${i ? 'L' : 'M'}${150 + (i % 2 ? 14 : -14) * (i === 0 || i === coils * 2 ? 0 : 1)},${top + ((bottom - top) * i) / (coils * 2)}`).join(' ');
  return <LabFrame title="Stretching a spring" testId="lab-spring"
    goal={<>Add loads one at a time and record the pointer reading. Extension = reading − reading with no load. Past the limit of proportionality the line curves; overload it and it never comes back.</>}
    stage={<svg viewBox="0 0 360 300" className="lab-svg">
      <rect x={100} y={8} width={100} height={10} fill={LAB_SOFT} />
      <path d={springPath} fill="none" stroke={LAB_INK} strokeWidth={1.6} />
      <line x1={150} y1={bottom} x2={150} y2={bottom + 8} stroke={LAB_INK} />
      {Array.from({ length: load }, (_, i) => <rect key={i} x={132} y={bottom + 8 + i * 7} width={36} height={6} rx={1} fill={LAB_ACCENT} opacity={0.85} />)}
      <line x1={150} y1={ry(pointer)} x2={226} y2={ry(pointer)} stroke="hsl(0 70% 50%)" strokeWidth={1.6} />
      <rect x={226} y={14} width={22} height={276} fill="hsl(45 80% 75% / .5)" stroke={LAB_LINE} />
      <Ticks x={226} y0={ry(0)} y1={ry(45)} v0={0} v1={45} minor={0.5} major={5} label />
      <g transform="translate(272 110)"><rect width={80} height={80} rx={8} fill="hsl(var(--card))" stroke={LAB_LINE} />
        <text x={6} y={12} fontSize={8} fill={LAB_SOFT}>close-up</text>
        {Array.from({ length: 11 }, (_, i) => { const v = Math.round(pointer * 10) / 10 - 0.5 + i * 0.1; const y = 16 + i * 6; const whole = Math.abs(v - Math.round(v)) < 0.05; return <g key={i}><line x1={6} x2={whole ? 26 : 16} y1={y} y2={y} stroke={LAB_INK} strokeWidth={whole ? 1.2 : 0.6} />{whole && <text x={30} y={y + 3} fontSize={8} fill={LAB_INK}>{Math.round(v)}</text>}</g>; })}
        <line x1={4} x2={76} y1={16 + 5 * 6} y2={16 + 5 * 6} stroke="hsl(0 70% 50%)" strokeWidth={1.4} />
      </g>
      <text x={8} y={290} fontSize={10} fill={LAB_SOFT}>load {load.toFixed(1)} N</text>
    </svg>}
    side={<div className="space-y-3">
      <LabRow>
        <LabButton onClick={() => add(-1)} disabled={load === 0}><Minus size={13} /> Take off 1 N</LabButton>
        <LabButton kind="primary" onClick={() => add(1)} disabled={load >= 9} testId="spring-add"><Plus size={13} /> Add 1 N</LabButton>
        <LabButton onClick={() => setRows((r) => [...r.filter(([F]) => F !== load), [load, pointer] as [number, number]].sort((a, b) => a[0] - b[0]))} testId="spring-record"><Save size={13} /> Record</LabButton>
      </LabRow>
      <ReadingCheck label="Pointer reading now" unit="cm" truth={pointer} tol={0.05} hint="Read to the nearest mm, eye level with the pointer." testId="spring-read" />
      <DataTable head={['load / N', 'reading / cm', 'extension / cm']} rows={rows.map(([F, r]) => [F.toFixed(1), r.toFixed(1), (r - l0).toFixed(1)])} onClear={() => setRows([])} />
      {maxLoad > limit + 1 && load === 0 && <p className="lab-verdict is-wrong">The spring no longer returns to {l0.toFixed(1)} cm: it went past its elastic limit.</p>}
    </div>}
    footer={rows.length > 1 && <div className="grid gap-3 md:grid-cols-2 md:items-center">
      <LabGraph xLabel="load / N" yLabel="extension / cm" series={[{ points: rows.map(([F, r]) => [F, +(r - l0).toFixed(1)]), fit: 'origin', circled: rows.map(([F], i) => (F > limit ? i : -1)).filter((i) => i >= 0) }]} xMax={10} />
      <div><p className="text-sm">The straight part has gradient = extension per unit load. Circled points are past the limit of proportionality, so they are left out of the line.</p>
        <ReadingCheck label="Extension per unit load" unit="cm/N" truth={k} tol={0.08} testId="spring-k" /></div>
    </div>} />;
}

// ───────────────────────────── cooling ─────────────────────────────

const COOL_COLOURS = ['hsl(0 75% 55%)', 'hsl(215 80% 55%)', 'hsl(140 60% 40%)', 'hsl(35 90% 50%)'];

/** Hot water cooling, sped up (1 s here = 1 min): compare no lid, a lid, and lid + insulation. */
export function CoolingLab() {
  const [lid, setLid] = useState(false);
  const [insulated, setInsulated] = useState(false);
  const [start, setStart] = useState(80);
  const [run, setRun] = useState<{ t: number; temps: number[]; label: string; k: number; T0: number } | null>(null);
  const [done, setDone] = useState<{ label: string; temps: number[] }[]>([]);
  const room = 22;
  const kOf = () => (insulated ? 0.035 : 0.06) * (lid ? 0.7 : 1);
  useTicker(Boolean(run && run.t < 10), (dt) => setRun((r) => {
    if (!r) return r; const t = Math.min(10, r.t + dt);
    const temps = [...r.temps]; for (let m = temps.length; m <= Math.floor(t + 1e-9); m++) temps.push(Math.round((room + (r.T0 - room) * Math.exp(-r.k * m)) * 2) / 2);
    if (t >= 10) setDone((d) => [...d.slice(-3), { label: r.label, temps }]);
    return { ...r, t, temps };
  }));
  const now = run ? room + (run.T0 - room) * Math.exp(-run.k * run.t) : start;
  const go = () => setRun({ t: 0, temps: [start], label: `${lid ? 'lid' : 'no lid'}${insulated ? ' + insulation' : ''}, from ${start} °C`, k: kOf(), T0: start });
  const thermo = (T: number) => 250 - (T / 100) * 220;
  const all = [...done, ...(run && run.t < 10 ? [{ label: run.label, temps: run.temps }] : [])];
  return <LabFrame title="Cooling curves" testId="lab-cooling"
    goal={<>Run it once with no lid, then with a lid or insulation, same start temperature. One second here is one minute; a reading is taken every minute.</>}
    stage={<svg viewBox="0 0 360 280" className="lab-svg">
      <path d="M90 90 L90 250 Q90 262 102 262 L218 262 Q230 262 230 250 L230 90" fill={LAB_GLASS} stroke={LAB_INK} strokeWidth={1.4} />
      <rect x={91} y={120} width={138} height={141} fill={`hsl(${clamp(200 - (now - 20) * 2.4, 0, 210)} 80% 55% / .35)`} />
      {insulated && <path d="M80 100 L80 262 Q80 272 92 272 L228 272 Q240 272 240 262 L240 100" fill="none" stroke="hsl(40 60% 55%)" strokeWidth={9} opacity={0.7} />}
      {lid && <rect x={84} y={82} width={152} height={8} rx={2} fill={LAB_SOFT} />}
      {[0, 1, 2].map((i) => <path key={i} d={`M${130 + i * 26} ${lid ? 78 : 112} q6 -10 0 -20 q-6 -10 0 -20`} fill="none" stroke={LAB_SOFT} strokeWidth={1.4} opacity={lid ? 0.15 : Math.min(0.7, (now - room) / 60)} className="lab-steam" />)}
      <rect x={292} y={24} width={14} height={232} rx={7} fill="hsl(var(--card))" stroke={LAB_INK} />
      <rect x={295} y={thermo(now)} width={8} height={256 - thermo(now)} fill="hsl(0 75% 52%)" />
      <circle cx={299} cy={258} r={11} fill="hsl(0 75% 52%)" />
      <Ticks x={306} y0={thermo(100)} y1={thermo(0)} v0={100} v1={0} minor={2} major={10} label />
      <text x={20} y={30} fontSize={11} fill={LAB_INK}>{run ? `${Math.floor(run.t)} min` : 'ready'}</text>
      <text x={20} y={46} fontSize={11} fill={LAB_SOFT}>{(Math.round(now * 2) / 2).toFixed(1)} °C</text>
    </svg>}
    side={<div className="space-y-3">
      <LabRow>
        <LabButton onClick={() => setLid(!lid)} active={lid} disabled={Boolean(run && run.t < 10)}>Lid {lid ? 'on' : 'off'}</LabButton>
        <LabButton onClick={() => setInsulated(!insulated)} active={insulated} disabled={Boolean(run && run.t < 10)}>Insulation {insulated ? 'on' : 'off'}</LabButton>
      </LabRow>
      <LabSlider label="Starting temperature" value={start} min={60} max={95} step={5} unit=" °C" onChange={setStart} />
      <LabRow><LabButton kind="primary" onClick={go} disabled={Boolean(run && run.t < 10)} testId="cooling-run"><Play size={13} /> Start timing</LabButton><LabButton onClick={() => { setDone([]); setRun(null); }}>Clear runs</LabButton></LabRow>
      {done.some((d, i) => i > 0 && d.temps[0] !== done[0].temps[0]) && <p className="lab-verdict is-wrong">These runs started at different temperatures, so the comparison isn't fair.</p>}
      {all.length > 0 && <DataTable head={['time / min', ...all.map((_, i) => `run ${i + 1} / °C`)]} rows={Array.from({ length: Math.max(...all.map((a) => a.temps.length)) }, (_, m) => [m, ...all.map((a) => (a.temps[m] !== undefined ? a.temps[m].toFixed(1) : ''))])} />}
    </div>}
    footer={all.length > 0 && <div className="grid gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
      <LabGraph xLabel="time / min" yLabel="temperature / °C" xMax={10} yMax={100} yMin={0} series={all.map((a, i) => ({ points: a.temps.map((T, m) => [m, T] as [number, number]), color: COOL_COLOURS[i % 4], curve: a.temps.map((T, m) => [m, T] as [number, number]) }))} />
      <ul className="space-y-1 text-xs">{all.map((a, i) => <li key={i} className="flex items-center gap-2"><span className="inline-block h-2 w-4 rounded" style={{ background: COOL_COLOURS[i % 4] }} /> Run {i + 1}: {a.label}</li>)}<li className="pt-1 text-muted-foreground">Steepest at the start: the biggest difference from the room (22 °C).</li></ul>
    </div>} />;
}

// ───────────────────────────── refraction with pins ─────────────────────────────

const BLOCKS = [{ name: 'glass', n: 1.5 }, { name: 'perspex', n: 1.49 }, { name: 'water in a clear box', n: 1.33 }] as const;

/** Trace a ray through a rectangular block with pins; record i and r and find n from sin i against sin r. */
export function PinsLab() {
  const [block, setBlock] = useState<(typeof BLOCKS)[number]>(BLOCKS[0]);
  const [i, setI] = useState(40);
  const [rows, setRows] = useState<[number, number][]>([]);
  const ri = (i * Math.PI) / 180; const rr = Math.asin(Math.sin(ri) / block.n); const r = (rr * 180) / Math.PI;
  const bx = 90, by = 90, bw = 190, bh = 120; const ex = 150, ey = by; // entry point
  const exitX = ex + bh * Math.tan(rr); const exitY = by + bh;
  const dir = [Math.sin(ri), Math.cos(ri)];
  const p1 = [ex - dir[0] * 70, ey - dir[1] * 70], p2 = [ex - dir[0] * 35, ey - dir[1] * 35];
  const p3 = [exitX + dir[0] * 35, exitY + dir[1] * 35], p4 = [exitX + dir[0] * 70, exitY + dir[1] * 70];
  const measuredR = Math.round(r * 2) / 2;
  const pts = rows.map(([a, b]) => [+Math.sin((b * Math.PI) / 180).toFixed(3), +Math.sin((a * Math.PI) / 180).toFixed(3)] as [number, number]);
  const fit = bestFit(pts, true);
  const pin = (p: number[], label: string) => <g key={label}><circle cx={p[0]} cy={p[1]} r={4} fill="none" stroke={LAB_INK} strokeWidth={1.2} /><line x1={p[0] - 3} y1={p[1]} x2={p[0] + 3} y2={p[1]} stroke={LAB_INK} /><text x={p[0] + 7} y={p[1] + 3} fontSize={9} fill={LAB_SOFT}>{label}</text></g>;
  return <LabFrame title="Refraction through a block (pins)" testId="lab-pins"
    goal={<>Set the angle of incidence, then record i and r, both measured from the normal. Plot sin i against sin r: the gradient is the refractive index.</>}
    stage={<svg viewBox="0 0 360 290" className="lab-svg">
      <rect x={bx} y={by} width={bw} height={bh} fill={LAB_GLASS} stroke={LAB_INK} strokeWidth={1.2} />
      <line x1={ex} y1={by - 70} x2={ex} y2={by + bh + 10} stroke={LAB_SOFT} strokeDasharray="4 4" />
      <line x1={exitX} y1={exitY - 10} x2={exitX} y2={exitY + 70} stroke={LAB_SOFT} strokeDasharray="4 4" />
      <line x1={p1[0] - dir[0] * 20} y1={p1[1] - dir[1] * 20} x2={ex} y2={ey} stroke="hsl(0 75% 52%)" strokeWidth={1.6} />
      <line x1={ex} y1={ey} x2={exitX} y2={exitY} stroke="hsl(0 75% 52%)" strokeWidth={1.6} />
      <line x1={exitX} y1={exitY} x2={p4[0] + dir[0] * 20} y2={p4[1] + dir[1] * 20} stroke="hsl(0 75% 52%)" strokeWidth={1.6} />
      {[pin(p1, 'P1'), pin(p2, 'P2'), pin(p3, 'P3'), pin(p4, 'P4')]}
      <path d={`M${ex} ${ey - 28} A28 28 0 0 0 ${ex - 28 * Math.sin(ri)} ${ey - 28 * Math.cos(ri)}`} fill="none" stroke={LAB_ACCENT} />
      <text x={ex - 26} y={ey - 32} fontSize={10} fill={LAB_ACCENT}>i</text>
      <path d={`M${ex} ${ey + 34} A34 34 0 0 0 ${ex + 34 * Math.sin(rr)} ${ey + 34 * Math.cos(rr)}`} fill="none" stroke={LAB_ACCENT} />
      <text x={ex + 4} y={ey + 48} fontSize={10} fill={LAB_ACCENT}>r</text>
      <text x={bx + 6} y={by + bh - 8} fontSize={9} fill={LAB_SOFT}>{block.name}</text>
      <text x={14} y={22} fontSize={11} fill={LAB_INK}>i = {i}°   r = {measuredR.toFixed(1)}°</text>
    </svg>}
    side={<div className="space-y-3">
      <LabSlider label="Angle of incidence i" value={i} min={10} max={75} step={5} unit="°" onChange={setI} testId="pins-i" />
      <div className="flex flex-wrap gap-1.5">{BLOCKS.map((b) => <LabButton key={b.name} onClick={() => { setBlock(b); setRows([]); }} active={block === b}>{b.name}</LabButton>)}</div>
      <LabButton kind="primary" onClick={() => setRows((rs) => [...rs.filter(([a]) => a !== i), [i, measuredR] as [number, number]].sort((a, b) => a[0] - b[0]))} testId="pins-record"><Save size={13} /> Record i and r</LabButton>
      <DataTable head={['i / °', 'r / °', 'sin i', 'sin r']} rows={rows.map(([a, b]) => [a, b.toFixed(1), Math.sin((a * Math.PI) / 180).toFixed(3), Math.sin((b * Math.PI) / 180).toFixed(3)])} onClear={() => setRows([])} />
    </div>}
    footer={rows.length > 1 && <div className="grid gap-3 md:grid-cols-2 md:items-center">
      <LabGraph xLabel="sin r" yLabel="sin i" series={[{ points: pts, fit: 'origin' }]} xMax={1} yMax={1} />
      <div><p className="text-sm">{fit && <>Gradient = n ≈ <strong>{fit.m.toFixed(2)}</strong>.</>} Pins far apart and lined up by their bases keep r accurate.</p><ReadingCheck label="Refractive index from your graph" truth={block.n} tol={0.04} testId="pins-n" /></div>
    </div>} />;
}

// ───────────────────────────── resistance of a wire ─────────────────────────────

/** Move the crocodile clip along a resistance wire, read the meters, and watch the wire heat up if you leave it switched on. */
export function WireLab() {
  const [len, setLen] = useState(50);
  const [on, setOn] = useState(false);
  const [heat, setHeat] = useState(0);
  const [rows, setRows] = useState<[number, number, number][]>([]);
  const [perCm] = useState(() => +rnd(0.05, 0.08).toFixed(3));
  const E = 1.5, rInt = 0.6;
  const R = perCm * len * (1 + 0.004 * heat);
  const I = on ? E / (R + rInt) : 0; const V = I * R;
  useTicker(true, (dt) => setHeat((h) => (on ? Math.min(60, h + dt * I * I * R * 4) : Math.max(0, h - dt * 8))));
  const Ir = +I.toFixed(2), Vr = +V.toFixed(2);
  const pts = rows.map(([l, v, a]) => [l, +(v / a).toFixed(2)] as [number, number]);
  return <LabFrame title="Resistance of a wire" testId="lab-wire"
    goal={<>Ammeter in series, voltmeter across the wire. Switch on, read both meters, switch off. Change the length and repeat. Leave it on and see what heating does.</>}
    stage={<svg viewBox="0 0 360 230" className="lab-svg">
      <path d="M40 60 L40 30 L330 30 L330 60" fill="none" stroke={LAB_INK} strokeWidth={1.4} />
      <line x1={80} y1={22} x2={80} y2={38} stroke={LAB_INK} strokeWidth={2} /><line x1={88} y1={26} x2={88} y2={34} stroke={LAB_INK} strokeWidth={4} />
      <g transform="translate(170 30)"><circle r={13} fill="hsl(var(--card))" stroke={LAB_INK} /><text y={4} fontSize={12} textAnchor="middle" fill={LAB_INK}>A</text></g>
      <g transform="translate(250 30)"><line x1={-14} y1={0} x2={-2} y2={on ? 0 : -9} stroke={LAB_INK} strokeWidth={1.6} /><circle cx={-14} r={2} fill={LAB_INK} /><circle cx={2} r={2} fill={LAB_INK} /></g>
      <rect x={30} y={140} width={300} height={14} fill="hsl(45 80% 75% / .55)" stroke={LAB_LINE} />
      {Array.from({ length: 11 }, (_, k) => <g key={k}><line x1={40 + k * 28} x2={40 + k * 28} y1={140} y2={148} stroke={LAB_INK} /><text x={40 + k * 28} y={166} fontSize={8} textAnchor="middle" fill={LAB_SOFT}>{k * 10}</text></g>)}
      <line x1={40} y1={130} x2={320} y2={130} stroke={`hsl(${Math.max(0, 40 - heat)} ${30 + heat} ${45 + heat / 3}%)`} strokeWidth={2.4} />
      <line x1={40} y1={60} x2={40} y2={130} stroke={LAB_INK} strokeWidth={1.4} />
      <path d={`M330 60 L330 100 L${40 + len * 2.8} 100 L${40 + len * 2.8} 124`} fill="none" stroke={LAB_INK} strokeWidth={1.4} />
      <rect x={40 + len * 2.8 - 5} y={122} width={10} height={10} rx={2} fill="hsl(0 70% 50%)" />
      <path d={`M40 130 L40 196 L140 196`} fill="none" stroke={LAB_INK} /><path d={`M${40 + len * 2.8} 132 L${40 + len * 2.8} 196 L176 196`} fill="none" stroke={LAB_INK} />
      <g transform="translate(158 196)"><circle r={13} fill="hsl(var(--card))" stroke={LAB_INK} /><text y={4} fontSize={12} textAnchor="middle" fill={LAB_INK}>V</text></g>
      <text x={200} y={190} fontSize={10} fill={heat > 20 ? 'hsl(0 70% 50%)' : LAB_SOFT}>{heat > 20 ? 'wire getting hot!' : ''}</text>
    </svg>}
    side={<div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="lab-meter"><span>Ammeter</span><strong data-testid="wire-I">{Ir.toFixed(2)} A</strong></div>
        <div className="lab-meter"><span>Voltmeter</span><strong data-testid="wire-V">{Vr.toFixed(2)} V</strong></div>
      </div>
      <LabSlider label="Length between the clips" value={len} min={10} max={100} step={10} unit=" cm" onChange={setLen} testId="wire-length" />
      <LabRow>
        <LabButton kind={on ? 'warn' : 'primary'} onClick={() => setOn(!on)} testId="wire-switch"><Power size={13} /> {on ? 'Switch off' : 'Switch on'}</LabButton>
        <LabButton onClick={() => setRows((rs) => [...rs.filter(([l]) => l !== len), [len, Vr, Ir] as [number, number, number]].sort((a, b) => a[0] - b[0]))} disabled={!on} testId="wire-record"><Save size={13} /> Record</LabButton>
      </LabRow>
      <DataTable head={['l / cm', 'V / V', 'I / A', 'R / Ω']} rows={rows.map(([l, v, a]) => [l, v.toFixed(2), a.toFixed(2), (v / a).toFixed(2)])} onClear={() => setRows([])} />
    </div>}
    footer={rows.length > 1 && <div className="grid gap-3 md:grid-cols-2 md:items-center">
      <LabGraph xLabel="l / cm" yLabel="R / Ω" series={[{ points: pts, fit: 'origin' }]} xMax={110} />
      <div><p className="text-sm">A straight line through the origin: R is proportional to l. Readings taken while the wire was hot sit above the line.</p><ReadingCheck label="Resistance per cm (the gradient)" unit="Ω/cm" truth={perCm} tol={0.004} testId="wire-gradient" /></div>
    </div>} />;
}

// ───────────────────────────── best-fit line and gradient ─────────────────────────────

/** Drag a best-fit line through real-looking results, spot the anomaly, and read a gradient from a big triangle. */
export function BestFitLab() {
  const data = useMemo(() => {
    const g = +rnd(0.035, 0.045).toFixed(4); const anomaly = 2 + Math.floor(Math.random() * 3);
    return { g, anomaly, pts: [20, 30, 40, 50, 60, 70, 80, 90].map((l, i) => [l, +(g * l + (i === anomaly ? 0.6 : rnd(-0.06, 0.06))).toFixed(2)] as [number, number]) };
  }, []);
  const [a, setA] = useState(0.2); const [b, setB] = useState(3.0);
  const [circled, setCircled] = useState<number[]>([]);
  const m = (b - a) / 100; const line = (x: number) => a + m * x;
  const used = data.pts.filter((_, i) => !circled.includes(i));
  const above = used.filter(([x, y]) => y > line(x)).length; const below = used.length - above;
  const fit = bestFit(used)!;
  const W = 320, H = 230, L = 42, B = 32, T = 10, R = 10; const X = (x: number) => L + (x / 100) * (W - L - R); const Y = (y: number) => H - B - (y / 4.5) * (H - T - B);
  const drag = (set: (v: number) => void) => (e: React.PointerEvent<SVGCircleElement>) => {
    const svg = e.currentTarget.ownerSVGElement!; svg.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => { const r = svg.getBoundingClientRect(); const y = ((ev.clientY - r.top) / r.height) * H; set(clamp(((H - B - y) / (H - T - B)) * 4.5, 0, 4.5)); };
    const up = () => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up);
  };
  return <LabFrame title="Best-fit line and gradient" testId="lab-bestfit"
    goal={<>These are pendulum results, T² / s² against l / cm. Tap the point that doesn't fit to circle it, then drag the two round handles until the line goes through the middle of the rest.</>}
    stage={<svg viewBox={`0 0 ${W} ${H}`} className="lab-svg" style={{ touchAction: 'none' }}>
      {[0, 20, 40, 60, 80, 100].map((x) => <g key={x}><line x1={X(x)} x2={X(x)} y1={T} y2={H - B} stroke={LAB_LINE} strokeWidth={0.6} /><text x={X(x)} y={H - B + 12} fontSize={9} textAnchor="middle" fill={LAB_SOFT}>{x}</text></g>)}
      {[0, 1, 2, 3, 4].map((y) => <g key={y}><line x1={L} x2={W - R} y1={Y(y)} y2={Y(y)} stroke={LAB_LINE} strokeWidth={0.6} /><text x={L - 4} y={Y(y) + 3} fontSize={9} textAnchor="end" fill={LAB_SOFT}>{y}</text></g>)}
      <text x={(L + W) / 2} y={H - 3} fontSize={10} textAnchor="middle" fill={LAB_INK}>l / cm</text>
      <text x={11} y={H / 2} fontSize={10} textAnchor="middle" fill={LAB_INK} transform={`rotate(-90 11 ${H / 2})`}>T² / s²</text>
      <line x1={X(0)} y1={Y(a)} x2={X(100)} y2={Y(b)} stroke={LAB_ACCENT} strokeWidth={1.6} />
      {/* the big gradient triangle, over more than half the line */}
      <path d={`M${X(15)} ${Y(line(15))} L${X(95)} ${Y(line(15))} L${X(95)} ${Y(line(95))}`} fill="none" stroke={LAB_SOFT} strokeDasharray="4 3" />
      <text x={X(55)} y={Y(line(15)) + 12} fontSize={9} textAnchor="middle" fill={LAB_SOFT}>Δx = 80 cm</text>
      <text x={X(95) + 3} y={(Y(line(15)) + Y(line(95))) / 2} fontSize={9} fill={LAB_SOFT}>Δy = {(line(95) - line(15)).toFixed(2)}</text>
      {data.pts.map(([x, y], i) => <g key={i} onClick={() => setCircled((c) => (c.includes(i) ? c.filter((k) => k !== i) : [...c, i]))} style={{ cursor: 'pointer' }} data-testid={`bestfit-point-${i}`}>
        <circle cx={X(x)} cy={Y(y)} r={10} fill="transparent" />
        <path d={`M${X(x) - 4},${Y(y) - 4} L${X(x) + 4},${Y(y) + 4} M${X(x) - 4},${Y(y) + 4} L${X(x) + 4},${Y(y) - 4}`} stroke={LAB_INK} strokeWidth={1.6} />
        {circled.includes(i) && <circle cx={X(x)} cy={Y(y)} r={8} fill="none" stroke="hsl(0 75% 55%)" strokeWidth={1.5} />}
      </g>)}
      <circle cx={X(0)} cy={Y(a)} r={9} fill={LAB_ACCENT} opacity={0.85} onPointerDown={drag(setA)} style={{ cursor: 'ns-resize' }} />
      <circle cx={X(100)} cy={Y(b)} r={9} fill={LAB_ACCENT} opacity={0.85} onPointerDown={drag(setB)} style={{ cursor: 'ns-resize' }} />
    </svg>}
    side={<div className="space-y-2 text-sm">
      <p>Points above your line: <strong>{above}</strong>, below: <strong>{below}</strong>. {Math.abs(above - below) <= 1 ? 'Nicely balanced.' : 'Move the line so about as many points sit on each side.'}</p>
      <p>{circled.length === 0 ? 'One point is anomalous: find it and tap it.' : circled.includes(data.anomaly) && circled.length === 1 ? '✔ Anomaly circled and left out of the line.' : 'That point fits the pattern; tap it again to un-circle it.'}</p>
      <p>Your gradient = Δy ÷ Δx = <strong>{(m).toFixed(4)} s²/cm</strong>. Computer's best fit: {fit.m.toFixed(4)} s²/cm.</p>
      <p className="text-xs text-muted-foreground">The triangle uses more than half the line, so small reading errors hardly matter.</p>
    </div>} />;
}

// ───────────────────────────── errors: random, systematic, parallax ─────────────────────────────

/** Take repeat readings with random scatter, a zero error, or parallax, and see what averaging can and can't fix. */
export function ErrorsLab() {
  const [truth] = useState(() => +rnd(2.2, 4.8).toFixed(2));
  const [randomSize, setRandomSize] = useState(0.15);
  const [zeroErr, setZeroErr] = useState(0);
  const [eye, setEye] = useState(0);
  const [reads, setReads] = useState<number[]>([]);
  const bias = zeroErr + eye * 0.08;
  const take = () => setReads((r) => [...r.slice(-11), +(truth + bias + rnd(-randomSize, randomSize)).toFixed(2)]);
  const mean = reads.length ? reads.reduce((s, v) => s + v, 0) / reads.length : NaN;
  const X = (v: number) => 30 + ((v - (truth - 1)) / 2) * 300;
  return <LabFrame title="Random and systematic errors" testId="lab-errors"
    goal={<>A force meter is measuring a weight of {truth.toFixed(2)} N. Take readings, then add a zero error or move your eye. Repeating and averaging only removes the random scatter.</>}
    stage={<svg viewBox="0 0 360 230" className="lab-svg">
      <line x1={30} x2={330} y1={120} y2={120} stroke={LAB_INK} />
      {Array.from({ length: 21 }, (_, k) => { const v = truth - 1 + k * 0.1; return <g key={k}><line x1={X(v)} x2={X(v)} y1={120} y2={k % 5 === 0 ? 108 : 114} stroke={LAB_INK} />{k % 5 === 0 && <text x={X(v)} y={136} fontSize={9} textAnchor="middle" fill={LAB_SOFT}>{v.toFixed(1)}</text>}</g>; })}
      <line x1={X(truth)} x2={X(truth)} y1={60} y2={120} stroke="hsl(142 60% 40%)" strokeWidth={2} /><text x={X(truth)} y={54} fontSize={9} textAnchor="middle" fill="hsl(142 60% 40%)">true value</text>
      {reads.map((v, i) => <circle key={i} cx={X(v)} cy={96 - (i % 4) * 8} r={4} fill={LAB_ACCENT} opacity={0.8} />)}
      {Number.isFinite(mean) && <><line x1={X(mean)} x2={X(mean)} y1={70} y2={124} stroke="hsl(0 75% 55%)" strokeWidth={2} strokeDasharray="4 3" /><text x={X(mean)} y={150} fontSize={9} textAnchor="middle" fill="hsl(0 75% 55%)">mean {mean.toFixed(2)}</text></>}
      <g transform="translate(40 172)"><text fontSize={10} fill={LAB_SOFT}>eye</text>
        <circle cx={60} cy={-4 - eye * 8} r={5} fill="none" stroke={LAB_INK} /><circle cx={60} cy={-4 - eye * 8} r={2} fill={LAB_INK} />
        <line x1={66} y1={-4 - eye * 8} x2={180} y2={-4} stroke={LAB_SOFT} strokeDasharray="3 3" /><line x1={180} x2={200} y1={-4} y2={-4} stroke="hsl(0 70% 50%)" strokeWidth={2.5} /><text x={206} y={0} fontSize={9} fill={LAB_SOFT}>pointer</text>
        <text y={30} fontSize={10} fill={eye ? 'hsl(0 70% 50%)' : 'hsl(142 60% 38%)'}>{eye ? 'eye not level: parallax error' : 'eye level with the pointer'}</text></g>
    </svg>}
    side={<div className="space-y-3">
      <LabRow><LabButton kind="primary" onClick={take} testId="errors-take"><Plus size={13} /> Take a reading</LabButton><LabButton onClick={() => { for (let k = 0; k < 5; k++) take(); }}>Take 5</LabButton><LabButton onClick={() => setReads([])}>Clear</LabButton></LabRow>
      <LabSlider label="Random scatter (reaction time, judging the scale)" value={randomSize} min={0} max={0.4} step={0.05} unit=" N" onChange={setRandomSize} show={randomSize.toFixed(2)} />
      <LabRow><span className="text-xs">Zero error:</span>{[0, 0.2, -0.1].map((z) => <LabButton key={z} onClick={() => { setZeroErr(z); setReads([]); }} active={zeroErr === z}>{z === 0 ? 'none' : `${z > 0 ? '+' : ''}${z.toFixed(1)} N`}</LabButton>)}</LabRow>
      <LabSlider label="Eye position (0 = level)" value={eye} min={-2} max={2} step={1} onChange={(v) => { setEye(v); setReads([]); }} />
      <p className="text-sm">{!Number.isFinite(mean) ? 'Take a few readings.' : Math.abs(bias) < 1e-9 ? `Only random error: the readings scatter both ways, and the mean of ${reads.length} gets closer to the true value as you take more.` : `Systematic error: every reading is shifted ${bias > 0 ? 'up' : 'down'} by about ${Math.abs(bias).toFixed(2)} N, so the mean stays off however many readings you take. Correct it instead (subtract the zero error, put your eye level).`}</p>
    </div>} />;
}
