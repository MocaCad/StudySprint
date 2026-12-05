/**
 * Converts the plain maths notation used in Study Sprint's content (e.g. "x = (−b ± √(b² − 4ac))/2a")
 * into LaTeX for KaTeX, so formulas render the way they're printed in exam papers: stacked fractions,
 * proper roots, italic variables and upright words.
 *
 * Content marks maths with ⟦ … ⟧. Inside the brackets:
 *   a/b               stacked fraction (operands are juxtaposed terms; outer brackets are dropped)
 *   √x, √(…), ∛x, ⁿ√x  roots
 *   x², aᵐ⁺ⁿ, a^(m/n)  powers;  x₁, Eₖ  subscripts
 *   sin A, cos θ       functions;  ½ ⅓ ¼ ¾  fractions;  π θ α …  Greek
 *   words              upright text (2–3 letter lower-case runs such as "ac" or "kx" are products)
 *   tex:…              raw LaTeX escape hatch
 */

const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁺": "+", "⁻": "-", "⁽": "(", "⁾": ")", "ⁿ": "n", "ᵐ": "m", "ˣ": "x", "ʸ": "y", "ᵃ": "a", "ᵇ": "b", "ᵏ": "k", "ᵗ": "t", "ⁱ": "i", "ʳ": "r", "ᵖ": "p", "ᵠ": "q" };
const SUB: Record<string, string> = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "₊": "+", "₋": "-", "ₙ": "n", "ₐ": "a", "ₓ": "x", "ₖ": "k", "ₜ": "t", "ₘ": "m", "ₚ": "p", "ᵣ": "r", "ₛ": "s", "ₑ": "e", "ₒ": "o", "ₕ": "h", "ₗ": "l", "ᵢ": "i", "ⱼ": "j" };
const GREEK: Record<string, string> = { "π": "\\pi", "θ": "\\theta", "α": "\\alpha", "β": "\\beta", "γ": "\\gamma", "δ": "\\delta", "Δ": "\\Delta", "λ": "\\lambda", "μ": "\\mu", "ρ": "\\rho", "σ": "\\sigma", "Σ": "\\Sigma", "φ": "\\phi", "ω": "\\omega", "Ω": "\\Omega", "ε": "\\varepsilon", "ξ": "\\xi", "ℰ": "\\mathscr{E}" };
const OPS: Record<string, string> = { "+": "+", "−": "-", "-": "-", "–": "-", "×": "\\times", "÷": "\\div", "=": "=", "≠": "\\neq", "<": "<", ">": ">", "≤": "\\leq", "≥": "\\geq", "⩽": "\\leqslant", "⩾": "\\geqslant", "±": "\\pm", "∝": "\\propto", "→": "\\rightarrow", "⇒": "\\Rightarrow", "≈": "\\approx", "≡": "\\equiv", "∩": "\\cap", "∪": "\\cup", "∈": "\\in", "∉": "\\notin", "⊂": "\\subset", "⊆": "\\subseteq", "⊄": "\\not\\subset", ":": ":", "|": "|", "∠": "\\angle", "∥": "\\parallel", "⊥": "\\perp", "·": "\\cdot", "∞": "\\infty", "∅": "\\varnothing", "…": "\\ldots", ",": ",", ";": ";", "!": "!", "{": "\\{", "}": "\\}", "[": "[", "]": "]", "'": "'", "′": "'", "″": "''", "*": "\\times", "&": "\\&" };
const VULGAR: Record<string, [string, string]> = { "½": ["1", "2"], "⅓": ["1", "3"], "⅔": ["2", "3"], "¼": ["1", "4"], "¾": ["3", "4"], "⅕": ["1", "5"], "⅖": ["2", "5"], "⅗": ["3", "5"], "⅘": ["4", "5"], "⅙": ["1", "6"], "⅚": ["5", "6"], "⅛": ["1", "8"], "⅜": ["3", "8"], "⅝": ["5", "8"], "⅞": ["7", "8"] };
const UNIT_LETTERS = new Set(["m", "g", "s", "h", "l"]);
const FUNCTIONS = new Set(["sin", "cos", "tan", "log", "ln", "lg", "exp"]);
/** Short lower-case runs that are words, not products of variables. */
const SHORT_WORDS = new Set(["a", "an", "and", "or", "of", "the", "is", "in", "on", "to", "at", "by", "be", "if", "so", "as", "for", "per", "not", "are", "all", "any", "new", "old", "sum", "set", "odd", "add", "one", "two", "six", "ten", "few", "get", "let", "can", "put", "out", "off", "top", "end", "but", "yes", "no", "cm", "mm", "km", "kg", "mg", "ml", "min", "max", "mod", "div", "hcf", "lcm", "cos", "hr", "hrs", "day", "yr", "yrs", "rad", "deg", "tan", "use", "has", "its", "was", "way", "lot", "box", "bag", "pen", "red", "car", "men", "kmh", "mph", "lb", "oz", "ft", "in", "pa", "eg", "ie", "etc", "un", "dp", "sf", "dm", "up", "we", "me", "my", "it", "do", "go", "he", "us", "am", "arc", "run", "opp", "hyp", "adj", "rise", "area"]);
/** Upper-case abbreviations that are written upright. */
const ABBREV = new Set(["HCF", "LCM", "LQ", "UQ", "IQR", "SA", "CSA", "TSA", "LB", "UB", "LHS", "RHS", "CF", "SF", "DP", "SD", "GCD", "USD", "PKR", "SAR", "AED", "NOT", "AND", "OR", "XOR", "NAND", "NOR"]);

