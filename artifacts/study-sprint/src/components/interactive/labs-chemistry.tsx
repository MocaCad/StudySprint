import { useEffect, useMemo, useState } from 'react';
import { Droplet, Flame, Play, Plus, RotateCcw, Wind } from 'lucide-react';
import { DataTable, LabButton, LabFrame, LabGraph, LabRow, LabSlider, LAB_ACCENT, LAB_GLASS, LAB_INK, LAB_LINE, LAB_SOFT, ReadingCheck, Ticks, bestFit, pickOne, rnd, useTicker } from './lab-kit';

// ───────────────────────────── titration ─────────────────────────────

type Indicator = 'methyl orange' | 'phenolphthalein' | 'thymolphthalein';
/** Colour of the flask at a given pH (rgb strings), for each indicator. */
function indicatorColour(ind: Indicator, pH: number): string {
  if (ind === 'methyl orange') return pH < 3.1 ? 'hsl(0 85% 52%)' : pH < 4.4 ? 'hsl(25 95% 55%)' : 'hsl(48 95% 55%)';
  if (ind === 'phenolphthalein') return pH > 8.2 ? `hsl(322 80% ${pH > 9.5 ? 62 : 75}%)` : 'hsl(200 40% 96% / .55)';
  return pH > 9.4 ? `hsl(220 80% ${pH > 10.5 ? 55 : 70}%)` : 'hsl(200 40% 96% / .55)';
}

/** Hydrochloric acid from a burette into 25.0 cm³ of sodium hydroxide of unknown concentration. */
export function TitrationLab() {
  const [cBase, setCBase] = useState(() => +rnd(0.08, 0.125).toFixed(4));
  const [ind, setInd] = useState<Indicator>('methyl orange');
  const [start, setStart] = useState(() => Math.round(rnd(0, 30)) * 0.05);
  const [added, setAdded] = useState(0);
  const [tap, setTap] = useState<0 | 1 | 2 | 3>(0);
  const [flash, setFlash] = useState(0);
  const [runs, setRuns] = useState<{ rough: boolean; init: number; fin: number }[]>([]);
  const [initRec, setInitRec] = useState<number | null>(null);
  const cAcid = 0.1; const vBase = 25.0;
  const endV = (cBase * vBase) / cAcid;
  const rates = [0, 0.12, 0.45, 1.6];
  useTicker(tap > 0, (dt) => setAdded((a) => { const n = Math.min(50 - start, a + rates[tap] * dt); return n; }));
  useEffect(() => { if (tap > 0 && Math.abs(added - endV) < 1.2) setFlash(Date.now()); }, [Math.floor(added * 20)]); // eslint-disable-line react-hooks/exhaustive-deps
  const molOH = (cBase * vBase - cAcid * added) / 1000; const vol = (vBase + added) / 1000;
  const pH = molOH > 1e-7 ? 14 + Math.log10(molOH / vol) : molOH < -1e-7 ? -Math.log10(-molOH / vol) : 7;
  const reading = start + added;
  const shown = Math.round(reading * 20) / 20;
  const colour = indicatorColour(ind, pH);
  const endColour = indicatorColour(ind, 3.5);
  const flashing = Date.now() - flash < 600 && pH > 7;
  const newRun = () => { setAdded(0); setTap(0); setStart(Math.round(rnd(0, 30)) * 0.05); setInitRec(null); };
  const titres = runs.map((r) => +(r.fin - r.init).toFixed(2));
  const accurate = runs.map((r, i) => ({ r, i, t: titres[i] })).filter((x) => !x.r.rough);
  const concordant = accurate.filter((x) => accurate.some((y) => y.i !== x.i && Math.abs(y.t - x.t) <= 0.1 + 1e-9));
  const mean = concordant.length >= 2 ? concordant.reduce((s, x) => s + x.t, 0) / concordant.length : NaN;
  const by = (v: number) => 30 + (v / 50) * 210;
  return <LabFrame title="Acid–alkali titration" testId="lab-titration"
    goal={<>Find the concentration of the sodium hydroxide. Do a rough titration fast, then accurate ones: dropwise near the end point, until two titres agree within 0.10 cm³.</>}
    stage={<svg viewBox="0 0 360 330" className="lab-svg">
      <rect x={118} y={20} width={8} height={300} fill={LAB_SOFT} /><rect x={118} y={70} width={40} height={6} fill={LAB_SOFT} />
      <rect x={158} y={24} width={20} height={226} fill={LAB_GLASS} stroke={LAB_INK} />
      <rect x={159} y={by(reading)} width={18} height={250 - by(reading)} fill="hsl(200 60% 85% / .7)" />
      <Ticks x={178} y0={by(0)} y1={by(50)} v0={0} v1={50} minor={1} major={5} label />
      <path d="M163 250 L173 250 L170 268 L166 268 Z" fill={LAB_GLASS} stroke={LAB_INK} />
      <rect x={154} y={255} width={28} height={6} rx={2} fill={tap ? 'hsl(142 60% 40%)' : 'hsl(0 70% 50%)'} />
      {tap > 0 && <circle cx={168} cy={274 + ((Date.now() / 6) % 20)} r={2} fill="hsl(200 70% 60%)" />}
      <path d="M150 284 L186 284 L214 320 L122 320 Z" fill={LAB_GLASS} stroke={LAB_INK} />
      <path d="M140 300 L196 300 L214 320 L122 320 Z" fill={colour} opacity={0.95} />
      {flashing && <circle cx={168} cy={302} r={7} fill={endColour} opacity={0.9} />}
      <rect x={100} y={321} width={136} height={6} fill="#fff" stroke={LAB_LINE} />
      <g transform="translate(246 70)"><rect width={100} height={130} rx={10} fill="hsl(var(--card))" stroke={LAB_LINE} />
        <text x={8} y={14} fontSize={8} fill={LAB_SOFT}>burette close-up</text>
        {Array.from({ length: 11 }, (_, i) => { const v = Math.round(shown * 10) / 10 - 0.5 + i * 0.1; const y = 22 + i * 10; const whole = Math.abs(v - Math.round(v)) < 0.05; return <g key={i}><line x1={8} x2={whole ? 34 : 22} y1={y} y2={y} stroke={LAB_INK} strokeWidth={whole ? 1.2 : 0.6} />{whole && <text x={38} y={y + 3} fontSize={9} fill={LAB_INK}>{Math.round(v)}</text>}</g>; })}
        <path d={`M6 ${22 + (reading - (Math.round(shown * 10) / 10 - 0.5)) * 100 - 6} Q50 ${22 + (reading - (Math.round(shown * 10) / 10 - 0.5)) * 100 + 2} 94 ${22 + (reading - (Math.round(shown * 10) / 10 - 0.5)) * 100 - 6}`} fill="none" stroke="hsl(205 85% 45%)" strokeWidth={2} />
      </g>
      <text x={12} y={20} fontSize={10} fill={LAB_SOFT}>25.0 cm³ NaOH(aq) + {ind}</text>
      <text x={12} y={34} fontSize={10} fill={LAB_SOFT}>burette: 0.100 mol/dm³ HCl</text>
    </svg>}
    side={<div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">{(['methyl orange', 'phenolphthalein', 'thymolphthalein'] as Indicator[]).map((i) => <LabButton key={i} onClick={() => setInd(i)} active={ind === i}>{i}</LabButton>)}</div>
      <LabRow><span className="text-xs">Tap:</span>
        <LabButton onClick={() => setTap(0)} active={tap === 0} testId="titr-close">closed</LabButton>
        <LabButton onClick={() => setTap(1)} active={tap === 1} testId="titr-drop"><Droplet size={12} /> drop by drop</LabButton>
        <LabButton onClick={() => setTap(2)} active={tap === 2}>slow</LabButton>
        <LabButton onClick={() => setTap(3)} active={tap === 3} testId="titr-fast">fast</LabButton>
      </LabRow>
      <LabRow>
        <LabButton kind="primary" onClick={() => setInitRec(shown)} disabled={initRec !== null} testId="titr-init">Write down the start reading</LabButton>
        <LabButton kind="primary" onClick={() => { if (initRec === null) return; setRuns((r) => [...r, { rough: r.length === 0, init: initRec, fin: shown }]); newRun(); }} disabled={initRec === null || tap > 0} testId="titr-final">End point: write down the final reading</LabButton>
      </LabRow>
      <LabRow><LabButton onClick={newRun}><RotateCcw size={13} /> Refill and start again</LabButton><LabButton onClick={() => { setRuns([]); setCBase(+rnd(0.08, 0.125).toFixed(4)); newRun(); }}>New unknown</LabButton></LabRow>
      <ReadingCheck label="Read the burette now" unit="cm³" truth={shown} tol={0.03} hint="Bottom of the meniscus, two decimal places ending in 0 or 5." testId="titr-read" />
      <DataTable head={['', 'final / cm³', 'initial / cm³', 'titre / cm³']} rows={runs.map((r, i) => [r.rough ? 'rough' : `${i}`, r.fin.toFixed(2), r.init.toFixed(2), titres[i].toFixed(2) + (concordant.some((x) => x.i === i) ? ' ✓' : '')])} />
    </div>}
    footer={<div className="space-y-2 text-sm">
      {Number.isFinite(mean) ? <><p>Mean of the concordant titres = <strong>{mean.toFixed(2)} cm³</strong>. Moles HCl = 0.100 × {mean.toFixed(2)} ÷ 1000; NaOH + HCl is 1 : 1; concentration = moles ÷ 0.0250 dm³.</p>
        <ReadingCheck label="Concentration of the NaOH" unit="mol/dm³" truth={(0.1 * mean) / 25} tol={0.0015} testId="titr-conc" /></> : <p className="text-muted-foreground">Two accurate titres within 0.10 cm³ of each other unlock the calculation. Overshoot the colour change and the titre is too big.</p>}
    </div>} />;
}

