import type { Target } from './lessons';

/**
 * Fresh questions: every call makes a new question with new numbers, and works out the answer
 * and the full working in code, so there is always something new to practise. Maths uses ⟦…⟧
 * for typeset maths, like the notes.
 */
export interface Generated {
  prompt: string;
  steps: string[];
  answer: string;
  target: Target;
  /** text before the answer box, e.g. "x =" (maths), and the unit after it */
  lead?: string;
  unit?: string;
}

type Rand = () => number;
type Gen = (r: Rand) => Generated;

/** Small seeded random generator, so a lesson doesn't change while it's open. */
export function rng(seed: string): Rand {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** Round to dp decimal places without float noise. */
const round = (x: number, dp: number) => { const f = 10 ** dp; return Math.round((x + Number.EPSILON * Math.sign(x)) * f) / f; };
/** Plain number formatting for content: spaces as thousands separators, minus sign, no trailing zeros unless dp is given. */
export function num(x: number, dp?: number): string {
  const v = dp === undefined ? Number(x.toPrecision(12)) : round(x, dp);
  const [i, d] = (dp === undefined ? String(Math.abs(v)) : Math.abs(v).toFixed(dp)).split('.');
  const grouped = i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : i;
  return `${v < 0 ? '−' : ''}${grouped}${d ? `.${d}` : ''}`;
}
const sig = (x: number, n = 3) => Number(x.toPrecision(n));
const exact = (value: number, display = num(value)): Target => ({ value, display, decimals: (/\.(\d+)/.exec(display)?.[1].length ?? 0), approx: false });
const toDp = (value: number, dp: number): Target => ({ value: round(value, dp), display: num(value, dp), decimals: dp, approx: false });
/** 3 significant figures as written in an answer: 8.60, 0.0425, 1340 */
const fmt3 = (x: number) => { const t = x.toPrecision(3); return t.includes('e') ? num(Number(t)) : t.replace('-', '−'); };
const to3sf = (value: number): Target => ({ value, display: fmt3(value), decimals: 0, approx: true, sf: 3 });
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
/** 10 → "¹⁰", −3 → "⁻³" */
const sup = (n: number) => [...String(n)].map((c) => SUP[c]).join('');
/** Exact when it has at most two decimal places, otherwise checked to 3 significant figures. */
const niceOr3sf = (v: number): [Target, string] => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? [exact(round(v, 2)), num(round(v, 2))] : [to3sf(v), fmt3(v)]);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const signed = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);
const coef = (n: number, v: string) => (n === 1 ? v : n === -1 ? `−${v}` : `${num(n)}${v}`);

// ───────────────────────────── maths ─────────────────────────────

const percentChange: Gen = (r) => {
  const p = int(r, 4, 96) * 5; const pct = pick(r, [5, 8, 12, 15, 20, 25, 30, 35]); const up = r() < 0.5;
  const m = up ? 1 + pct / 100 : 1 - pct / 100; const ans = p * m;
  return {
    prompt: `A jacket costs $${p}. Its price is ${up ? 'increased' : 'decreased'} by ${pct}%. Work out the new price.`,
    steps: [`Multiplier: ⟦${up ? `1 + ${pct / 100}` : `1 − ${pct / 100}`} = ${num(m)}⟧`, `New price: ⟦${p} × ${num(m)} = ${num(ans, 2)}⟧`],
    answer: `$${num(ans, 2)}`, target: toDp(ans, 2), lead: '$',
  };
};

const reversePercent: Gen = (r) => {
  const original = int(r, 8, 60) * 25; const pct = pick(r, [10, 15, 20, 25, 30, 40]); const up = r() < 0.5;
  const m = up ? 1 + pct / 100 : 1 - pct / 100; const now = round(original * m, 2);
  return {
    prompt: `After a ${pct}% ${up ? 'increase' : 'decrease'}, a phone costs $${num(now, now % 1 ? 2 : undefined)}. Work out the price before the change.`,
    steps: [`The new price is ${up ? `${100 + pct}%` : `${100 - pct}%`} of the original, so the multiplier is ⟦${num(m)}⟧.`, `Original: ⟦${num(now)} ÷ ${num(m)} = ${num(original)}⟧`],
    answer: `$${num(original)}`, target: exact(original), lead: '$',
  };
};

const ratioShare: Gen = (r) => {
  let a = int(r, 1, 7); let b = int(r, 2, 9); if (a === b) b += 1; const g = gcd(a, b); a /= g; b /= g;
  const part = int(r, 3, 40) * 5; const total = (a + b) * part; const larger = Math.max(a, b) * part;
  return {
    prompt: `Share $${num(total)} in the ratio ⟦${a} : ${b}⟧. How much is the larger share?`,
    steps: [`Total parts: ⟦${a} + ${b} = ${a + b}⟧`, `One part: ⟦${num(total)} ÷ ${a + b} = ${part}⟧`, `Larger share: ⟦${Math.max(a, b)} × ${part} = ${num(larger)}⟧`],
    answer: `$${num(larger)}`, target: exact(larger), lead: '$',
  };
};

const compoundInterest: Gen = (r) => {
  const p = int(r, 4, 40) * 250; const rate = pick(r, [2, 2.5, 3, 3.5, 4, 5, 6]); const n = int(r, 2, 5);
  const amount = p * (1 + rate / 100) ** n;
  return {
    prompt: `$${num(p)} is invested at ${rate}% per year compound interest. Work out the value after ${n} years. Give your answer to the nearest cent.`,
    steps: [`Multiplier: ⟦1 + ${rate / 100} = ${num(1 + rate / 100)}⟧`, `Value: ⟦${num(p)} × ${num(1 + rate / 100)}${sup(n)} = ${num(amount, 2)}⟧`],
    answer: `$${num(amount, 2)}`, target: toDp(amount, 2), lead: '$',
  };
};