type Node =
  | { k: "atom"; tex: string; sp: boolean; group?: string; isFrac?: boolean; word?: boolean }
  | { k: "op"; tex: string; sp: boolean }
  | { k: "slash"; sp: boolean };

export interface MathOptions { /** Render at display size (full-size fractions); powers and subscripts still shrink. Default true. */ display?: boolean }

export function plainToLatex(src: string, opts: MathOptions = {}): string {
  const s = src.trim();
  if (s.startsWith("tex:")) return s.slice(4);
  const fracCmd = "\\frac";
  const chars = [...s];
  let i = 0;

  const isLetter = (c: string | undefined) => !!c && /[A-Za-z]/.test(c);
  const isDigit = (c: string | undefined) => !!c && /[0-9]/.test(c);

  const frac = (num: string, den: string) => `${fracCmd}{${num}}{${den}}`;

  function readGroup(open: string, close: string): string {
    // assumes chars[i] === open
    let depth = 0;
    const start = i;
    for (; i < chars.length; i++) {
      if (chars[i] === open) depth++;
      else if (chars[i] === close) { depth--; if (depth === 0) { i++; return chars.slice(start + 1, i - 1).join(""); } }
    }
    return chars.slice(start + 1).join("");
  }

  /** Parse a sequence up to the end of the string (sub-sequences are parsed recursively). */
  function parseSeq(text: string): Node[] {
    return parseWith(text);
  }

  function parseWith(text: string): Node[] {
    const saveChars = chars.slice();
    const saveI = i;
    chars.length = 0; chars.push(...text); i = 0;
    const nodes: Node[] = [];
    let sp = false;
    let pendingIndex: string | null = null;
    while (i < chars.length) {
      const c = chars[i];
      if (c === " " || c === " " || c === " ") { sp = true; i++; continue; }
      // root index written as a superscript just before √ (e.g. ⁿ√a)
      if (SUP[c] && chars[i + 1] === "√" && (nodes.length === 0 || sp || nodes[nodes.length - 1].k !== "atom")) {
        pendingIndex = SUP[c]; i++; continue;
      }
      if (SUP[c] || c === "^" || c === "_" || SUB[c] || c === "°" || c === "′" || c === "'" || c === "″") {
        const prev = nodes[nodes.length - 1];
        if (prev && prev.k === "atom" && !sp) {
          if (prev.word) { prev.tex = `\\text{${prev.tex}}`; prev.word = false; } // a unit with a power, e.g. cm²
          if (SUP[c]) {
            let v = ""; while (i < chars.length && SUP[chars[i]]) v += SUP[chars[i++]];
            prev.tex = `{${prev.tex}}^{${v}}`;
          } else if (c === "^") {
            i++;
            let v: string;
            if (chars[i] === "(") v = toTex(readGroup("(", ")"));
            else { v = ""; if (chars[i] === "-" || chars[i] === "−") v += chars[i++] === "−" ? "-" : "-"; while (i < chars.length && /[0-9A-Za-z.]/.test(chars[i])) v += chars[i++]; }
            prev.tex = `{${prev.tex}}^{${v.replace(/\\frac/g, "\\tfrac")}}`; // fractional powers stay readable
          } else if (c === "_") {
            i++;
            let v: string;
            if (chars[i] === "(") v = toTex(readGroup("(", ")"));
            else { v = ""; while (i < chars.length && /[0-9A-Za-z]/.test(chars[i])) v += chars[i++]; }
            prev.tex = `{${prev.tex}}_{${v}}`;
          } else if (SUB[c]) {
            let v = ""; while (i < chars.length && SUB[chars[i]]) v += SUB[chars[i++]];
            prev.tex = `{${prev.tex}}_{${v}}`;
          } else if (c === "°") { prev.tex = `${prev.tex}^{\\circ}`; i++; }
          else { prev.tex = `${prev.tex}'`; i++; }
          prev.group = undefined; prev.isFrac = false;
          continue;
        }
        if (SUP[c]) { let v = ""; while (i < chars.length && SUP[chars[i]]) v += SUP[chars[i++]]; nodes.push({ k: "atom", tex: `{}^{${v}}`, sp }); sp = false; continue; }
        if (c === "°") { nodes.push({ k: "atom", tex: "^{\\circ}", sp }); sp = false; i++; continue; }
      }
      if (isDigit(c) || (c === "." && isDigit(chars[i + 1]))) {
        // numbers, including Cambridge digit grouping: 15 000, 1,500, 0.000 3
        const NUM = /\d{1,3}(?:[ ,]\d{3})+(?!\d)(?:\.\d+(?: \d{1,3})*)?|\d*\.\d{3}(?: \d{1,3})+(?!\d)|\d+(?:\.\d+)?|\.\d+/y;
        NUM.lastIndex = 0;
        const rest = chars.slice(i).join("");
        const m = NUM.exec(rest);
        const raw = m ? m[0] : c;
        i += [...raw].length;
        nodes.push({ k: "atom", tex: raw.replace(/,/g, "{,}").replace(/ /g, "\\,"), sp }); sp = false; continue;
      }
      if (VULGAR[c]) { const [n, d] = VULGAR[c]; nodes.push({ k: "atom", tex: frac(n, d), sp, isFrac: true }); sp = false; i++; continue; }
      if (c === "√" || c === "∛") {
        const index = c === "∛" ? "3" : pendingIndex; pendingIndex = null;
        i++;
        while (chars[i] === " ") i++;
        let inner: string;
        if (chars[i] === "(") inner = toTex(readGroup("(", ")"));
        else {
          let v = "";
          if (isDigit(chars[i])) { while (i < chars.length && (isDigit(chars[i]) || (chars[i] === "." && isDigit(chars[i + 1])))) v += chars[i++]; }
          while (i < chars.length && (isLetter(chars[i]) || GREEK[chars[i]])) { v += chars[i++]; if (v.length > 3) break; }
          inner = toTex(v);
        }
        nodes.push({ k: "atom", tex: index ? `\\sqrt[${index}]{${inner}}` : `\\sqrt{${inner}}`, sp }); sp = false; continue;
      }
      if (c === "(") {
        const inner = readGroup("(", ")");
        const innerNodes = parseSeq(inner);
        const innerTex = serialise(innerNodes);
        const singleFrac = innerNodes.length === 1 && innerNodes[0].k === "atom" && innerNodes[0].isFrac;
        const big = /\\frac/.test(innerTex);
        nodes.push({ k: "atom", tex: big ? `\\left(${innerTex}\\right)` : `(${innerTex})`, sp, group: innerTex, isFrac: false });
        if (singleFrac) (nodes[nodes.length - 1] as { singleFrac?: boolean }).singleFrac = true;
        sp = false; continue;
      }
      if (c === "/") { nodes.push({ k: "slash", sp }); sp = false; i++; continue; }
      if (GREEK[c]) { nodes.push({ k: "atom", tex: GREEK[c] + " ", sp }); sp = false; i++; continue; }
      if (isLetter(c)) {
        let run = "";
        while (i < chars.length && (isLetter(chars[i]) || (chars[i] === "-" && isLetter(chars[i - 1]) && isLetter(chars[i + 1]) && run.length > 1))) run += chars[i++];
        if (FUNCTIONS.has(run)) {
          let fn = `\\${run}`;
          if (SUP[chars[i]]) { let v = ""; while (i < chars.length && SUP[chars[i]]) v += SUP[chars[i++]]; fn = `${fn}^{${v}}`; }
          // function argument: next atom (skipping one space)
          let j = i; while (chars[j] === " ") j++;
          let arg = "";
          if (chars[j] === "(") { i = j; arg = `\\left(${toTex(readGroup("(", ")"))}\\right)`; }
          else if (chars[j] && (isLetter(chars[j]) || GREEK[chars[j]] || isDigit(chars[j]))) {
            i = j; let v = "";
            if (isDigit(chars[i])) { while (i < chars.length && (isDigit(chars[i]) || chars[i] === ".")) v += chars[i++]; }
            else { v += chars[i++]; }
            while (i < chars.length && (SUP[chars[i]] || SUB[chars[i]] || chars[i] === "°" || chars[i] === "′")) v += chars[i++];
            arg = toTex(v);
          }
          nodes.push({ k: "atom", tex: `${fn} ${arg}`.trim(), sp }); sp = false; continue;
        }
        const isUpper = /^[A-Z]+$/.test(run);
        const isLower = /^[a-z]+$/.test(run);
        const before = nodes[nodes.length - 1];
        const attached = !sp && !!before && before.k === "atom" && !before.word; // e.g. 4ac, 2πr, πrl
        let product = false; let word = false;
        const afterNumber = sp && !!before && before.k === "atom" && /^[\d.,{}\\]+$/.test(before.tex);
        if (run.length === 1 && afterNumber && UNIT_LETTERS.has(run) && !/[=+\-−×÷/]/.test(chars[i] ?? "")) word = true; // 3000 g, 3.75 h
        else if (run.length === 1) product = true;
        else if (isUpper && run.length <= 3 && !ABBREV.has(run)) product = true; // AB, OA, ABC: line segments / points
        else if (!isUpper && !isLower && run.length <= 3 && !/^[A-Z][a-z]{2,}$/.test(run) && !["Mr", "Ms", "Dr", "Rs", "St", "No", "KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "Hz", "kWh"].includes(run)) product = true; // IVt, Pt
        else if (isLower && !SHORT_WORDS.has(run) && (attached ? run.length <= 4 : run.length === 2)) product = true; // ac, kx, 4ac, πrl
        else word = true;
        if (product) {
          // one atom per letter, so a power binds to the last letter only (mv² = m·v²)
          run.split("").forEach((letter, k) => nodes.push({ k: "atom", tex: letter, sp: k === 0 ? sp : false }));
          sp = false; continue;
        }
        const tex = run;
        if (word) {
          // merge consecutive words (with their spaces) into one \text{}
          const prev = nodes[nodes.length - 1];
          if (prev && prev.k === "atom" && prev.word) { prev.tex = `${prev.tex}${sp ? " " : ""}${run}`; sp = false; continue; }
          nodes.push({ k: "atom", tex: run, sp, word: true }); sp = false; continue;
        }
      }
      if (c === "$") { nodes.push({ k: "atom", tex: "\\$", sp }); sp = false; i++; continue; }
      if (c === "%") {
        const prev = nodes[nodes.length - 1];
        if (prev && prev.k === "atom" && !prev.word && !sp) prev.tex += "\\%";
        else nodes.push({ k: "atom", tex: "\\%", sp });
        sp = false; i++; continue;
      }
      if (OPS[c] !== undefined) { nodes.push({ k: "op", tex: OPS[c], sp }); sp = false; i++; continue; }
      // anything else: keep as text
      nodes.push({ k: "atom", tex: c, sp, word: true }); sp = false; i++;
    }
    const result = applyFractions(nodes);
    chars.length = 0; chars.push(...saveChars); i = saveI;
    return result;
  }

  /** Turn `term / term` into stacked fractions. A term is a run of atoms with no spaces between them. */
  function applyFractions(nodes: Node[]): Node[] {
    const out = nodes.slice();
    for (let idx = 0; idx < out.length; idx++) {
      const n = out[idx];
      if (n.k !== "slash") continue;
      // left term
      let l = idx - 1; if (l < 0 || out[l].k !== "atom") continue;
      let lStart = l;
      while (lStart > 0 && out[lStart - 1].k === "atom" && !out[lStart].sp && !(out[lStart - 1] as { word?: boolean }).word && !(out[lStart] as { word?: boolean }).word) lStart--;
      // right term
      const r = idx + 1; if (r >= out.length || out[r].k !== "atom") continue;
      let rEnd = r;
      while (rEnd + 1 < out.length && out[rEnd + 1].k === "atom" && !out[rEnd + 1].sp && !(out[rEnd] as { word?: boolean }).word && !(out[rEnd + 1] as { word?: boolean }).word) rEnd++;
      const operand = (from: number, to: number) => {
        const slice = out.slice(from, to + 1) as Extract<Node, { k: "atom" }>[];
        if (slice.length === 1 && slice[0].group !== undefined) return slice[0].group;
        return serialise(slice.map((a, k) => (k === 0 ? { ...a, sp: false } : a)));
      };
      const tex = frac(operand(lStart, l), operand(r, rEnd));
      out.splice(lStart, rEnd - lStart + 1, { k: "atom", tex, sp: out[lStart].sp, isFrac: true });
      idx = lStart;
    }
    // drop brackets around a lone fraction, e.g. (θ/360) × 2πr or (4/3)πr³
    return out.map((n) => (n.k === "atom" && (n as { singleFrac?: boolean }).singleFrac && n.group ? { ...n, tex: n.group, isFrac: true } : n));
  }

  function serialise(nodes: Node[]): string {
    let out = "";
    nodes.forEach((n, k) => {
      if (n.k === "slash") { out += "/"; return; }
      if (n.k === "op") { out += `${n.tex} `; return; }
      if (n.word) {
        const prev = nodes[k - 1]; const next = nodes[k + 1];
        const pre = n.sp && prev && prev.k === "atom" ? " " : "";
        const post = next && next.sp && next.k === "atom" ? " " : "";
        out += `\\text{${pre}${n.tex.replace(/([{}\\#$%&_^~])/g, "\\$1")}${post}}`;
        return;
      }
      const prev = nodes[k - 1];
      // keep a little space between separate numbers/letters written apart, e.g. "bc cos A",
      // but not in a mixed number such as 1 3/20 or 2⅓
      const mixed = prev && prev.k === "atom" && /^\d+$/.test(prev.tex) && n.isFrac;
      if (n.sp && prev && prev.k === "atom" && !prev.word && !mixed) out += "\\,";
      out += n.tex;
    });
    return out.trim();
  }

  function toTex(text: string): string { return serialise(parseSeq(text)); }

  const tex = toTex(s);
  return opts.display === false ? tex : `\\displaystyle ${tex}`;
}