// ───────────────────────────── rates (gas syringe) ─────────────────────────────

const RUN_COLOURS = ['hsl(0 75% 55%)', 'hsl(215 80% 55%)', 'hsl(140 60% 40%)', 'hsl(35 90% 50%)'];

/** Marble chips and hydrochloric acid with a gas syringe. Change size, concentration and temperature. */
export function RatesLab() {
  const [size, setSize] = useState<'lumps' | 'small chips' | 'powder'>('lumps');
  const [conc, setConc] = useState(1);
  const [temp, setTemp] = useState(20);
  const [run, setRun] = useState<{ t: number; k: number; label: string; pts: [number, number][] } | null>(null);
  const [done, setDone] = useState<{ label: string; pts: [number, number][] }[]>([]);
  const vMax = 48; // 0.20 g of marble (limiting) → 0.0020 mol CO₂ → 48 cm³
  const area = { lumps: 1, 'small chips': 2.2, powder: 6 }[size];
  const kOf = () => 0.006 * area * conc * 2 ** ((temp - 20) / 10);
  useTicker(Boolean(run && run.t < 300), (dt) => setRun((r) => {
    if (!r) return r; const t = Math.min(300, r.t + dt * 30);
    const pts = [...r.pts]; for (let s = pts.length * 30; s <= t + 1e-9; s += 30) pts.push([s, Math.round(vMax * (1 - Math.exp(-r.k * s)))]);
    if (t >= 300) setDone((d) => [...d.slice(-3), { label: r.label, pts }]);
    return { ...r, t, pts };
  }));
  const v = run ? vMax * (1 - Math.exp(-run.k * run.t)) : 0;
  const all = [...done, ...(run && run.t < 300 ? [{ label: run.label, pts: run.pts }] : [])];
  return <LabFrame title="Rate of reaction: gas syringe" testId="lab-rates"
    goal={<>0.20 g of marble (calcium carbonate) with excess hydrochloric acid; the gas syringe collects the carbon dioxide. Change one thing per run and compare the curves (30 s per second here).</>}
    stage={<svg viewBox="0 0 360 230" className="lab-svg">
      <path d="M60 110 L60 140 L30 200 Q26 212 40 212 L120 212 Q134 212 130 200 L100 140 L100 110 Z" fill={LAB_GLASS} stroke={LAB_INK} />
      <path d="M44 176 L116 176 L130 200 Q134 212 120 212 L40 212 Q26 212 30 200 Z" fill="hsl(200 60% 80% / .5)" />
      {Array.from({ length: size === 'powder' ? 28 : size === 'small chips' ? 9 : 4 }, (_, i) => <circle key={i} cx={44 + ((i * 37) % 72)} cy={204 - ((i * 13) % 8)} r={size === 'powder' ? 1.4 : size === 'small chips' ? 3 : 5.5} fill="hsl(30 10% 85%)" stroke={LAB_SOFT} strokeWidth={0.5} opacity={run ? Math.max(0.1, 1 - v / vMax) : 1} />)}
      {run && run.t < 300 && Array.from({ length: 6 }, (_, i) => <circle key={`b${i}`} cx={50 + i * 12} cy={190 - ((run.t * 7 + i * 13) % 14)} r={1.6} fill="#fff" opacity={0.8 * (1 - v / vMax)} />)}
      <rect x={70} y={100} width={20} height={12} fill={LAB_INK} />
      <path d="M80 100 L80 70 L150 70" fill="none" stroke={LAB_INK} strokeWidth={2} />
      <rect x={150} y={58} width={170} height={24} fill={LAB_GLASS} stroke={LAB_INK} />
      {Array.from({ length: 11 }, (_, i) => <g key={i}><line x1={152 + i * 16} x2={152 + i * 16} y1={58} y2={i % 5 === 0 ? 68 : 64} stroke={LAB_INK} /><text x={152 + i * 16} y={52} fontSize={8} textAnchor="middle" fill={LAB_SOFT}>{i % 2 === 0 ? i * 10 : ''}</text></g>)}
      <rect x={152 + v * 1.6} y={60} width={8} height={20} fill={LAB_SOFT} />
      <line x1={160 + v * 1.6} x2={300 + v * 1.6} y1={70} y2={70} stroke={LAB_SOFT} strokeWidth={3} />
      <text x={150} y={104} fontSize={10} fill={LAB_INK}>{run ? `${Math.floor(run.t)} s` : 'ready'} · {Math.round(v)} cm³ of gas</text>
    </svg>}
    side={<div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">{(['lumps', 'small chips', 'powder'] as const).map((s) => <LabButton key={s} onClick={() => setSize(s)} active={size === s}>{s}</LabButton>)}</div>
      <LabSlider label="Acid concentration" value={conc} min={0.5} max={2} step={0.5} unit=" mol/dm³" onChange={setConc} show={conc.toFixed(1)} />
      <LabSlider label="Temperature" value={temp} min={20} max={50} step={10} unit=" °C" onChange={setTemp} />
      <LabRow><LabButton kind="primary" onClick={() => setRun({ t: 0, k: kOf(), label: `${size}, ${conc.toFixed(1)} mol/dm³, ${temp} °C`, pts: [[0, 0]] })} disabled={Boolean(run && run.t < 300)} testId="rates-run"><Play size={13} /> Add the acid and time it</LabButton><LabButton onClick={() => { setDone([]); setRun(null); }}>Clear</LabButton></LabRow>
      {all.length > 0 && <DataTable head={['time / s', ...all.map((_, i) => `run ${i + 1} / cm³`)]} rows={Array.from({ length: Math.max(...all.map((a) => a.pts.length)) }, (_, j) => [j * 30, ...all.map((a) => (a.pts[j] ? a.pts[j][1] : ''))])} />}
    </div>}
    footer={all.length > 0 && <div className="grid gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
      <LabGraph xLabel="time / s" yLabel="volume of gas / cm³" xMax={300} yMax={60} series={all.map((a, i) => ({ points: a.pts, curve: a.pts, color: RUN_COLOURS[i % 4] }))} />
      <ul className="space-y-1 text-xs">{all.map((a, i) => <li key={i} className="flex items-center gap-2"><span className="inline-block h-2 w-4 rounded" style={{ background: RUN_COLOURS[i % 4] }} /> {a.label}</li>)}<li className="pt-1 text-muted-foreground">Faster runs are steeper at the start and flatten sooner, but all end at 48 cm³: the same mass of marble is used up each time.</li></ul>
    </div>} />;
}