const hcfLcm: Gen = (r) => {
  const g = pick(r, [2, 3, 4, 5, 6, 8, 12]); let a = int(r, 2, 9); let b = int(r, 2, 9); while (gcd(a, b) !== 1 || a === b) { b = int(r, 2, 9); a = int(r, 2, 9); }
  const x = g * a; const y = g * b; const lcm = (x * y) / g; const askL = r() < 0.5;
  return {
    prompt: `Find the ${askL ? 'lowest common multiple (LCM)' : 'highest common factor (HCF)'} of ${x} and ${y}.`,
    steps: [`${x} = ${g} × ${a} and ${y} = ${g} × ${b}, and ${a} and ${b} share no factor.`, askL ? `LCM: ⟦${g} × ${a} × ${b} = ${lcm}⟧` : `HCF = ${g}`],
    answer: String(askL ? lcm : g), target: exact(askL ? lcm : g),
  };
};

const standardForm: Gen = (r) => {
  const a = int(r, 11, 95) / 10; const b = int(r, 11, 95) / 10; const m = int(r, 2, 8); const n = int(r, -6, 6);
  const product = a * b; const e = m + n + (product >= 10 ? 1 : 0); const mant = product >= 10 ? product / 10 : product;
  return {
    prompt: `Work out ⟦(${num(a)} × 10${sup(m)}) × (${num(b)} × 10${sup(n)})⟧. Give your answer in standard form.`,
    steps: [`Multiply the numbers: ⟦${num(a)} × ${num(b)} = ${num(product)}⟧`, `Add the powers: ⟦10${sup(m)} × 10${sup(n)} = 10${sup(m + n)}⟧`, product >= 10 ? `⟦${num(product)} × 10${sup(m + n)} = ${num(mant)} × 10${sup(e)}⟧` : `So the answer is ⟦${num(mant)} × 10${sup(e)}⟧`],
    answer: `⟦${num(mant)} × 10${sup(e)}⟧`, target: { value: mant * 10 ** e, display: `${num(mant)} × 10${sup(e)}`, decimals: 0, approx: false, sf: 4 },
  };
};

const linearEquation: Gen = (r) => {
  const x = int(r, -9, 12); let a = int(r, 2, 9); let c = int(r, 1, 7); if (a === c) a += 2; const b = int(r, -15, 15); const d = a * x + b - c * x;
  return {
    prompt: `Solve ⟦${coef(a, 'x')} ${signed(b)} = ${coef(c, 'x')} ${signed(d)}⟧`.replace(/\+ 0⟧|− 0⟧/, '⟧').replace(/ \+ 0 =| − 0 =/, ' ='),
    steps: [`Collect x on one side: ⟦${coef(a - c, 'x')} = ${num(d)} ${signed(-b)}⟧`, `⟦${coef(a - c, 'x')} = ${num(d - b)}⟧`, `⟦x = ${num(d - b)} ÷ ${num(a - c)} = ${num(x)}⟧`],
    answer: `⟦x = ${num(x)}⟧`, target: exact(x), lead: 'x',
  };
};

const simultaneous: Gen = (r) => {
  const x = int(r, -6, 8); const y = int(r, -6, 8);
  let a1 = int(r, 1, 5), b1 = int(r, 1, 5), a2 = int(r, 1, 5), b2 = -int(r, 1, 5);
  while (a1 * b2 - a2 * b1 === 0) { a2 = int(r, 1, 5); }
  const c1 = a1 * x + b1 * y; const c2 = a2 * x + b2 * y;
  const term = (a: number, v: string, first: boolean) => (first ? coef(a, v) : `${a < 0 ? '−' : '+'} ${coef(Math.abs(a), v)}`);
  // eliminate y: multiply eq1 by |b2| and eq2 by b1
  const k1 = Math.abs(b2), k2 = b1;
  return {
    prompt: `Solve the simultaneous equations ⟦${term(a1, 'x', true)} ${term(b1, 'y', false)} = ${num(c1)}⟧ and ⟦${term(a2, 'x', true)} ${term(b2, 'y', false)} = ${num(c2)}⟧. Find x.`,
    steps: [
      `Multiply the first equation by ${k1} and the second by ${k2} so the y terms cancel when added.`,
      `⟦${coef(a1 * k1 + a2 * k2, 'x')} = ${num(c1 * k1 + c2 * k2)}⟧`,
      `⟦x = ${num(c1 * k1 + c2 * k2)} ÷ ${a1 * k1 + a2 * k2} = ${num(x)}⟧`,
      `Substituting back gives ⟦y = ${num(y)}⟧.`,
    ],
    answer: `⟦x = ${num(x)}⟧, ⟦y = ${num(y)}⟧`, target: exact(x), lead: 'x',
  };
};

const substitution: Gen = (r) => {
  const a = int(r, -5, 6) || 2; const b = int(r, -4, 9) || 3; const p = int(r, 2, 5); const q = int(r, 2, 7);
  const v = p * a * a - q * b;
  return {
    prompt: `Find the value of ⟦${p}a² − ${q}b⟧ when ⟦a = ${num(a)}⟧ and ⟦b = ${num(b)}⟧.`,
    steps: [`⟦${p} × (${num(a)})² − ${q} × (${num(b)})⟧`, `⟦= ${p} × ${a * a} ${q * b < 0 ? `+ ${num(-q * b)}` : `− ${num(q * b)}`}⟧`, `⟦= ${num(v)}⟧`],
    answer: num(v), target: exact(v),
  };
};

