/**
 * Diagram descriptions used by notes and topic questions. They are plain data; the app draws
 * them as SVG. Geometry uses maths coordinates (y points up).
 */
export type Pt = [number, number];

export type GeoShape =
  | { t: "poly"; pts: Pt[]; open?: boolean; fill?: boolean; dashed?: boolean; thick?: boolean }
  | { t: "seg"; a: Pt; b: Pt; dashed?: boolean; arrow?: boolean; label?: string; side?: 1 | -1; thick?: boolean; ticks?: number }
  | { t: "circle"; c: Pt; r: number; dashed?: boolean; fill?: boolean }
  | { t: "arc"; c: Pt; r: number; from: number; to: number; label?: string }
  | { t: "point"; at: Pt; label?: string; dir?: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"; dot?: boolean }
  | { t: "angle"; at: Pt; from: Pt; to: Pt; label?: string; right?: boolean; r?: number }
  | { t: "label"; at: Pt; text: string; size?: number; anchor?: "start" | "middle" | "end"; italic?: boolean };

export interface GraphCurve {
  /** y = f(x), sampled across the visible x-range (or from/to). */
  f?: (x: number) => number;
  from?: number;
  to?: number;
  /** Or an explicit polyline. */
  points?: Pt[];
  dashed?: boolean;
  label?: string;
  /** Show the points as crosses (scatter / plotted data). */
  marks?: boolean;
  /** Draw only the crosses, no line. */
  noLine?: boolean;
}

export type DiagramSpec =
  | { kind: "geo"; shapes: GeoShape[]; width?: number; caption?: string; notToScale?: boolean }
  | {
      kind: "graph";
      x: [number, number, number];
      y: [number, number, number];
      xLabel?: string;
      yLabel?: string;
      grid?: boolean;
      curves?: GraphCurve[];
      points?: { at: Pt; label?: string }[];
      bars?: { x0: number; x1: number; h: number; label?: string }[];
      shapes?: GeoShape[];
      width?: number;
      caption?: string;
    }
  | { kind: "venn"; sets: string[]; regions?: Partial<Record<VennRegion, string>>; outside?: string; shade?: VennRegion[]; universal?: string; caption?: string }
  | { kind: "circuit"; series: CircuitPart[]; parallel?: CircuitPart[][]; caption?: string }
  | { kind: "table"; head: string[]; rows: string[][]; caption?: string }
  | { kind: "code"; lines: string[]; caption?: string };

/** Venn regions: letters of the sets the region is inside, e.g. "A", "AB", "ABC"; "none" is outside every set. */
export type VennRegion = "A" | "B" | "C" | "AB" | "AC" | "BC" | "ABC" | "none";

export type CircuitPart = {
  t: "cell" | "battery" | "resistor" | "variable" | "lamp" | "ammeter" | "voltmeter" | "switch" | "fuse" | "ldr" | "thermistor" | "diode" | "wire";
  label?: string;
};