// ───────────────────────────── thermometric titration ─────────────────────────────

/** Add sodium hydroxide 2 cm³ at a time to hydrochloric acid in a polystyrene cup and find the end point from the graph. */
export function ThermometricLab() {
  const [cAcid] = useState(() => +rnd(1.0, 1.5).toFixed(2));
  const [lid, setLid] = useState(true);
  const [rows, setRows] = useState<[number, number][]>([[0, 21.0]]);
  const cBase = 2.0; const vAcid = 25; const T0 = 21;
  const endV = (cAcid * vAcid) / cBase;
  const temp = (v: number) => { const n = Math.min(v * cBase, vAcid * cAcid) / 1000; const rise = (n * 57000) / ((vAcid + v) * 4.2); const loss = (lid ? 0.02 : 0.06) * v; return T0 + rise - loss; };
  const add = () => setRows((r) => { const v = r[r.length - 1][0] + 2; return v > 40 ? r : [...r, [v, Math.round(temp(v) * 10) / 10]]; });
  const rising = rows.filter(([v]) => v < endV - 1); const falling = rows.filter(([v]) => v > endV + 1);
  const f1 = bestFit(rising), f2 = bestFit(falling);
  const cross = f1 && f2 ? (f2.c - f1.c) / (f1.m - f2.m) : NaN;
  const last = rows[rows.length - 1];
  return <LabFrame title="Thermometric titration" testId="lab-thermometric"
    goal={<>2.00 mol/dm³ NaOH is added in 2 cm³ portions to 25.0 cm³ of HCl in a polystyrene cup. The temperature rises while acid is being neutralised, then falls. Where the two lines cross is the end point.</>}
    stage={<svg viewBox="0 0 360 230" className="lab-svg">
      <path d="M110 70 L126 210 L214 210 L230 70 Z" fill="hsl(0 0% 98%)" stroke={LAB_INK} />
      <path d="M116 120 L124 206 L216 206 L224 120 Z" fill="hsl(200 60% 80% / .5)" />
      {lid && <rect x={104} y={60} width={132} height={10} rx={2} fill={LAB_SOFT} />}
      <rect x={168} y={20} width={8} height={170} rx={4} fill="hsl(var(--card))" stroke={LAB_INK} />
      <rect x={170} y={180 - (last[1] - 15) * 6} width={4} height={12 + (last[1] - 15) * 6} fill="hsl(0 75% 52%)" />
      <circle cx={172} cy={194} r={7} fill="hsl(0 75% 52%)" />
      <text x={250} y={110} fontSize={22} fill={LAB_INK} fontFamily="monospace">{last[1].toFixed(1)} °C</text>
      <text x={250} y={130} fontSize={10} fill={LAB_SOFT}>{last[0]} cm³ of NaOH added</text>
    </svg>}
    side={<div className="space-y-3">
      <LabRow><LabButton kind="primary" onClick={add} disabled={last[0] >= 40} testId="thermo-add"><Plus size={13} /> Add 2 cm³ and stir</LabButton><LabButton onClick={() => setRows([[0, 21.0]])}><RotateCcw size={13} /> Start again</LabButton></LabRow>
      <LabButton onClick={() => { setLid(!lid); setRows([[0, 21.0]]); }} active={lid}>Lid {lid ? 'on' : 'off'}</LabButton>
      <DataTable head={['volume of NaOH / cm³', 'temperature / °C']} rows={rows.map(([v, T]) => [v, T.toFixed(1)])} />
    </div>}
    footer={rows.length > 3 && <div className="grid gap-3 md:grid-cols-2 md:items-center">
      <LabGraph xLabel="volume of NaOH / cm³" yLabel="temperature / °C" xMax={42} yMin={18} yMax={Math.max(...rows.map((r) => r[1])) + 2} series={[{ points: rows }]} extra={(map) => <>
        {f1 && <line x1={map(0, f1.c)[0]} y1={map(0, f1.c)[1]} x2={map(Math.min(40, (Number.isFinite(cross) ? cross : endV) + 2), f1.m * Math.min(40, (Number.isFinite(cross) ? cross : endV) + 2) + f1.c)[0]} y2={map(Math.min(40, (Number.isFinite(cross) ? cross : endV) + 2), f1.m * Math.min(40, (Number.isFinite(cross) ? cross : endV) + 2) + f1.c)[1]} stroke={LAB_ACCENT} strokeWidth={1.3} />}
        {f2 && <line x1={map(Math.max(0, cross - 2), f2.m * Math.max(0, cross - 2) + f2.c)[0]} y1={map(Math.max(0, cross - 2), f2.m * Math.max(0, cross - 2) + f2.c)[1]} x2={map(40, f2.m * 40 + f2.c)[0]} y2={map(40, f2.m * 40 + f2.c)[1]} stroke={LAB_ACCENT} strokeWidth={1.3} />}
        {Number.isFinite(cross) && <line x1={map(cross, 18)[0]} x2={map(cross, 18)[0]} y1={map(cross, 18)[1]} y2={map(cross, f1!.m * cross + f1!.c)[1]} stroke="hsl(0 70% 50%)" strokeDasharray="3 3" />}
      </>} />
      <div className="text-sm"><p>{Number.isFinite(cross) ? <>The lines cross at <strong>{cross.toFixed(1)} cm³</strong>: the volume that exactly neutralises the acid.</> : 'Keep adding until the temperature has clearly fallen for a few readings.'}</p>
        {Number.isFinite(cross) && <ReadingCheck label="Concentration of the HCl" unit="mol/dm³" truth={cAcid} tol={0.06} hint="Moles NaOH = 2.00 × volume ÷ 1000 = moles HCl (1 : 1); ÷ 0.0250 dm³." testId="thermo-conc" />}</div>
    </div>} />;
}