const quadraticRoot: Gen = (r) => {
  const p = int(r, 1, 9); let q = int(r, 1, 9); if (q === p) q += 1;
  // (x − p)(x + q) = 0 → x² + (q − p)x − pq = 0
  const b = q - p; const c = -p * q;
  return {
    prompt: `Solve ⟦x² ${b === 0 ? '' : b === 1 ? '+ x ' : b === -1 ? '− x ' : `${signed(b)}x `}${signed(c)} = 0⟧ and give the positive solution.`,
    steps: [`Find two numbers that multiply to ${c} and add to ${b}: ${-p} and ${q}.`, `⟦(x − ${p})(x + ${q}) = 0⟧`, `⟦x = ${p}⟧ or ⟦x = −${q}⟧`],
    answer: `⟦x = ${p}⟧`, target: exact(p), lead: 'x',
  };
};

const fractionalIndex: Gen = (r) => {
  const [base, root] = pick(r, [[8, 3], [27, 3], [64, 3], [125, 3], [16, 4], [81, 4], [32, 5], [25, 2], [36, 2], [49, 2], [100, 2], [16, 2]] as const);
  const k = Math.round(base ** (1 / root)); const pw = int(r, 2, root === 2 ? 3 : 4); const val = k ** pw;
  return {
    prompt: `Evaluate ⟦${base}^(${pw}/${root})⟧`,
    steps: [`The denominator is the root: ⟦${root === 2 ? '√' : root === 3 ? '∛' : `${sup(root)}√`}${base} = ${k}⟧`, `The numerator is the power: ⟦${k}${sup(pw)} = ${val}⟧`],
    answer: String(val), target: exact(val),
  };
};

const gradient: Gen = (r) => {
  const x1 = int(r, -6, 4), y1 = int(r, -6, 6); const dx = pick(r, [1, 2, 4, 5]); const m = pick(r, [-3, -2, -1.5, -0.5, 0.5, 1, 1.5, 2, 3, 4]);
  const x2 = x1 + dx, y2 = y1 + m * dx;
  return {
    prompt: `Find the gradient of the line through ⟦(${num(x1)}, ${num(y1)})⟧ and ⟦(${num(x2)}, ${num(y2)})⟧.`,
    steps: [`Gradient = ⟦(y₂ − y₁)/(x₂ − x₁)⟧`, `⟦(${num(y2)} − (${num(y1)}))/(${num(x2)} − (${num(x1)})) = ${num(y2 - y1)}/${dx} = ${num(m)}⟧`],
    answer: num(m), target: exact(m),
  };
};

const pythagoras: Gen = (r) => {
  const a = int(r, 3, 15), b = int(r, 4, 20); const c = Math.sqrt(a * a + b * b);
  return {
    prompt: `A right-angled triangle has shorter sides ${a} cm and ${b} cm. Work out the length of the hypotenuse. Give your answer to 3 significant figures if it isn't exact.`,
    steps: [`⟦c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}⟧`, `⟦c = √${a * a + b * b} = ${Number.isInteger(c) ? c : num(sig(c, 5))}…⟧`],
    answer: `${Number.isInteger(c) ? c : fmt3(c)} cm`, target: Number.isInteger(c) ? exact(c) : to3sf(c), unit: 'cm',
  };
};

const trigSide: Gen = (r) => {
  const ang = int(r, 15, 70); const hyp = int(r, 5, 25); const useSin = r() < 0.5;
  const side = hyp * (useSin ? Math.sin(ang * Math.PI / 180) : Math.cos(ang * Math.PI / 180));
  return {
    prompt: `In a right-angled triangle the hypotenuse is ${hyp} cm and one angle is ${ang}°. Work out the side ${useSin ? 'opposite' : 'adjacent to'} the ${ang}° angle, to 3 significant figures.`,
    steps: [`${useSin ? 'Opposite and hypotenuse: use sine' : 'Adjacent and hypotenuse: use cosine'}.`, `⟦x = ${hyp} × ${useSin ? 'sin' : 'cos'} ${ang}° = ${num(sig(side, 5))}…⟧`],
    answer: `${fmt3(side)} cm`, target: to3sf(side), unit: 'cm',
  };
};

const circleArea: Gen = (r) => {
  const rad = int(r, 2, 20); const askArea = r() < 0.5; const val = askArea ? Math.PI * rad * rad : 2 * Math.PI * rad;
  return {
    prompt: `A circle has radius ${rad} cm. Work out its ${askArea ? 'area' : 'circumference'}, to 3 significant figures.`,
    steps: [askArea ? `⟦A = πr² = π × ${rad}²⟧` : `⟦C = 2πr = 2 × π × ${rad}⟧`, `⟦= ${num(sig(val, 6))}…⟧`],
    answer: `${fmt3(val)} ${askArea ? 'cm²' : 'cm'}`, target: to3sf(val), unit: askArea ? 'cm²' : 'cm',
  };
};

const cylinderVolume: Gen = (r) => {
  const rad = int(r, 2, 12); const h = int(r, 3, 25); const v = Math.PI * rad * rad * h;
  return {
    prompt: `A cylinder has radius ${rad} cm and height ${h} cm. Work out its volume, to 3 significant figures.`,
    steps: [`⟦V = πr²h = π × ${rad}² × ${h}⟧`, `⟦= ${num(sig(v, 6))}…⟧`],
    answer: `${fmt3(v)} cm³`, target: to3sf(v), unit: 'cm³',
  };
};

const trapezium: Gen = (r) => {
  const a = int(r, 3, 15), b = a + int(r, 2, 12), h = int(r, 2, 14); const area = ((a + b) / 2) * h;
  return {
    prompt: `A trapezium has parallel sides ${a} cm and ${b} cm, and the distance between them is ${h} cm. Work out its area.`,
    steps: [`⟦A = ½(a + b)h⟧`, `⟦= ½ × (${a} + ${b}) × ${h} = ${num(area)}⟧`],
    answer: `${num(area)} cm²`, target: exact(area), unit: 'cm²',
  };
};

