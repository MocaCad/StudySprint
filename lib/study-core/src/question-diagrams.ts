/**
 * Diagrams added to questions that were written before diagrams existed. Keyed by question id
 * (whole question) or "questionId:partLabel" (one part).
 */
import type { DiagramSpec, GeoShape, Pt } from "./diagrams";

const tri = (a: Pt, b: Pt, c: Pt, names: [string, string, string], extra: GeoShape[] = []): DiagramSpec => ({
  kind: "geo", notToScale: true,
  shapes: [{ t: "poly", pts: [a, b, c] }, { t: "point", at: a, label: names[0], dir: "sw" }, { t: "point", at: b, label: names[1], dir: "se" }, { t: "point", at: c, label: names[2], dir: "n" }, ...extra],
});

export const questionDiagrams: Record<string, DiagramSpec> = {
  // Trigonometry drill
  "trig-drill-1:a": { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [15, 0], [15, 10], [0, 10]] }, { t: "seg", a: [0, 0], b: [15, 10], label: "21 cm", side: -1 }, { t: "seg", a: [0, 0], b: [15, 0], label: "15 cm", side: 1 }, { t: "seg", a: [15, 0], b: [15, 10], label: "w", side: 1 }] },
  "trig-drill-1:b": { kind: "geo", notToScale: true, shapes: [{ t: "seg", a: [0, 0], b: [0, 7], thick: true }, { t: "seg", a: [-0.5, 0], b: [3.5, 0], thick: true }, { t: "seg", a: [2.1, 0], b: [0, 6.15], label: "6.5 m", side: 1 }, { t: "seg", a: [0, 0], b: [2.1, 0], label: "2.1 m", side: 1 }, { t: "angle", at: [0, 0], from: [2.1, 0], to: [0, 6.15], right: true }, { t: "label", at: [-0.9, 5], text: "wall" }] },
  "trig-drill-2:a": tri([0, 0], [8, 0], [8, 6], ["", "", ""], [{ t: "seg", a: [0, 0], b: [8, 6], label: "12 cm", side: -1 }, { t: "seg", a: [8, 0], b: [8, 6], label: "x", side: 1 }, { t: "angle", at: [0, 0], from: [8, 0], to: [8, 6], label: "38°", r: 30 }, { t: "angle", at: [8, 0], from: [0, 0], to: [8, 6], right: true }]),
  "trig-drill-2:b": tri([0, 0], [14, 0], [14, 9], ["", "", ""], [{ t: "seg", a: [0, 0], b: [14, 0], label: "14 cm", side: 1 }, { t: "seg", a: [14, 0], b: [14, 9], label: "9 cm", side: 1 }, { t: "angle", at: [0, 0], from: [14, 0], to: [14, 9], label: "θ", r: 34 }, { t: "angle", at: [14, 0], from: [0, 0], to: [14, 9], right: true }]),
  "trig-drill-2:c": tri([0, 0], [18.2, 0], [18.2, 15.8], ["", "", ""], [{ t: "seg", a: [0, 0], b: [18.2, 0], label: "18.2 cm", side: 1 }, { t: "seg", a: [18.2, 0], b: [18.2, 15.8], label: "x", side: 1 }, { t: "angle", at: [0, 0], from: [18.2, 0], to: [18.2, 15.8], label: "41°", r: 34 }, { t: "angle", at: [18.2, 0], from: [0, 0], to: [18.2, 15.8], right: true }]),
  "trig-drill-3": tri([0, 0], [11.75, 0], [8.4, 9.1], ["A", "B", "C"], [{ t: "angle", at: [0, 0], from: [11.75, 0], to: [8.4, 9.1], label: "48°", r: 26 }, { t: "angle", at: [11.75, 0], from: [0, 0], to: [8.4, 9.1], label: "67°", r: 22 }, { t: "seg", a: [11.75, 0], b: [8.4, 9.1], label: "11 cm", side: -1 }]),
  "trig-drill-4:a": tri([0, 0], [11, 0], [4.93, 6.3], ["", "", ""], [{ t: "seg", a: [0, 0], b: [11, 0], label: "11 cm", side: 1 }, { t: "seg", a: [0, 0], b: [4.93, 6.3], label: "8 cm", side: -1 }, { t: "angle", at: [0, 0], from: [11, 0], to: [4.93, 6.3], label: "52°", r: 26 }]),
  "trig-drill-4:b": tri([0, 0], [12, 0], [7.33, 5.15], ["", "", ""], [{ t: "seg", a: [0, 0], b: [12, 0], label: "12 cm", side: 1 }, { t: "seg", a: [0, 0], b: [7.33, 5.15], label: "9 cm", side: -1 }, { t: "seg", a: [12, 0], b: [7.33, 5.15], label: "7 cm", side: 1 }]),
  "trig-drill-4:c": tri([0, 0], [13, 0], [6.89, 5.79], ["", "", ""], [{ t: "seg", a: [0, 0], b: [13, 0], label: "13 cm", side: 1 }, { t: "seg", a: [0, 0], b: [6.89, 5.79], label: "9 cm", side: -1 }, { t: "angle", at: [0, 0], from: [13, 0], to: [6.89, 5.79], label: "40°", r: 26 }]),
  "trig-drill-5": tri([0, 0], [12.4, 0], [7.66, 6.43], ["R", "Q", "P"], [{ t: "seg", a: [0, 0], b: [7.66, 6.43], label: "10 cm", side: -1 }, { t: "seg", a: [12.4, 0], b: [7.66, 6.43], label: "8 cm", side: 1 }, { t: "angle", at: [0, 0], from: [12.4, 0], to: [7.66, 6.43], label: "40°", r: 26 }, { t: "point", at: [2.92, 0], label: "Q₂", dir: "s" }, { t: "seg", a: [2.92, 0], b: [7.66, 6.43], dashed: true }]),
  "trig-drill-6:a": { kind: "geo", notToScale: true, shapes: [{ t: "seg", a: [0, 0], b: [10, 0] }, { t: "seg", a: [10, 0], b: [10, 5.3], thick: true }, { t: "seg", a: [0, 0], b: [10, 5.3], dashed: true }, { t: "angle", at: [0, 0], from: [10, 0], to: [10, 5.3], label: "28°", r: 30 }, { t: "angle", at: [10, 0], from: [0, 0], to: [10, 5.3], right: true }, { t: "seg", a: [0, 0], b: [10, 0], label: "40 m", side: 1 }, { t: "label", at: [11.3, 3], text: "h" }] },
  "trig-drill-6:b": { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [8, 0], [8, 5], [0, 5]] }, { t: "poly", pts: [[3, 2], [11, 2], [11, 7], [3, 7]], dashed: true }, { t: "seg", a: [0, 5], b: [3, 7] }, { t: "seg", a: [8, 5], b: [11, 7] }, { t: "seg", a: [8, 0], b: [11, 2] }, { t: "seg", a: [0, 0], b: [3, 2], dashed: true }, { t: "seg", a: [0, 0], b: [11, 7], thick: true }, { t: "point", at: [0, 0], label: "A", dir: "sw" }, { t: "point", at: [11, 7], label: "G", dir: "ne" }, { t: "label", at: [4, -0.6], text: "8 cm" }, { t: "label", at: [10.4, 0.6], text: "6 cm" }, { t: "label", at: [12, 4.5], text: "5 cm" }] },

  // Venn and statistics drill
  "venn-stats-drill-1": { kind: "venn", sets: ["F", "B"], regions: { A: "?", AB: "?", B: "?" }, outside: "6", universal: "ℰ (40 students)" },
  "venn-stats-drill-3": { kind: "venn", sets: ["R", "C", "S"], regions: { A: "5", AB: "7", AC: "3", BC: "4", ABC: "x", B: "?", C: "?" }, outside: "?" },
  "venn-stats-drill-4": { kind: "table", head: ["Height h (cm)", "0 < h ⩽ 10", "10 < h ⩽ 20", "20 < h ⩽ 40", "40 < h ⩽ 60"], rows: [["Frequency", "8", "14", "12", "6"]] },
  "venn-stats-drill-5": { kind: "graph", x: [0, 60, 10], y: [0, 200, 20], xLabel: "time (minutes)", yLabel: "cumulative frequency", curves: [{ points: [[0, 0], [10, 12], [20, 45], [30, 110], [40, 168], [50, 192], [60, 200]], marks: true }] },

  // Paper 1 drill
  "paper1-drill-12": { kind: "graph", x: [-2, 6, 1], y: [-3, 8, 1], curves: [{ f: (x) => 6 - 1.5 * x, label: "P" }, { f: (x) => x + 1, label: "Q" }] },
  "paper1-drill-19": { kind: "graph", x: [0, 120, 10], y: [0, 14, 2], xLabel: "time (s)", yLabel: "speed (m/s)", curves: [{ points: [[0, 0], [30, 12], [90, 12], [120, 0]] }] },
  "paper1-drill-21": { kind: "graph", x: [-3, 5, 1], y: [-2, 6, 1], shapes: [{ t: "seg", a: [0, 0], b: [3, -1], arrow: true, label: "p", side: 1 }, { t: "seg", a: [0, 0], b: [-2, 5], arrow: true, label: "q", side: -1 }] },

  // Sets practice sheet
  "sets-practice-2": { kind: "venn", sets: ["P", "C"], outside: "3", universal: "ℰ (30 students)" },
  "sets-practice-4": { kind: "venn", sets: ["A", "B"], regions: { AB: "8" }, universal: "n(ℰ) = 40" },

  // Number: the missing pieces
  "number-gaps-8": { kind: "table", head: ["Station", "Bus A", "Bus B"], rows: [["City", "07 45", "09 20"], ["Market", "08 07", "09 42"], ["Airport", "08 51", "10 26"]] },
};