// ───────────────────────────── qualitative analysis: cations ─────────────────────────────

interface Cation { id: string; name: string; naoh: [string, string, boolean]; nh3: [string, string, boolean] | null; flame?: string; ammonia?: boolean }
// [precipitate colour, colour if it dissolves, dissolves in excess?]
const CATIONS: Cation[] = [
  { id: 'Al', name: 'aluminium, Al³⁺', naoh: ['#f4f4f4', 'transparent', true], nh3: ['#f4f4f4', '', false] },
  { id: 'Ca', name: 'calcium, Ca²⁺', naoh: ['#f4f4f4', '', false], nh3: null, flame: 'hsl(14 95% 55%)' },
  { id: 'Cr', name: 'chromium(III), Cr³⁺', naoh: ['#4f8a3f', 'hsl(120 40% 45% / .5)', true], nh3: ['#4f8a3f', '', false] },
  { id: 'Cu', name: 'copper(II), Cu²⁺', naoh: ['#7fc4ef', '', false], nh3: ['#7fc4ef', 'hsl(225 85% 40% / .85)', true], flame: 'hsl(165 80% 45%)' },
  { id: 'Fe2', name: 'iron(II), Fe²⁺', naoh: ['#6f8f4a', '', false], nh3: ['#6f8f4a', '', false] },
  { id: 'Fe3', name: 'iron(III), Fe³⁺', naoh: ['#9a4a1e', '', false], nh3: ['#9a4a1e', '', false] },
  { id: 'Zn', name: 'zinc, Zn²⁺', naoh: ['#f4f4f4', 'transparent', true], nh3: ['#f4f4f4', 'transparent', true] },
  { id: 'NH4', name: 'ammonium, NH₄⁺', naoh: ['', '', false], nh3: null, ammonia: true },
];
const FLAMES: Record<string, string> = { Li: 'hsl(350 90% 50%)', Na: 'hsl(45 100% 55%)', K: 'hsl(280 60% 70%)', Ba: 'hsl(95 70% 55%)' };