const polygonAngle: Gen = (r) => {
  const n = pick(r, [5, 6, 8, 9, 10, 12, 15, 18, 20]); const ext = 360 / n; const inter = 180 - ext; const askInt = r() < 0.6;
  return {
    prompt: `Work out the size of one ${askInt ? 'interior' : 'exterior'} angle of a regular polygon with ${n} sides.`,
    steps: [`Exterior angle: ⟦360 ÷ ${n} = ${num(ext)}°⟧`, ...(askInt ? [`Interior angle: ⟦180 − ${num(ext)} = ${num(inter)}°⟧`] : [])],
    answer: `${num(askInt ? inter : ext)}°`, target: exact(askInt ? inter : ext), unit: '°',
  };
};

const meanOfList: Gen = (r) => {
  const n = int(r, 5, 8); const xs = Array.from({ length: n }, () => int(r, 2, 40)); const sum = xs.reduce((a, b) => a + b, 0); const mean = sum / n;
  const dp = Number.isInteger(mean) ? 0 : 1;
  return {
    prompt: `Find the mean of ${xs.join(', ')}.${dp ? ' Give your answer to 1 decimal place.' : ''}`,
    steps: [`Total: ⟦${xs.join(' + ')} = ${sum}⟧`, `Mean: ⟦${sum} ÷ ${n} = ${num(sig(mean, 6))}${dp && !Number.isInteger(mean * 10) ? '…' : ''}⟧`],
    answer: num(mean, dp), target: dp ? toDp(mean, 1) : exact(mean),
  };
};

const median: Gen = (r) => {
  const n = pick(r, [6, 7, 8, 9]); const xs = Array.from({ length: n }, () => int(r, 1, 30)); const sorted = [...xs].sort((a, b) => a - b);
  const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  return {
    prompt: `Find the median of ${xs.join(', ')}.`,
    steps: [`In order: ${sorted.join(', ')}`, n % 2 ? `The middle value is the ${(n + 1) / 2}th: ${med}` : `Middle two values: ${sorted[n / 2 - 1]} and ${sorted[n / 2]}, so ⟦(${sorted[n / 2 - 1]} + ${sorted[n / 2]}) ÷ 2 = ${num(med)}⟧`],
    answer: num(med), target: exact(med),
  };
};

const probabilityAnd: Gen = (r) => {
  const p = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]); const q = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.9]);
  const both = round(p * q, 4); const askNot = r() < 0.4; const val = askNot ? round(1 - p, 4) : both;
  return {
    prompt: askNot ? `The probability that a bus is late is ${p}. What is the probability that it is not late?` : `The probability that it rains on Monday is ${p}, and on Tuesday is ${q}, independently. Find the probability that it rains on both days.`,
    steps: askNot ? [`⟦P(not late) = 1 − ${p} = ${num(val)}⟧`] : [`Independent events: multiply.`, `⟦${p} × ${q} = ${num(both)}⟧`],
    answer: num(val), target: exact(val),
  };
};

// ───────────────────────────── physics ─────────────────────────────

const speedTime: Gen = (r) => {
  const t = int(r, 2, 9) * 5; const v = int(r, 2, 30); const d = v * t; const ask = pick(r, ['v', 'd'] as const);
  return ask === 'v'
    ? { prompt: `A cyclist travels ${d} m in ${t} s at a steady speed. Calculate the speed.`, steps: ['speed = distance ÷ time', `speed = ${d} ÷ ${t} = ${v} m/s`], answer: `${v} m/s`, target: exact(v), unit: 'm/s' }
    : { prompt: `A car moves at ${v} m/s for ${t} s. How far does it travel?`, steps: ['distance = speed × time', `distance = ${v} × ${t} = ${d} m`], answer: `${d} m`, target: exact(d), unit: 'm' };
};

const acceleration: Gen = (r) => {
  const u = int(r, 0, 10); const a = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4]); const t = int(r, 2, 12); const v = u + a * t;
  return { prompt: `A trolley speeds up from ${u} m/s to ${num(v)} m/s in ${t} s. Calculate its acceleration.`, steps: ['a = (v − u) ÷ t', `a = (${num(v)} − ${u}) ÷ ${t} = ${num(a)} m/s²`], answer: `${num(a)} m/s²`, target: exact(a), unit: 'm/s²' };
};

const newtonSecond: Gen = (r) => {
  const m = pick(r, [0.5, 2, 4, 5, 8, 12, 20, 60, 800, 1200]); const a = pick(r, [0.5, 1.5, 2, 3, 4, 2.5]); const f = m * a; const askA = r() < 0.5;
  return askA
    ? { prompt: `A resultant force of ${num(f)} N acts on a mass of ${num(m)} kg. Calculate the acceleration.`, steps: ['F = ma, so a = F ÷ m', `a = ${num(f)} ÷ ${num(m)} = ${num(a)} m/s²`], answer: `${num(a)} m/s²`, target: exact(a), unit: 'm/s²' }
    : { prompt: `A ${num(m)} kg object accelerates at ${num(a)} m/s². Calculate the resultant force on it.`, steps: ['F = ma', `F = ${num(m)} × ${num(a)} = ${num(f)} N`], answer: `${num(f)} N`, target: exact(f), unit: 'N' };
};

const densityQ: Gen = (r) => {
  const rho = pick(r, [0.8, 1.0, 2.7, 7.9, 8.9, 11.3, 19.3]); const v = int(r, 2, 50); const m = round(rho * v, 2);
  return { prompt: `A block has a mass of ${num(m)} g and a volume of ${v} cm³. Calculate its density.`, steps: ['density = mass ÷ volume', `density = ${num(m)} ÷ ${v} = ${num(rho)} g/cm³`], answer: `${num(rho)} g/cm³`, target: exact(rho), unit: 'g/cm³' };
};

const pressureQ: Gen = (r) => {
  const a = pick(r, [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 2]); const p = int(r, 2, 60) * 100; const f = round(p * a, 4);
  return { prompt: `A force of ${num(f)} N acts on an area of ${num(a)} m². Calculate the pressure.`, steps: ['p = F ÷ A', `p = ${num(f)} ÷ ${num(a)} = ${num(p)} Pa`], answer: `${num(p)} Pa`, target: exact(p), unit: 'Pa' };
};

const moments: Gen = (r) => {
  const f1 = int(r, 2, 12) * 5; const d1 = int(r, 2, 9) * 10; const d2 = pick(r, [10, 20, 25, 30, 40, 50, 60]); const f2 = (f1 * d1) / d2;
  const [target, shown] = niceOr3sf(f2);
  return { prompt: `A ${f1} N weight hangs ${d1} cm from the pivot of a balanced beam. How large a force is needed ${d2} cm from the pivot on the other side?`, steps: ['Balanced: clockwise moment = anticlockwise moment', `${f1} × ${d1} = F × ${d2}`, `F = ${f1 * d1} ÷ ${d2} = ${num(sig(f2, 6))} N`], answer: `${shown} N`, target, unit: 'N' };
};

const kineticEnergy: Gen = (r) => {
  const m = pick(r, [0.5, 2, 4, 10, 50, 60, 800]); const v = int(r, 2, 25); const ke = 0.5 * m * v * v;
  return { prompt: `Calculate the kinetic energy of a ${num(m)} kg mass moving at ${v} m/s.`, steps: ['E_k = ½mv²', `E_k = 0.5 × ${num(m)} × ${v}² = ${num(ke)} J`], answer: `${num(ke)} J`, target: exact(ke), unit: 'J' };
};

const gpe: Gen = (r) => {
  const m = pick(r, [0.5, 2, 5, 12, 50, 65]); const h = int(r, 2, 40); const e = m * 9.8 * h;
  return { prompt: `A ${num(m)} kg mass is lifted ${h} m. Calculate the gain in gravitational potential energy (g = 9.8 N/kg).`, steps: ['ΔE_p = mgΔh', `ΔE_p = ${num(m)} × 9.8 × ${h} = ${num(round(e, 2))} J`], answer: `${num(round(e, 2))} J`, target: exact(round(e, 2)), unit: 'J' };
};

const powerQ: Gen = (r) => {
  const t = pick(r, [2, 4, 5, 8, 10, 20, 25]); const p = int(r, 2, 60) * 10; const w = p * t;
  return { prompt: `A motor does ${num(w)} J of work in ${t} s. Calculate its power.`, steps: ['P = W ÷ t', `P = ${num(w)} ÷ ${t} = ${num(p)} W`], answer: `${num(p)} W`, target: exact(p), unit: 'W' };
};

const efficiency: Gen = (r) => {
  const input = int(r, 4, 40) * 50; const eff = pick(r, [20, 25, 30, 40, 60, 75, 80, 90]); const out = (input * eff) / 100;
  return { prompt: `A lamp takes in ${num(input)} J of electrical energy and gives out ${num(out)} J as light. Calculate its efficiency as a percentage.`, steps: ['efficiency = useful output ÷ total input × 100%', `${num(out)} ÷ ${num(input)} × 100 = ${eff}%`], answer: `${eff}%`, target: exact(eff), unit: '%' };
};

const heatCapacity: Gen = (r) => {
  const m = pick(r, [0.2, 0.5, 1, 1.5, 2, 3]); const dt = int(r, 5, 60); const e = m * 4200 * dt;
  return { prompt: `How much energy is needed to heat ${num(m)} kg of water by ${dt} °C? (specific heat capacity of water = 4200 J/(kg °C))`, steps: ['ΔE = mcΔθ', `ΔE = ${num(m)} × 4200 × ${dt} = ${num(e)} J`], answer: `${num(e)} J`, target: exact(e), unit: 'J' };
};

const waveSpeed: Gen = (r) => {
  const f = pick(r, [5, 20, 50, 200, 256, 440, 500, 1000]); const lam = pick(r, [0.2, 0.5, 0.75, 1.2, 1.5, 2, 3.4]); const v = round(f * lam, 4);
  const askLam = r() < 0.4;
  return askLam
    ? { prompt: `A wave travels at ${num(v)} m/s with frequency ${f} Hz. Calculate its wavelength.`, steps: ['v = fλ, so λ = v ÷ f', `λ = ${num(v)} ÷ ${f} = ${num(lam)} m`], answer: `${num(lam)} m`, target: exact(lam), unit: 'm' }
    : { prompt: `A wave has frequency ${f} Hz and wavelength ${num(lam)} m. Calculate its speed.`, steps: ['v = fλ', `v = ${f} × ${num(lam)} = ${num(v)} m/s`], answer: `${num(v)} m/s`, target: exact(v), unit: 'm/s' };
};

const ohmsLaw: Gen = (r) => {
  const i = pick(r, [0.1, 0.2, 0.25, 0.5, 1.5, 2, 3]); const res = pick(r, [4, 6, 10, 12, 20, 24, 48, 100]); const v = round(i * res, 3); const ask = pick(r, ['V', 'I', 'R'] as const);
  if (ask === 'V') return { prompt: `A current of ${num(i)} A flows through a ${res} Ω resistor. Calculate the potential difference across it.`, steps: ['V = IR', `V = ${num(i)} × ${res} = ${num(v)} V`], answer: `${num(v)} V`, target: exact(v), unit: 'V' };
  if (ask === 'I') return { prompt: `A ${num(v)} V supply is connected across a ${res} Ω resistor. Calculate the current.`, steps: ['I = V ÷ R', `I = ${num(v)} ÷ ${res} = ${num(i)} A`], answer: `${num(i)} A`, target: exact(i), unit: 'A' };
  return { prompt: `A component has ${num(v)} V across it and ${num(i)} A through it. Calculate its resistance.`, steps: ['R = V ÷ I', `R = ${num(v)} ÷ ${num(i)} = ${res} Ω`], answer: `${res} Ω`, target: exact(res), unit: 'Ω' };
};