function TestTube({ x, liquid, ppt, label, fizz = false }: { x: number; liquid: string; ppt?: string; label: string; fizz?: boolean }) {
  return <g transform={`translate(${x} 30)`}>
    <path d="M0 0 L0 130 Q0 150 18 150 Q36 150 36 130 L36 0" fill={LAB_GLASS} stroke={LAB_INK} strokeWidth={1.2} />
    <path d="M1 70 L1 130 Q1 149 18 149 Q35 149 35 130 L35 70 Z" fill={liquid} />
    {ppt && <g>{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={5 + ((i * 7) % 26)} cy={92 + ((i * 11) % 48)} r={2.2} fill={ppt} opacity={0.9} />)}</g>}
    {fizz && Array.from({ length: 5 }, (_, i) => <circle key={i} cx={8 + i * 5} cy={76 + (i % 3) * 14} r={2} fill="#fff" stroke={LAB_SOFT} strokeWidth={0.4} className="lab-fizz" style={{ animationDelay: `${i * 0.15}s` }} />)}
    <text x={18} y={168} fontSize={9} textAnchor="middle" fill={LAB_SOFT}>{label}</text>
  </g>;
}

/** An unknown solution: add NaOH(aq) and NH₃(aq) a few drops, then in excess; flame-test the solid. Name the cation. */
export function CationLab() {
  const [unknown, setUnknown] = useState<Cation>(() => pickOne(CATIONS));
  const [flameMetal, setFlameMetal] = useState<string | null>(() => pickOne([null, 'Na', 'K', 'Li', 'Ba']));
  const [a, setA] = useState<0 | 1 | 2>(0); const [b, setB] = useState<0 | 1 | 2>(0);
  const [warm, setWarm] = useState(false); const [flame, setFlame] = useState(false);
  const [guess, setGuess] = useState(''); const [verdict, setVerdict] = useState<boolean | null>(null);
  const tube = (r: [string, string, boolean] | null, step: 0 | 1 | 2) => {
    const clear = 'hsl(200 50% 92% / .6)';
    const base = unknown.id === 'Cu' ? 'hsl(200 80% 75% / .55)' : unknown.id === 'Cr' ? 'hsl(130 30% 55% / .45)' : unknown.id === 'Fe3' ? 'hsl(40 80% 60% / .45)' : unknown.id === 'Fe2' ? 'hsl(110 40% 75% / .4)' : clear;
    if (!step || !r || !r[0]) return { liquid: base };
    if (step === 1) return { liquid: base, ppt: r[0] };
    return r[2] ? { liquid: r[1] === 'transparent' ? clear : r[1] } : { liquid: base, ppt: r[0] };
  };
  const ta = tube(unknown.naoh, a); const tb = tube(unknown.nh3, b);
  const flameColour = flame ? (unknown.flame ?? (flameMetal ? FLAMES[flameMetal] : 'hsl(30 90% 60%)')) : null;
  const fresh = () => { setUnknown(pickOne(CATIONS)); setFlameMetal(pickOne([null, 'Na', 'K', 'Li', 'Ba'])); setA(0); setB(0); setWarm(false); setFlame(false); setGuess(''); setVerdict(null); };
  const describe = (r: [string, string, boolean] | null, step: 0 | 1 | 2) => !step ? '' : !r || !r[0] ? (step === 1 ? 'no precipitate' : 'still no precipitate') : step === 1 ? 'precipitate forms' : r[2] ? 'precipitate dissolves' : 'precipitate stays';
  return <LabFrame title="Testing for cations" testId="lab-cations"
    goal={<>Solution X contains one unknown cation. Test one sample with sodium hydroxide and another with ammonia: a few drops first, then in excess. Look at the colour and whether it dissolves.</>}
    stage={<svg viewBox="0 0 360 220" className="lab-svg">
      <TestTube x={40} {...ta} label="+ NaOH(aq)" />
      <TestTube x={110} {...tb} label="+ NH₃(aq)" />
      {warm && <g transform="translate(40 8)"><rect x={-4} y={-6} width={44} height={10} rx={2} fill={unknown.ammonia ? 'hsl(220 70% 55%)' : 'hsl(0 70% 60%)'} /><text x={18} y={-10} fontSize={8} textAnchor="middle" fill={LAB_SOFT}>damp red litmus</text></g>}
      <g transform="translate(230 30)">
        <path d="M30 150 L50 150 L46 112 L34 112 Z" fill={LAB_SOFT} />
        {flameColour ? <path d="M40 112 C20 90 30 60 40 30 C50 60 60 90 40 112 Z" fill={flameColour} opacity={0.85} className="lab-flame" /> : <path d="M40 112 C32 100 34 86 40 74 C46 86 48 100 40 112 Z" fill="hsl(220 80% 60% / .6)" />}
        <line x1={78} y1={20} x2={44} y2={70} stroke={LAB_SOFT} strokeWidth={1.5} />
        <text x={40} y={168} fontSize={9} textAnchor="middle" fill={LAB_SOFT}>flame test</text>
      </g>
    </svg>}
    side={<div className="space-y-2.5">
      <LabRow><span className="w-16 text-xs">NaOH(aq)</span><LabButton onClick={() => setA(1)} active={a === 1} testId="cat-naoh-few">a few drops</LabButton><LabButton onClick={() => setA(2)} active={a === 2} disabled={a === 0} testId="cat-naoh-excess">in excess</LabButton><LabButton onClick={() => setWarm(true)} disabled={a === 0}><Flame size={12} /> warm + litmus</LabButton></LabRow>
      <LabRow><span className="w-16 text-xs">NH₃(aq)</span><LabButton onClick={() => setB(1)} active={b === 1} testId="cat-nh3-few">a few drops</LabButton><LabButton onClick={() => setB(2)} active={b === 2} disabled={b === 0} testId="cat-nh3-excess">in excess</LabButton></LabRow>
      <LabRow><LabButton onClick={() => setFlame(!flame)} active={flame}><Flame size={12} /> Flame test the solid</LabButton><LabButton onClick={fresh}><RotateCcw size={13} /> New unknown</LabButton></LabRow>
      <ul className="text-xs text-muted-foreground"><li>NaOH: {describe(unknown.naoh, a) || '–'}</li><li>NH₃: {describe(unknown.nh3, b) || '–'}</li>{warm && <li>Warming with NaOH: {unknown.ammonia ? 'a gas turns damp red litmus blue (ammonia)' : 'no gas'}</li>}</ul>
      <label className="block text-sm"><span className="font-medium">The cation is</span>
        <select value={guess} onChange={(e) => { setGuess(e.target.value); setVerdict(null); }} className="lab-input ml-2 w-auto" data-testid="cat-guess"><option value="">choose…</option>{CATIONS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button type="button" className="lab-btn is-primary ml-2" disabled={!guess} onClick={() => setVerdict(guess === unknown.id)}>Check</button></label>
      {verdict !== null && <p className={`lab-verdict ${verdict ? 'is-right' : 'is-wrong'}`}>{verdict ? `Right: ${unknown.name}.` : 'Not that one. Which tests haven’t you done yet?'}</p>}
    </div>} />;
}

// ───────────────────────────── anions and gases ─────────────────────────────

const ANIONS = [
  { id: 'CO3', name: 'carbonate, CO₃²⁻' }, { id: 'Cl', name: 'chloride, Cl⁻' }, { id: 'Br', name: 'bromide, Br⁻' }, { id: 'I', name: 'iodide, I⁻' },
  { id: 'SO4', name: 'sulfate, SO₄²⁻' }, { id: 'SO3', name: 'sulfite, SO₃²⁻' }, { id: 'NO3', name: 'nitrate, NO₃⁻' },
] as const;
const GASES = [{ id: 'H2', name: 'hydrogen' }, { id: 'O2', name: 'oxygen' }, { id: 'CO2', name: 'carbon dioxide' }, { id: 'NH3', name: 'ammonia' }, { id: 'Cl2', name: 'chlorine' }, { id: 'SO2', name: 'sulfur dioxide' }] as const;
const GAS_TESTS = ['lighted splint', 'glowing splint', 'limewater', 'damp red litmus', 'damp blue litmus', 'acidified KMnO₄(aq)'] as const;
function gasResult(gas: string, test: (typeof GAS_TESTS)[number]): string {
  const t: Record<string, Partial<Record<(typeof GAS_TESTS)[number], string>>> = {
    H2: { 'lighted splint': 'squeaky pop!' }, O2: { 'glowing splint': 'the splint relights', 'lighted splint': 'burns more brightly' },
    CO2: { limewater: 'limewater turns milky', 'lighted splint': 'splint goes out', 'damp blue litmus': 'turns slightly red' },
    NH3: { 'damp red litmus': 'turns blue' }, Cl2: { 'damp red litmus': 'bleached white', 'damp blue litmus': 'turns red, then bleached white' },
    SO2: { 'acidified KMnO₄(aq)': 'purple → colourless', 'damp blue litmus': 'turns red', 'lighted splint': 'splint goes out' },
  };
  return t[gas]?.[test] ?? 'no change';
}

/** Unknown anion (with the right and the wrong acid to acidify with) and unknown gases. */
export function AnionGasLab() {
  const [mode, setMode] = useState<'anion' | 'gas'>('anion');
  const [an, setAn] = useState(() => pickOne(ANIONS));
  const [acid, setAcid] = useState<'none' | 'HNO3' | 'HCl'>('none');
  const [log, setLog] = useState<string[]>([]);
  const [gas, setGas] = useState(() => pickOne(GASES));
  const [gasLog, setGasLog] = useState<string[]>([]);
  const [guess, setGuess] = useState(''); const [verdict, setVerdict] = useState<boolean | null>(null);
  const add = (reagent: string) => {
    let r = 'no visible change';
    if (reagent === 'dilute nitric acid' || reagent === 'dilute hydrochloric acid') { setAcid(reagent === 'dilute nitric acid' ? 'HNO3' : 'HCl'); r = an.id === 'CO3' ? 'effervescence (fizzing); the gas turns limewater milky' : 'no visible change'; }
    else if (reagent === 'aqueous silver nitrate') r = acid === 'HCl' ? 'white precipitate (but you added chloride with the HCl!)' : an.id === 'Cl' ? 'white precipitate' : an.id === 'Br' ? 'cream precipitate' : an.id === 'I' ? 'yellow precipitate' : an.id === 'CO3' && acid === 'none' ? 'pale precipitate (carbonate: you didn’t acidify first)' : 'no precipitate';
    else if (reagent === 'aqueous barium nitrate') r = an.id === 'SO4' ? 'white precipitate' : an.id === 'CO3' && acid === 'none' ? 'white precipitate (carbonate: you didn’t acidify first)' : an.id === 'SO3' && acid === 'none' ? 'white precipitate (sulfite: acidify first)' : 'no precipitate';
    else if (reagent === 'acidified KMnO₄(aq)') r = an.id === 'SO3' ? 'purple → colourless' : 'stays purple';
    else if (reagent === 'NaOH(aq) + aluminium foil, warm') r = an.id === 'NO3' ? 'gas turns damp red litmus blue (ammonia)' : 'no gas';
    setLog((l) => [...l, `${reagent}: ${r}`]);
  };
  const reset = () => { setAn(pickOne(ANIONS)); setGas(pickOne(GASES)); setAcid('none'); setLog([]); setGasLog([]); setGuess(''); setVerdict(null); };
  return <LabFrame title={mode === 'anion' ? 'Testing for anions' : 'Testing for gases'} testId="lab-anions"
    goal={mode === 'anion' ? <>Fresh samples of unknown solution Y for each test. Acidify first, and choose the acid carefully.</> : <>A gas jar of an unknown gas. Try the tests and name it.</>}
    stage={mode === 'anion' ? <ol className="lab-log" data-testid="anion-log">{log.length ? log.map((l, i) => <li key={i}>{l}</li>) : <li className="text-muted-foreground">Add a reagent to a fresh sample of Y. Results appear here.</li>}</ol>
      : <ol className="lab-log">{gasLog.length ? gasLog.map((l, i) => <li key={i}>{l}</li>) : <li className="text-muted-foreground">Pick a test.</li>}</ol>}
    side={<div className="space-y-2.5">
      <LabRow><LabButton onClick={() => { setMode('anion'); setGuess(''); setVerdict(null); }} active={mode === 'anion'}>Anions</LabButton><LabButton onClick={() => { setMode('gas'); setGuess(''); setVerdict(null); }} active={mode === 'gas'}><Wind size={12} /> Gases</LabButton><LabButton onClick={reset}><RotateCcw size={13} /> New unknowns</LabButton></LabRow>
      {mode === 'anion' ? <div className="flex flex-wrap gap-1.5">{['dilute nitric acid', 'dilute hydrochloric acid', 'aqueous silver nitrate', 'aqueous barium nitrate', 'acidified KMnO₄(aq)', 'NaOH(aq) + aluminium foil, warm'].map((r) => <LabButton key={r} onClick={() => add(r)} testId={`anion-${r.split(' ')[1] ?? r}`}>{r}</LabButton>)}</div>
        : <div className="flex flex-wrap gap-1.5">{GAS_TESTS.map((t) => <LabButton key={t} onClick={() => setGasLog((l) => [...l, `${t}: ${gasResult(gas.id, t)}`])}>{t}</LabButton>)}</div>}
      <label className="block text-sm"><span className="font-medium">It is</span>
        <select value={guess} onChange={(e) => { setGuess(e.target.value); setVerdict(null); }} className="lab-input ml-2 w-auto">{<option value="">choose…</option>}{(mode === 'anion' ? ANIONS : GASES).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <button type="button" className="lab-btn is-primary ml-2" disabled={!guess} onClick={() => setVerdict(guess === (mode === 'anion' ? an.id : gas.id))}>Check</button></label>
      {verdict !== null && <p className={`lab-verdict ${verdict ? 'is-right' : 'is-wrong'}`}>{verdict ? 'Right.' : 'Not that one. Look at the results again.'}</p>}
    </div>} />;
}

// ───────────────────────────── chromatography ─────────────────────────────

const DYES = [{ id: 'A', rf: 0.22, c: 'hsl(350 80% 50%)' }, { id: 'B', rf: 0.41, c: 'hsl(220 80% 50%)' }, { id: 'C', rf: 0.6, c: 'hsl(45 95% 50%)' }, { id: 'D', rf: 0.78, c: 'hsl(140 60% 40%)' }] as const;

/** Run a chromatogram: pencil or pen baseline, solvent above or below it, then measure Rf values. */
export function ChromatographyLab() {
  const mixture = useMemo(() => DYES.filter(() => Math.random() < 0.5).concat(DYES[Math.floor(Math.random() * 4)]).filter((d, i, arr) => arr.indexOf(d) === i), []);
  const [pen, setPen] = useState(false);
  const [high, setHigh] = useState(false);
  const [front, setFront] = useState(0);
  const [running, setRunning] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  useTicker(running, (dt) => setFront((f) => { const n = Math.min(8.5, f + dt * 1.6); if (n >= 8.5) setRunning(false); return n; }));
  const base = 1.5; const cm = 24; const Y = (h: number) => 250 - (base + h) * cm; // h above baseline in cm
  const lanes = [{ label: 'X', dyes: mixture }, ...DYES.map((d) => ({ label: d.id, dyes: [d] }))];
  const ruined = high; // spots dissolve into the solvent
  const spotH = (rf: number) => (ruined ? 0 : rf * front);
  return <LabFrame title="Paper chromatography" testId="lab-chromatography"
    goal={<>Ink X is a mixture. Spot it on the baseline with dyes A–D, stand the paper in solvent, run it, then work out Rf = distance moved by the spot ÷ distance moved by the solvent front.</>}
    stage={<svg viewBox="0 0 360 270" className="lab-svg">
      <rect x={40} y={30} width={260} height={230} fill="hsl(0 0% 99%)" stroke={LAB_LINE} />
      <rect x={40} y={high ? Y(0.3) : Y(-0.8)} width={260} height={260 - (high ? Y(0.3) : Y(-0.8))} fill="hsl(200 60% 80% / .35)" />
      {front > 0 && <rect x={41} y={Y(front)} width={258} height={Y(0) - Y(front)} fill="hsl(200 60% 85% / .25)" />}
      {front > 0 && !running && <line x1={40} x2={300} y1={Y(front)} y2={Y(front)} stroke={LAB_SOFT} strokeDasharray="5 4" />}
      <line x1={50} x2={290} y1={Y(0)} y2={Y(0)} stroke={pen ? 'hsl(230 70% 45%)' : 'hsl(0 0% 40%)'} strokeWidth={pen ? 1.6 : 1} />
      {pen && front > 1 && <rect x={50} y={Y(Math.min(front, 3))} width={240} height={Y(0) - Y(Math.min(front, 3))} fill="hsl(230 70% 50% / .12)" />}
      {lanes.map((lane, li) => <g key={lane.label}>
        <text x={70 + li * 50} y={Y(0) + 14} fontSize={10} textAnchor="middle" fill={LAB_INK}>{lane.label}</text>
        {lane.dyes.map((d) => { const h = spotH(d.rf); return <ellipse key={d.id} cx={70 + li * 50} cy={Y(h)} rx={6} ry={4 + (front > 0 ? 2 : 0)} fill={d.c} opacity={ruined && front > 0 ? 0.15 : 0.85} onClick={() => setPick(d.rf)} style={{ cursor: 'pointer' }} />; })}
      </g>)}
      {/* ruler */}
      <rect x={306} y={Y(9)} width={18} height={Y(0) - Y(9)} fill="hsl(45 80% 75% / .55)" stroke={LAB_LINE} />
      <Ticks x={306} y0={Y(0)} y1={Y(9)} v0={0} v1={9} minor={0.5} major={1} label />
      {ruined && front > 0 && <text x={50} y={22} fontSize={10} fill="hsl(0 70% 50%)">The spots dissolved into the solvent: the baseline was below the solvent level.</text>}
    </svg>}
    side={<div className="space-y-3">
      <LabRow><LabButton onClick={() => setPen(!pen)} active={pen} disabled={front > 0}>Baseline in {pen ? 'pen' : 'pencil'}</LabButton><LabButton onClick={() => setHigh(!high)} active={high} disabled={front > 0}>Solvent {high ? 'above' : 'below'} the baseline</LabButton></LabRow>
      <LabRow><LabButton kind="primary" onClick={() => setRunning(true)} disabled={running || front >= 8.5} testId="chrom-run"><Play size={13} /> Run</LabButton><LabButton onClick={() => setRunning(false)} disabled={!running}>Take it out</LabButton><LabButton onClick={() => { setFront(0); setRunning(false); setPick(null); }}><RotateCcw size={13} /> New paper</LabButton></LabRow>
      {front > 0 && !running && <p className="text-sm">Solvent front: <strong>{front.toFixed(1)} cm</strong> above the baseline. Tap a spot to measure it on the ruler.{pick !== null && !ruined && <> That spot moved <strong>{(pick * front).toFixed(1)} cm</strong>.</>}</p>}
      {pick !== null && !ruined && front > 0 && !running && <ReadingCheck label="Rf of that spot" truth={pick} tol={0.02} hint="Spot distance ÷ solvent-front distance, both from the baseline." testId="chrom-rf" />}
      {front > 0 && !running && !ruined && <p className="text-xs text-muted-foreground">Which dyes are in X? Match each X spot to a dye at the same height (same Rf). {pen ? 'The pen line ran up the paper with the solvent.' : ''}</p>}
    </div>} />;
}

// ───────────────────────────── salts: choose the method ─────────────────────────────

const SALT_TASKS = [
  { salt: 'copper(II) sulfate', from: 'copper(II) oxide + dilute sulfuric acid', m: 'A' }, { salt: 'zinc chloride', from: 'zinc carbonate + dilute hydrochloric acid', m: 'A' },
  { salt: 'magnesium sulfate', from: 'magnesium + dilute sulfuric acid', m: 'A' }, { salt: 'sodium chloride', from: 'sodium hydroxide(aq) + hydrochloric acid', m: 'B' },
  { salt: 'potassium nitrate', from: 'potassium hydroxide(aq) + nitric acid', m: 'B' }, { salt: 'barium sulfate', from: 'barium nitrate(aq) + sodium sulfate(aq)', m: 'C' },
  { salt: 'silver chloride', from: 'silver nitrate(aq) + sodium chloride(aq)', m: 'C' }, { salt: 'lead(II) iodide', from: 'lead(II) nitrate(aq) + potassium iodide(aq)', m: 'C' },
] as const;
const METHOD = { A: 'Excess solid + acid → filter off the extra solid → crystallise the filtrate', B: 'Titrate with an indicator → repeat with the same volumes, no indicator → crystallise', C: 'Mix the two solutions → filter → wash the precipitate → dry it' } as const;

/** Pick the right preparation method for a salt, and see the steps. */
export function SaltMethodLab() {
  const [i, setI] = useState(() => Math.floor(Math.random() * SALT_TASKS.length));
  const [chosen, setChosen] = useState<'A' | 'B' | 'C' | null>(null);
  const [score, setScore] = useState({ right: 0, tried: 0 });
  const task = SALT_TASKS[i];
  const choose = (m: 'A' | 'B' | 'C') => { if (chosen) return; setChosen(m); setScore((s) => ({ right: s.right + (m === task.m ? 1 : 0), tried: s.tried + 1 })); };
  return <LabFrame title="Making a salt: choose the method" testId="lab-salts"
    goal={<>Is the salt soluble? Is the other starting material soluble? Those two answers pick the method.</>}
    stage={<div className="p-3"><p className="text-sm text-muted-foreground">Make</p><p className="text-xl font-semibold">{task.salt}</p><p className="mt-1 text-sm">from {task.from}</p>
      <div className="mt-4 grid gap-2">{(['A', 'B', 'C'] as const).map((m) => <button key={m} type="button" onClick={() => choose(m)} className={`lab-choice ${chosen ? (m === task.m ? 'is-right' : m === chosen ? 'is-wrong' : '') : ''}`} data-testid={`salt-${m}`}><strong>{m === 'A' ? 'A. Excess solid' : m === 'B' ? 'B. Titration' : 'C. Precipitation'}</strong><span>{METHOD[m]}</span></button>)}</div></div>}
    side={<div className="space-y-3 text-sm">
      {chosen && <p className={`lab-verdict ${chosen === task.m ? 'is-right' : 'is-wrong'}`}>{task.m === 'C' ? `${task.salt} is insoluble, so it is made by precipitation; the salt is the residue on the filter paper.` : task.m === 'A' ? `${task.salt} is soluble and the starting solid is insoluble, so excess solid is added to make sure all the acid reacts.` : `${task.salt} is soluble and both reactants are solutions, so titration finds the exact volumes.`}</p>}
      <LabButton kind="primary" onClick={() => { setI((k) => (k + 1 + Math.floor(Math.random() * (SALT_TASKS.length - 1))) % SALT_TASKS.length); setChosen(null); }} testId="salt-next">Next salt</LabButton>
      <p className="text-xs text-muted-foreground">Score: {score.right} / {score.tried}</p>
    </div>} />;
}