const electricalEnergy: Gen = (r) => {
  const p = pick(r, [60, 100, 500, 800, 1200, 2000, 2500]); const t = pick(r, [10, 30, 60, 120, 300]); const e = p * t; const askP = r() < 0.35;
  return askP
    ? { prompt: `A heater uses ${num(e)} J of energy in ${t} s. Calculate its power.`, steps: ['P = E ÷ t', `P = ${num(e)} ÷ ${t} = ${num(p)} W`], answer: `${num(p)} W`, target: exact(p), unit: 'W' }
    : { prompt: `A ${num(p)} W appliance is switched on for ${t} s. How much energy does it transfer?`, steps: ['E = Pt', `E = ${num(p)} × ${t} = ${num(e)} J`], answer: `${num(e)} J`, target: exact(e), unit: 'J' };
};

const resistorsCombo: Gen = (r) => {
  const a = pick(r, [2, 3, 4, 6, 10, 12, 20]); const b = pick(r, [3, 4, 6, 12, 15, 30, 60]); const series = r() < 0.5;
  const total = series ? a + b : (a * b) / (a + b);
  const [target, shown] = niceOr3sf(total);
  return {
    prompt: `Resistors of ${a} Ω and ${b} Ω are connected in ${series ? 'series' : 'parallel'}. Calculate the combined resistance${series ? '' : ' (to 3 significant figures if not exact)'}.`,
    steps: series ? ['In series: R = R₁ + R₂', `R = ${a} + ${b} = ${total} Ω`] : ['In parallel: 1/R = 1/R₁ + 1/R₂, so R = (R₁ × R₂) ÷ (R₁ + R₂)', `R = (${a} × ${b}) ÷ (${a} + ${b}) = ${a * b} ÷ ${a + b} = ${num(sig(total, 6))} Ω`],
    answer: `${shown} Ω`, target, unit: 'Ω',
  };
};

const chargeQ: Gen = (r) => {
  const i = pick(r, [0.2, 0.5, 1.5, 2, 3, 4]); const t = pick(r, [10, 20, 30, 60, 120]); const q = round(i * t, 3);
  return { prompt: `A current of ${num(i)} A flows for ${t} s. How much charge passes?`, steps: ['Q = It', `Q = ${num(i)} × ${t} = ${num(q)} C`], answer: `${num(q)} C`, target: exact(q), unit: 'C' };
};

const transformer: Gen = (r) => {
  const np = pick(r, [100, 200, 400, 500, 1000, 1200]); const ratio = pick(r, [2, 4, 5, 10, 20]); const up = r() < 0.5; const ns = up ? np * ratio : np / ratio; const vp = pick(r, [12, 24, 120, 230, 240]); const vs = (vp * ns) / np;
  return { prompt: `A transformer has ${np} turns on the primary coil and ${num(ns)} on the secondary. The input voltage is ${vp} V. Calculate the output voltage.`, steps: ['Vs ÷ Vp = Ns ÷ Np', `Vs = ${vp} × ${num(ns)} ÷ ${np} = ${num(vs)} V`], answer: `${num(vs)} V`, target: exact(vs), unit: 'V' };
};

const halfLife: Gen = (r) => {
  const hl = pick(r, [2, 5, 6, 8, 10, 15, 30]); const n = int(r, 2, 5); const start = pick(r, [320, 400, 640, 800, 1600, 2400, 3200]); const left = start / 2 ** n;
  return { prompt: `A radioactive sample has an activity of ${start} Bq. Its half-life is ${hl} hours. What is the activity after ${hl * n} hours?`, steps: [`Number of half-lives: ${hl * n} ÷ ${hl} = ${n}`, `Halve ${n} times: ${start} ÷ 2${sup(n)} = ${num(left)} Bq`], answer: `${num(left)} Bq`, target: exact(left), unit: 'Bq' };
};

const momentum: Gen = (r) => {
  const m = pick(r, [0.2, 0.5, 2, 4, 60, 1000, 1500]); const v = int(r, 2, 30); const p = m * v;
  return { prompt: `Calculate the momentum of a ${num(m)} kg object moving at ${v} m/s.`, steps: ['p = mv', `p = ${num(m)} × ${v} = ${num(p)} kg m/s`], answer: `${num(p)} kg m/s`, target: exact(p), unit: 'kg m/s' };
};

// ───────────────────────────── chemistry ─────────────────────────────

const COMPOUNDS: [string, string, number][] = [
  ['water', 'H₂O', 18], ['carbon dioxide', 'CO₂', 44], ['sodium chloride', 'NaCl', 58.5], ['calcium carbonate', 'CaCO₃', 100], ['magnesium oxide', 'MgO', 40],
  ['sulfuric acid', 'H₂SO₄', 98], ['sodium hydroxide', 'NaOH', 40], ['methane', 'CH₄', 16], ['ammonia', 'NH₃', 17], ['copper(II) sulfate', 'CuSO₄', 159.5],
];

const molesFromMass: Gen = (r) => {
  const [name, formula, mr] = pick(r, COMPOUNDS); const n = pick(r, [0.1, 0.2, 0.25, 0.4, 0.5, 1.5, 2, 3]); const mass = round(n * mr, 3);
  return { prompt: `How many moles are in ${num(mass)} g of ${name}, ${formula}? (Mᵣ = ${num(mr)})`, steps: ['moles = mass ÷ Mᵣ', `moles = ${num(mass)} ÷ ${num(mr)} = ${num(n)} mol`], answer: `${num(n)} mol`, target: exact(n), unit: 'mol' };
};

const massFromMoles: Gen = (r) => {
  const [name, formula, mr] = pick(r, COMPOUNDS); const n = pick(r, [0.05, 0.1, 0.2, 0.3, 0.5, 2.5]); const mass = round(n * mr, 3);
  return { prompt: `Calculate the mass of ${num(n)} mol of ${name}, ${formula}. (Mᵣ = ${num(mr)})`, steps: ['mass = moles × Mᵣ', `mass = ${num(n)} × ${num(mr)} = ${num(mass)} g`], answer: `${num(mass)} g`, target: exact(mass), unit: 'g' };
};

const gasVolume: Gen = (r) => {
  const n = pick(r, [0.05, 0.1, 0.25, 0.5, 1.5, 2, 3]); const v = round(n * 24, 3); const askV = r() < 0.5;
  return askV
    ? { prompt: `What volume does ${num(n)} mol of a gas occupy at room temperature and pressure? (1 mol of gas occupies 24 dm³)`, steps: ['volume = moles × 24', `volume = ${num(n)} × 24 = ${num(v)} dm³`], answer: `${num(v)} dm³`, target: exact(v), unit: 'dm³' }
    : { prompt: `How many moles of gas are in ${num(v)} dm³ at room temperature and pressure? (1 mol of gas occupies 24 dm³)`, steps: ['moles = volume ÷ 24', `moles = ${num(v)} ÷ 24 = ${num(n)} mol`], answer: `${num(n)} mol`, target: exact(n), unit: 'mol' };
};

const concentration: Gen = (r) => {
  const c = pick(r, [0.1, 0.2, 0.25, 0.5, 1, 2]); const vcm = pick(r, [25, 50, 100, 200, 250, 500]); const n = round((c * vcm) / 1000, 5);
  return { prompt: `${num(n)} mol of solute is dissolved to make ${vcm} cm³ of solution. Calculate the concentration in mol/dm³.`, steps: [`Volume in dm³: ${vcm} ÷ 1000 = ${num(vcm / 1000)} dm³`, `concentration = moles ÷ volume = ${num(n)} ÷ ${num(vcm / 1000)} = ${num(c)} mol/dm³`], answer: `${num(c)} mol/dm³`, target: exact(c), unit: 'mol/dm³' };
};

const percentYield: Gen = (r) => {
  const theo = int(r, 10, 80); const pct = pick(r, [40, 50, 60, 64, 75, 80, 85, 90]); const actual = round((theo * pct) / 100, 2);
  return { prompt: `A reaction should make ${theo} g of product but only ${num(actual)} g is collected. Calculate the percentage yield.`, steps: ['percentage yield = actual ÷ theoretical × 100', `${num(actual)} ÷ ${theo} × 100 = ${pct}%`], answer: `${pct}%`, target: exact(pct), unit: '%' };
};

const ELEMENTS: [string, string, number, number][] = [
  ['sodium', 'Na', 11, 23], ['chlorine', 'Cl', 17, 35], ['magnesium', 'Mg', 12, 24], ['aluminium', 'Al', 13, 27], ['potassium', 'K', 19, 39], ['calcium', 'Ca', 20, 40], ['iron', 'Fe', 26, 56], ['oxygen', 'O', 8, 16], ['fluorine', 'F', 9, 19], ['sulfur', 'S', 16, 32],
];
const subatomic: Gen = (r) => {
  const [name, sym, z, a] = pick(r, ELEMENTS); const ask = pick(r, ['neutrons', 'protons', 'electrons'] as const); const val = ask === 'neutrons' ? a - z : z;
  return { prompt: `An atom of ${name} (${sym}) has proton number ${z} and nucleon number ${a}. How many ${ask} does it have?`, steps: ask === 'neutrons' ? ['neutrons = nucleon number − proton number', `${a} − ${z} = ${a - z}`] : [`The proton number gives the number of protons${ask === 'electrons' ? ', and a neutral atom has the same number of electrons' : ''}: ${z}`], answer: String(val), target: exact(val) };
};

const relativeFormulaMass: Gen = (r) => {
  const items: [string, string, number][] = [['CaCO₃', '40 + 12 + 3 × 16', 100], ['H₂SO₄', '2 × 1 + 32 + 4 × 16', 98], ['Mg(OH)₂', '24 + 2 × (16 + 1)', 58], ['NH₄NO₃', '14 + 4 × 1 + 14 + 3 × 16', 80], ['C₂H₅OH', '2 × 12 + 6 × 1 + 16', 46], ['Al₂O₃', '2 × 27 + 3 × 16', 102], ['CuO', '64 + 16', 80], ['Na₂CO₃', '2 × 23 + 12 + 3 × 16', 106]];
  const [f, working, mr] = pick(r, items);
  return { prompt: `Calculate the relative formula mass (Mᵣ) of ${f}. (Aᵣ: H = 1, C = 12, N = 14, O = 16, Na = 23, Mg = 24, Al = 27, S = 32, Ca = 40, Cu = 64)`, steps: [`Mᵣ = ${working}`, `Mᵣ = ${mr}`], answer: String(mr), target: exact(mr) };
};

// ───────────────────────────── computer science ─────────────────────────────

const binaryToDenary: Gen = (r) => {
  const v = int(r, 5, 255); const bits = v.toString(2).padStart(8, '0');
  const parts = [...bits].map((b, i) => (b === '1' ? 2 ** (7 - i) : 0)).filter(Boolean);
  return { prompt: `Convert the binary number ${bits} to denary.`, steps: ['Place values: 128 64 32 16 8 4 2 1', `${parts.join(' + ')} = ${v}`], answer: String(v), target: exact(v) };
};
const denaryToHexValue: Gen = (r) => {
  const v = int(r, 16, 255); const hex = v.toString(16).toUpperCase(); const hi = Math.floor(v / 16); const lo = v % 16;
  return { prompt: `The hexadecimal number ${hex} is stored in a register. What is it in denary?`, steps: [`${hex[0]} = ${hi} and ${hex[1]} = ${lo}`, `${hi} × 16 + ${lo} = ${v}`], answer: String(v), target: exact(v) };
};
const imageFileSize: Gen = (r) => {
  const w = pick(r, [640, 800, 1024, 1280, 1920]); const h = pick(r, [480, 600, 768, 720, 1080]); const depth = pick(r, [8, 16, 24]); const bytes = (w * h * depth) / 8; const kib = bytes / 1024;
  return { prompt: `An image is ${w} × ${h} pixels with a colour depth of ${depth} bits. Calculate the file size in kibibytes (KiB).`, steps: [`bits = ${w} × ${h} × ${depth} = ${num(w * h * depth)}`, `bytes = ${num(w * h * depth)} ÷ 8 = ${num(bytes)}`, `KiB = ${num(bytes)} ÷ 1024 = ${num(kib)}`], answer: `${num(kib)} KiB`, target: exact(kib), unit: 'KiB' };
};
const soundFileSize: Gen = (r) => {
  const rate = pick(r, [8000, 11000, 22000, 44000]); const res = pick(r, [8, 16]); const secs = int(r, 5, 60); const bytes = (rate * res * secs) / 8; const kib = bytes / 1024;
  return { prompt: `A mono sound file is sampled ${num(rate)} times per second with a sample resolution of ${res} bits for ${secs} seconds. Calculate the file size in bytes.`, steps: [`bits = ${num(rate)} × ${res} × ${secs} = ${num(rate * res * secs)}`, `bytes = ${num(rate * res * secs)} ÷ 8 = ${num(bytes)}`], answer: `${num(bytes)} bytes (${num(kib, 1)} KiB)`, target: exact(bytes), unit: 'bytes' };
};
const logicGate: Gen = (r) => {
  const a = int(r, 0, 1), b = int(r, 0, 1), c = int(r, 0, 1); const form = pick(r, ['(A AND B) OR C', 'NOT A AND B', 'A XOR (B OR C)', 'NOT (A OR B) OR C', '(A NAND B) AND C'] as const);
  const AND = (x: number, y: number) => x & y, OR = (x: number, y: number) => x | y, NOT = (x: number) => 1 - x;
  const val = form === '(A AND B) OR C' ? OR(AND(a, b), c) : form === 'NOT A AND B' ? AND(NOT(a), b) : form === 'A XOR (B OR C)' ? a ^ OR(b, c) : form === 'NOT (A OR B) OR C' ? OR(NOT(OR(a, b)), c) : AND(NOT(AND(a, b)), c);
  return { prompt: `Work out the output X = ${form} when A = ${a}, B = ${b}, C = ${c}.`, steps: [`Work from the brackets out, using A = ${a}, B = ${b}, C = ${c}.`, `X = ${val}`], answer: String(val), target: exact(val), lead: 'X' };
};
const transmissionTime: Gen = (r) => {
  const mib = pick(r, [2, 4, 8, 16, 32, 64]); const rate = pick(r, [1, 2, 4, 8, 16]); const secs = (mib * 8) / rate;
  return { prompt: `A ${mib} MiB file is sent over a connection that transmits ${rate} Mibit per second. How many seconds does it take?`, steps: [`${mib} MiB = ${mib} × 8 = ${mib * 8} Mibit`, `time = ${mib * 8} ÷ ${rate} = ${num(secs)} s`], answer: `${num(secs)} s`, target: exact(secs), unit: 's' };
};

/** Fresh-question makers by subject and topic. Topics without one just don't get fresh questions. */
export const GENERATORS: Record<string, Gen[]> = {
  'maths:number': [percentChange, reversePercent, ratioShare, compoundInterest, hcfLcm, standardForm],
  'maths:algebra': [linearEquation, simultaneous, substitution, quadraticRoot, fractionalIndex],
  'maths:coordinate-geometry': [gradient],
  'maths:geometry': [polygonAngle],
  'maths:mensuration': [circleArea, cylinderVolume, trapezium],
  'maths:trigonometry': [pythagoras, trigSide],
  'maths:statistics': [meanOfList, median],
  'maths:probability': [probabilityAnd],
  'physics:motion': [speedTime, acceleration, newtonSecond, densityQ, pressureQ, moments, kineticEnergy, gpe, powerQ, efficiency, momentum],
  'physics:thermal': [heatCapacity],
  'physics:waves': [waveSpeed],
  'physics:electrical-quantities': [ohmsLaw, electricalEnergy, chargeQ],
  'physics:electric-circuits': [resistorsCombo, ohmsLaw],
  'physics:electromagnetic-effects': [transformer],
  'physics:nuclear-physics': [halfLife],
  'chemistry:stoichiometry': [molesFromMass, massFromMoles, gasVolume, concentration, percentYield, relativeFormulaMass],
  'chemistry:atoms-elements-compounds': [subatomic, relativeFormulaMass],
  'computer-science:data-representation': [binaryToDenary, denaryToHexValue, imageFileSize, soundFileSize],
  'computer-science:data-transmission': [transmissionTime],
  'computer-science:boolean-logic': [logicGate],
};

export const hasGenerators = (subjectId: string, topicId: string) => Boolean(GENERATORS[`${subjectId}:${topicId}`]?.length);

/** `count` fresh questions for a topic (different every time the seed changes). */
export function freshQuestions(subjectId: string, topicId: string, count: number, seed: string): Generated[] {
  const gens = GENERATORS[`${subjectId}:${topicId}`];
  if (!gens?.length) return [];
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => gens[(i + Math.floor(r() * gens.length)) % gens.length](r));
}
