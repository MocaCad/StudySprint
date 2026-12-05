/**
 * Original Mathematics 4024 practice for the topics that had few questions: coordinate geometry,
 * geometry, mensuration, vectors and transformations, and probability. Written for Study Sprint;
 * every number was checked by computation (tools/check_topic_questions.py).
 */
import type { QuestionSet } from "../questions";
import { maker, part } from "./helpers";

export const mathsTopicSet: QuestionSet = { id: "maths-topic-practice", subjectId: "maths", title: "Geometry, coordinates, mensuration, vectors & probability", description: "38 new questions with diagrams for the topics that had the fewest questions." };
const q = maker("maths-topic-practice", "maths");

export const mathsTopicQuestions = [
  // ───────────── Coordinate geometry ─────────────
  q("coordinate-geometry", "C1", "easy", "A is the point ⟦(−2, 1)⟧ and B is the point (4, 4).", [
    part("a", "Find the gradient of AB.", 2, "⟦1/2⟧", ["Rise = ⟦4 − 1 = 3⟧, run = ⟦4 − (−2) = 6⟧.", "⟦3 ÷ 6⟧."]),
    part("b", "Find the midpoint of AB.", 2, "(1, 2.5)", ["⟦((−2 + 4)/2, (1 + 4)/2)⟧."]),
    part("c", "Find the length of AB.", 2, "6.71 units ⟦(√45)⟧", ["⟦√(6² + 3²) = √45 = 6.708…⟧"]),
  ], { diagram: { kind: "graph", x: [-3, 5, 1], y: [-1, 5, 1], points: [{ at: [-2, 1], label: "A" }, { at: [4, 4], label: "B" }], curves: [{ points: [[-2, 1], [4, 4]] }] } }),
  q("coordinate-geometry", "C2", "easy", "The line L has equation ⟦2y = 3x − 8⟧.", [
    part("a", "Find the gradient of L.", 1, "⟦3/2⟧", ["⟦y = 1.5x − 4⟧."]),
    part("b", "Write down the coordinates of the point where L crosses the y-axis.", 1, "⟦(0, −4)⟧", []),
    part("c", "Does the point (6, 5) lie on L? Show how you decide.", 2, "Yes", ["⟦2 × 5 = 10⟧ and ⟦3 × 6 − 8 = 10⟧. Both sides match."]),
  ], { calculator: false }),
  q("coordinate-geometry", "C3", "medium", undefined, [
    part("a", "Find the equation of the line through ⟦(−1, 7)⟧ that is parallel to ⟦y = −2x + 3⟧.", 2, "⟦y = −2x + 5⟧", ["Parallel → same gradient ⟦−2⟧.", "⟦7 = −2(−1) + c → c = 5⟧."]),
    part("b", "Find the equation of the line through (0, 3) and (4, 0). Give it in the form ax + by = c.", 3, "⟦3x + 4y = 12⟧", ["Gradient = ⟦(0 − 3)/(4 − 0) = −3/4⟧, ⟦c = 3⟧.", "⟦y = −¾x + 3 → 4y = −3x + 12⟧."]),
  ], { calculator: false }),
  q("coordinate-geometry", "C4", "hard", "P is (1, 2) and Q is (5, 10).", [
    part("", "Find the equation of the perpendicular bisector of PQ. Give your answer in the form ⟦x + 2y = k⟧.", 4, "⟦x + 2y = 15⟧", ["Midpoint (3, 6).", "Gradient ⟦PQ = 8/4 = 2⟧, so the perpendicular gradient is ⟦−1/2⟧.", "⟦6 = −½(3) + c → c = 7.5⟧, so ⟦y = −½x + 7.5⟧.", "Multiply by 2: ⟦2y = −x + 15⟧."]),
  ], { calculator: false }),
  q("coordinate-geometry", "C5", "medium", "The diagram shows the lines ⟦y = x + 2⟧ and ⟦y = 8 − 2x⟧.", [
    part("a", "Use the diagram to find where the lines meet. Check your answer by solving the equations.", 2, "(2, 4)", ["⟦x + 2 = 8 − 2x → 3x = 6 → x = 2⟧, ⟦y = 4⟧."]),
    part("b", "The two lines and the x-axis form a triangle. Find its area.", 3, "12 square units", ["⟦y = x + 2⟧ meets the x-axis at ⟦x = −2⟧; ⟦y = 8 − 2x⟧ meets it at ⟦x = 4⟧.", "Base = 6, height = 4 (the meeting point).", "⟦½ × 6 × 4⟧."]),
  ], { calculator: false, diagram: { kind: "graph", x: [-3, 5, 1], y: [-1, 9, 1], curves: [{ f: (x) => x + 2, label: "y = x + 2" }, { f: (x) => 8 - 2 * x, label: "y = 8 − 2x" }] } }),
  q("coordinate-geometry", "C6", "medium", "Region R is shaded in the diagram. The lines are ⟦x = 1⟧, ⟦y = 4⟧ and ⟦y = x⟧. The line ⟦y = 4⟧ is broken.", [
    part("", "Write down the three inequalities that define R.", 3, "⟦x ⩾ 1⟧, ⟦y < 4⟧, ⟦y ⩾ x⟧", ["R is to the right of ⟦x = 1⟧ (solid line, so ⩾).", "R is below ⟦y = 4⟧ (broken line, so <).", "R is above ⟦y = x⟧ (solid, so ⩾)."]),
  ], { calculator: false, diagram: { kind: "graph", x: [-1, 6, 1], y: [-1, 6, 1], curves: [{ f: (x) => x }, { f: () => 4, dashed: true }, { points: [[1, -1], [1, 6]] }], shapes: [{ t: "poly", pts: [[1, 1], [1, 4], [4, 4]], fill: true }, { t: "label", at: [1.8, 3.2], text: "R", size: 15 }, { t: "label", at: [5.4, 5.6], text: "y = x" }, { t: "label", at: [5.3, 4.3], text: "y = 4" }, { t: "label", at: [1.6, 5.6], text: "x = 1" }] } }),

  // ───────────── Geometry ─────────────
  q("geometry", "G1", "easy", "The diagram shows two parallel lines crossed by a straight line.", [
    part("a", "Find x. Give a reason.", 2, "⟦x = 68°⟧, alternate angles are equal", []),
    part("b", "Find y. Give a reason.", 2, "⟦y = 112°⟧, angles on a straight line add up to 180°", ["x and y together make a straight line along the crossing line: ⟦180 − 68 = 112⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "seg", a: [0, 3], b: [8, 3] }, { t: "seg", a: [0, 0], b: [8, 0] }, { t: "seg", a: [1.5, -1], b: [5.5, 4] }, { t: "angle", at: [4.7, 3], from: [8, 3], to: [5.5, 4], label: "68°" }, { t: "angle", at: [2.3, 0], from: [0, 0], to: [1.5, -1], label: "x" }, { t: "angle", at: [2.3, 0], from: [0, 0], to: [5.5, 4], label: "y", r: 26 }] } }),
  q("geometry", "G2", "easy", "In triangle ABC, ⟦AB = AC⟧ and angle ⟦BAC = 40°⟧. BC is extended to D.", [
    part("a", "Find angle ABC.", 2, "70°", ["Isosceles: the base angles are equal.", "⟦(180 − 40) ÷ 2⟧."]),
    part("b", "Find angle ACD.", 1, "110°", ["Angles on a straight line: ⟦180 − 70⟧. (Or exterior angle = ⟦40 + 70⟧.)"]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [4, 0], [2, 5.5]] }, { t: "seg", a: [4, 0], b: [6, 0] }, { t: "seg", a: [0, 0], b: [2, 5.5], ticks: 1 }, { t: "seg", a: [4, 0], b: [2, 5.5], ticks: 1 }, { t: "point", at: [0, 0], label: "B", dir: "sw" }, { t: "point", at: [4, 0], label: "C", dir: "s" }, { t: "point", at: [6, 0], label: "D", dir: "se" }, { t: "point", at: [2, 5.5], label: "A", dir: "n" }, { t: "angle", at: [2, 5.5], from: [0, 0], to: [4, 0], label: "40°", r: 24 }] } }),
  q("geometry", "G3", "medium", "A regular polygon has an exterior angle of 30°.", [
    part("a", "How many sides does it have?", 1, "12", ["⟦360 ÷ 30⟧."]),
    part("b", "Find the sum of its interior angles.", 2, "1800°", ["⟦(12 − 2) × 180⟧."]),
    part("c", "Write down its order of rotational symmetry.", 1, "12", ["A regular n-gon has rotational symmetry of order n."]),
  ], { calculator: false }),
  q("geometry", "G4", "medium", "A, B and C lie on a circle with centre O. Angle ⟦AOB = 124°⟧.", [
    part("a", "Find angle ACB. Give a reason.", 2, "62°, the angle at the centre is twice the angle at the circumference", []),
    part("b", "Find angle OAB. Give a reason.", 2, "28°, triangle OAB is isosceles (⟦OA = OB⟧, radii)", ["⟦(180 − 124) ÷ 2⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "circle", c: [0, 0], r: 3 }, { t: "seg", a: [-2.65, -1.4], b: [0, 0] }, { t: "seg", a: [2.65, -1.4], b: [0, 0] }, { t: "seg", a: [-2.65, -1.4], b: [2.65, -1.4] }, { t: "seg", a: [-2.65, -1.4], b: [0.4, 2.97] }, { t: "seg", a: [2.65, -1.4], b: [0.4, 2.97] }, { t: "point", at: [0, 0], label: "O", dir: "n" }, { t: "point", at: [-2.65, -1.4], label: "A", dir: "sw" }, { t: "point", at: [2.65, -1.4], label: "B", dir: "se" }, { t: "point", at: [0.4, 2.97], label: "C", dir: "n" }, { t: "angle", at: [0, 0], from: [-2.65, -1.4], to: [2.65, -1.4], label: "124°", r: 16 }] } }),
  q("geometry", "G5", "hard", "PA and PB are tangents to the circle, centre O. Angle ⟦APB = 50°⟧.", [
    part("a", "Find angle AOB. Give your reasons.", 3, "130°", ["A tangent meets a radius at 90°, so angles OAP and OBP are 90°.", "Angles in quadrilateral OAPB add to 360°: ⟦360 − 90 − 90 − 50⟧."]),
    part("b", "Find angle OAB.", 2, "25°", ["Triangle OAB is isosceles (radii): ⟦(180 − 130) ÷ 2⟧."]),
    part("c", "Explain why ⟦PA = PB⟧.", 1, "Tangents from an external point are equal in length.", []),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "circle", c: [0, 0], r: 2 }, { t: "seg", a: [0, 0], b: [0.85, 1.81] }, { t: "seg", a: [0, 0], b: [0.85, -1.81] }, { t: "seg", a: [0.85, 1.81], b: [4.73, 0] }, { t: "seg", a: [0.85, -1.81], b: [4.73, 0] }, { t: "point", at: [0, 0], label: "O", dir: "w" }, { t: "point", at: [0.85, 1.81], label: "A", dir: "n" }, { t: "point", at: [0.85, -1.81], label: "B", dir: "s" }, { t: "point", at: [4.73, 0], label: "P", dir: "e" }, { t: "angle", at: [4.73, 0], from: [0.85, 1.81], to: [0.85, -1.81], label: "50°", r: 26 }] } }),
  q("geometry", "G6", "medium", "In the diagram DE is parallel to BC. ⟦AD = 4⟧ cm, ⟦DB = 6⟧ cm and ⟦DE = 5⟧ cm.", [
    part("a", "Explain why triangles ADE and ABC are similar.", 1, "Angle A is shared and the corresponding angles at D and B (and E and C) are equal because DE ∥ BC.", []),
    part("b", "Find BC.", 2, "12.5 cm", ["Scale factor = ⟦AB/AD = 10/4 = 2.5⟧.", "⟦5 × 2.5⟧."]),
    part("c", "The area of triangle ADE is 8 cm². Find the area of the trapezium DBCE.", 3, "42 cm²", ["Area factor = ⟦2.5² = 6.25⟧, so ⟦ABC = 50⟧ cm².", "⟦50 − 8⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [7, 0], [3, 6]] }, { t: "seg", a: [1.2, 2.4], b: [4, 2.4] }, { t: "point", at: [3, 6], label: "A", dir: "n" }, { t: "point", at: [1.2, 2.4], label: "D", dir: "w" }, { t: "point", at: [4, 2.4], label: "E", dir: "e" }, { t: "point", at: [0, 0], label: "B", dir: "sw" }, { t: "point", at: [7, 0], label: "C", dir: "se" }, { t: "seg", a: [3, 6], b: [1.2, 2.4], label: "4", side: 1 }, { t: "seg", a: [1.2, 2.4], b: [0, 0], label: "6", side: 1 }, { t: "seg", a: [1.2, 2.4], b: [4, 2.4], label: "5", side: -1 }] } }),
  q("geometry", "G7", "hard", "A ship sails from P on a bearing of 060° for 8 km to Q. It then sails on a bearing of 150° for 6 km to R.", [
    part("a", "Show that angle ⟦PQR = 90°⟧.", 2, "Shown", ["The bearing of P from Q is ⟦060 + 180 = 240°⟧.", "⟦240 − 150 = 90°⟧."]),
    part("b", "Find the distance PR.", 2, "10 km", ["⟦√(8² + 6²)⟧."]),
    part("c", "Find the bearing of R from P.", 3, "096.9°", ["Angle ⟦QPR = tan⁻¹(6/8) = 36.87°⟧.", "⟦060 + 36.87 = 096.9°⟧."]),
  ], { diagram: { kind: "geo", notToScale: true, shapes: [{ t: "seg", a: [0, 0], b: [0, 3], dashed: true }, { t: "seg", a: [0, 0], b: [6.93, 4], label: "8 km", side: 1 }, { t: "seg", a: [6.93, 4], b: [9.93, -1.2], label: "6 km", side: 1 }, { t: "seg", a: [6.93, 4], b: [6.93, 6.5], dashed: true }, { t: "point", at: [0, 0], label: "P", dir: "sw" }, { t: "point", at: [6.93, 4], label: "Q", dir: "nw" }, { t: "point", at: [9.93, -1.2], label: "R", dir: "se" }, { t: "label", at: [0, 3.4], text: "N" }, { t: "label", at: [6.93, 6.9], text: "N" }] } }),

  // ───────────── Mensuration ─────────────
  q("mensuration", "M1", "easy", "The diagram shows an L-shaped floor. All corners are right angles.", [
    part("a", "Find the area of the floor.", 2, "68 m²", ["Full rectangle ⟦10 × 8 = 80⟧; cut-out ⟦4 × 3 = 12⟧.", "⟦80 − 12⟧."]),
    part("b", "Find the perimeter of the floor.", 2, "36 m", ["The missing edges add up to the full rectangle's edges: ⟦2 × (10 + 8)⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [10, 0], [10, 5], [6, 5], [6, 8], [0, 8]], fill: true }, { t: "seg", a: [0, 0], b: [10, 0], label: "10 m", side: -1 }, { t: "seg", a: [0, 0], b: [0, 8], label: "8 m", side: 1 }, { t: "seg", a: [10, 5], b: [6, 5], label: "4 m", side: -1 }, { t: "seg", a: [6, 5], b: [6, 8], label: "3 m", side: -1 }] } }),
  q("mensuration", "M2", "easy", "A trapezium has parallel sides 7 cm and 13 cm. The perpendicular distance between them is 6 cm.", [
    part("", "Find its area.", 2, "60 cm²", ["⟦½ × (7 + 13) × 6⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [13, 0], [10, 6], [3, 6]], fill: true }, { t: "seg", a: [0, 0], b: [13, 0], label: "13 cm", side: -1 }, { t: "seg", a: [3, 6], b: [10, 6], label: "7 cm", side: 1 }, { t: "seg", a: [3, 6], b: [3, 0], dashed: true, label: "6 cm", side: 1 }, { t: "angle", at: [3, 0], from: [13, 0], to: [3, 6], right: true }] } }),
  q("mensuration", "M3", "medium", "The diagram shows a sector of radius 12 cm and angle 150°.", [
    part("a", "Find the arc length. Give your answer in terms of π.", 2, "⟦10π⟧ cm", ["⟦150/360 × 2 × π × 12⟧."]),
    part("b", "Find the area of the sector correct to 3 significant figures.", 2, "188 cm²", ["⟦150/360 × π × 144 = 60π = 188.49…⟧"]),
    part("c", "Find the perimeter of the sector.", 2, "55.4 cm", ["⟦10π + 12 + 12 = 31.42 + 24⟧."]),
  ], { diagram: { kind: "geo", notToScale: true, shapes: [{ t: "seg", a: [0, 0], b: [3, 0], label: "12 cm", side: -1 }, { t: "seg", a: [0, 0], b: [-2.6, 1.5] }, { t: "arc", c: [0, 0], r: 3, from: 0, to: 150 }, { t: "angle", at: [0, 0], from: [3, 0], to: [-2.6, 1.5], label: "150°", r: 18 }] } }),
  q("mensuration", "M4", "medium", "A closed cylinder has radius 5 cm and height 12 cm.", [
    part("a", "Find its volume.", 2, "942 cm³ ⟦(300π)⟧", ["⟦π × 5² × 12 = 300π⟧."]),
    part("b", "Find its total surface area.", 3, "534 cm² ⟦(170π)⟧", ["Curved: ⟦2π × 5 × 12 = 120π⟧.", "Two ends: ⟦2 × π × 25 = 50π⟧.", "⟦170π = 534.07…⟧"]),
    part("c", "The cylinder is filled with water. How many litres is that?", 1, "0.942 litres", ["⟦1000 cm³ = 1 litre⟧."]),
  ]),
  q("mensuration", "M5", "medium", "A solid cone has base radius 6 cm and perpendicular height 8 cm.", [
    part("a", "Find the slant height.", 2, "10 cm", ["⟦√(6² + 8²)⟧."]),
    part("b", "Find the volume. ⟦(V = ⅓πr²h)⟧", 2, "302 cm³ ⟦(96π)⟧", ["⟦⅓ × π × 36 × 8 = 96π = 301.59…⟧"]),
    part("c", "Find the curved surface area. ⟦(A = πrl)⟧", 2, "188 cm² ⟦(60π)⟧", ["⟦π × 6 × 10⟧."]),
  ], { diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[-3, 0], [0, 4], [3, 0]], open: true }, { t: "poly", pts: Array.from({ length: 41 }, (_, k): [number, number] => [3 * Math.cos((Math.PI * k) / 20), 0.7 * Math.sin((Math.PI * k) / 20)]), dashed: true }, { t: "poly", pts: Array.from({ length: 41 }, (_, k): [number, number] => [3 * Math.cos(Math.PI + (Math.PI * k) / 20), 0.7 * Math.sin(Math.PI + (Math.PI * k) / 20)]), open: true }, { t: "seg", a: [0, 0], b: [0, 4], dashed: true, label: "8", side: -1 }, { t: "seg", a: [0, 0], b: [3, 0], dashed: true, label: "6", side: -1 }, { t: "angle", at: [0, 0], from: [3, 0], to: [0, 4], right: true }] } }),
  q("mensuration", "M6", "hard", "A solid sphere has volume ⟦288π⟧ cm³. ⟦(V = 4/3 πr³, A = 4πr²)⟧", [
    part("a", "Find the radius.", 2, "6 cm", ["⟦4/3⟧ ⟦r³ = 288 → r³ = 216⟧."]),
    part("b", "Find the surface area in terms of π.", 2, "⟦144π⟧ cm²", ["⟦4π × 36⟧."]),
  ], { calculator: false }),
  q("mensuration", "M7", "easy", "A triangular prism is 15 cm long. Its cross-section is a triangle with base 6 cm and height 4 cm.", [
    part("a", "Find the volume of the prism.", 2, "180 cm³", ["Cross-section = ⟦½ × 6 × 4 = 12⟧ cm².", "⟦12 × 15⟧."]),
    part("b", "Write the volume in litres.", 1, "0.18 litres", ["⟦180 ÷ 1000⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [3, 0], [1.5, 2]] }, { t: "poly", pts: [[4, 1.2], [7, 1.2], [5.5, 3.2]], dashed: true }, { t: "seg", a: [0, 0], b: [4, 1.2] }, { t: "seg", a: [3, 0], b: [7, 1.2], label: "15 cm", side: -1 }, { t: "seg", a: [1.5, 2], b: [5.5, 3.2] }, { t: "seg", a: [0, 0], b: [3, 0], label: "6 cm", side: -1 }, { t: "seg", a: [1.5, 0], b: [1.5, 2], dashed: true, label: "4 cm", side: -1 }] } }),
  q("mensuration", "M8", "hard", "The diagram shows a circle of radius 10 cm. AB is a chord and angle ⟦AOB = 60°⟧.", [
    part("a", "Find the area of the sector AOB.", 2, "52.4 cm²", ["⟦60/360 × π × 100 = 52.36…⟧"]),
    part("b", "Find the area of triangle AOB.", 2, "43.3 cm²", ["⟦½ × 10 × 10 × sin 60° = 43.30…⟧"]),
    part("c", "Find the area of the shaded segment.", 1, "9.06 cm²", ["⟦52.36 − 43.30⟧."]),
  ], { diagram: { kind: "geo", notToScale: true, shapes: [{ t: "circle", c: [0, 0], r: 3 }, { t: "seg", a: [0, 0], b: [3, 0] }, { t: "seg", a: [0, 0], b: [1.5, 2.6] }, { t: "seg", a: [3, 0], b: [1.5, 2.6] }, { t: "point", at: [0, 0], label: "O", dir: "w" }, { t: "point", at: [3, 0], label: "A", dir: "e" }, { t: "point", at: [1.5, 2.6], label: "B", dir: "ne" }, { t: "angle", at: [0, 0], from: [3, 0], to: [1.5, 2.6], label: "60°", r: 16 }] } }),
  q("mensuration", "M9", "easy", "Unit conversions.", [
    part("a", "Change 2.5 m² into cm².", 1, "25 000 cm²", ["× ⟦100² = × 10 000⟧."]),
    part("b", "Change 0.36 litres into cm³.", 1, "360 cm³", []),
    part("c", "Change 4 500 000 cm³ into m³.", 1, "4.5 m³", ["÷ ⟦100³ = ÷ 1 000 000⟧."]),
  ], { calculator: false }),

  // ───────────── Vectors and transformations ─────────────
  q("vectors-transformations", "V1", "easy", "⟦a = (2, −3)⟧ and ⟦b = (−1, 4)⟧, written as column vectors (x, y).", [
    part("a", "Find ⟦3a + 2b⟧.", 2, "⟦(4, −1)⟧", ["⟦3a = (6, −9)⟧; ⟦2b = (−2, 8)⟧."]),
    part("b", "Find |a − b|.", 2, "7.62 ⟦(√58)⟧", ["⟦a − b = (3, −7)⟧. ⟦√(9 + 49)⟧."]),
  ]),
  q("vectors-transformations", "V2", "medium", "OABC is a parallelogram. OA = a and ⟦OC = c⟧. M is the midpoint of AB.", [
    part("a", "Find OB in terms of a and c.", 1, "⟦a + c⟧", []),
    part("b", "Find OM in terms of a and c.", 2, "⟦a + ½c⟧", ["⟦OM = OA + AM⟧, and ⟦AM = ½AB = ½c⟧."]),
    part("c", "Find CM in terms of a and c.", 2, "⟦a − ½c⟧", ["⟦CM = CO + OM = −c + a + ½c⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [5, 0], [6.5, 3], [1.5, 3]] }, { t: "seg", a: [0, 0], b: [5, 0], arrow: true, label: "a", side: -1 }, { t: "seg", a: [0, 0], b: [1.5, 3], arrow: true, label: "c", side: 1 }, { t: "point", at: [0, 0], label: "O", dir: "sw" }, { t: "point", at: [5, 0], label: "A", dir: "se" }, { t: "point", at: [6.5, 3], label: "B", dir: "ne" }, { t: "point", at: [1.5, 3], label: "C", dir: "nw" }, { t: "point", at: [5.75, 1.5], label: "M", dir: "e" }] } }),
  q("vectors-transformations", "V3", "hard", "In triangle OAB, OA = a and ⟦OB = b⟧. P lies on AB so that AP : ⟦PB = 1⟧ : 2.", [
    part("a", "Find AB.", 1, "⟦b − a⟧", []),
    part("b", "Find OP, giving your answer in its simplest form.", 2, "⟦⅔a + ⅓b⟧", ["⟦OP = a + ⅓(b − a)⟧."]),
  ], { calculator: false, diagram: { kind: "geo", notToScale: true, shapes: [{ t: "poly", pts: [[0, 0], [6, 0], [2, 4]] }, { t: "seg", a: [0, 0], b: [6, 0], arrow: true, label: "a", side: -1 }, { t: "seg", a: [0, 0], b: [2, 4], arrow: true, label: "b", side: 1 }, { t: "point", at: [0, 0], label: "O", dir: "sw" }, { t: "point", at: [6, 0], label: "A", dir: "se" }, { t: "point", at: [2, 4], label: "B", dir: "n" }, { t: "point", at: [4.67, 1.33], label: "P", dir: "ne" }, { t: "seg", a: [0, 0], b: [4.67, 1.33], dashed: true }] } }),
  q("vectors-transformations", "V4", "hard", "⟦OP = a + 2b⟧ and ⟦OQ = 3a + 6b⟧.", [
    part("a", "Show that O, P and Q lie on a straight line.", 2, "⟦OQ = 3OP⟧, so OQ is parallel to OP and they share point O.", []),
    part("b", "Find the ratio OP : PQ.", 1, "1 : 2", ["⟦PQ = OQ − OP = 2a + 4b = 2OP⟧."]),
  ], { calculator: false }),
  q("vectors-transformations", "V5", "medium", "The diagram shows triangles A, B and C.", [
    part("a", "Describe fully the single transformation that maps triangle A onto triangle B.", 2, "Reflection in the line ⟦x = 0⟧ (the y-axis)", []),
    part("b", "Describe fully the single transformation that maps triangle A onto triangle C.", 3, "Rotation, 180°, about (0, 0)", []),
  ], { calculator: false, diagram: { kind: "graph", x: [-5, 5, 1], y: [-4, 4, 1], shapes: [{ t: "poly", pts: [[1, 1], [3, 1], [1, 3]], fill: true }, { t: "label", at: [1.6, 1.6], text: "A" }, { t: "poly", pts: [[-1, 1], [-3, 1], [-1, 3]] }, { t: "label", at: [-1.6, 1.6], text: "B" }, { t: "poly", pts: [[-1, -1], [-3, -1], [-1, -3]] }, { t: "label", at: [-1.6, -1.6], text: "C" }] } }),
  q("vectors-transformations", "V6", "medium", "Triangle P has vertices (1, 1), (2, 1) and (1, 3). Its image Q has vertices ⟦(−2, −2)⟧, ⟦(−4, −2)⟧ and ⟦(−2, −6)⟧.", [
    part("a", "Describe fully the single transformation that maps P onto Q.", 3, "Enlargement, scale factor ⟦−2⟧, centre (0, 0)", ["Each image point is ⟦−2⟧ times the original point."]),
    part("b", "The area of P is 1 cm². Find the area of Q.", 1, "4 cm²", ["Area factor = ⟦(−2)² = 4⟧."]),
    part("c", "A translation maps (1, 5) to (4, 3). Write down its vector.", 1, "⟦(3, −2)⟧", []),
  ], { calculator: false }),

  // ───────────── Probability ─────────────
  q("probability", "P1", "easy", "Two fair six-sided dice are thrown and their scores are added.", [
    part("a", "Find the probability that the total is 7.", 2, "⟦1/6⟧", ["6 of the 36 outcomes give 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1)."]),
    part("b", "Find the probability of a double.", 1, "⟦1/6⟧", ["6 doubles out of 36."]),
    part("c", "Find the probability that the product of the scores is even.", 2, "⟦3/4⟧", ["Odd product needs both odd: ⟦3 × 3 = 9⟧ outcomes.", "⟦1 − 9/36 = 27/36⟧."]),
  ], { calculator: false }),
  q("probability", "P2", "medium", "The Venn diagram shows how many of 30 students study Art (A) and Biology (B).", [
    part("a", "Find ⟦P(A)⟧.", 1, "⟦17/30⟧", ["⟦12 + 5⟧."]),
    part("b", "Find ⟦P(A ∩ B)⟧.", 1, "⟦1/6⟧", ["⟦5/30⟧."]),
    part("c", "Find ⟦P(A′ ∩ B)⟧.", 1, "⟦4/15⟧", ["⟦8/30⟧."]),
    part("d", "A student who studies Biology is chosen. Find the probability that they also study Art.", 2, "⟦5/13⟧", ["Only look inside B: ⟦5 + 8 = 13⟧ students, 5 of them study Art."]),
  ], { calculator: false, diagram: { kind: "venn", sets: ["A", "B"], regions: { A: "12", AB: "5", B: "8" }, outside: "5" } }),
  q("probability", "P3", "medium", "The probability that it rains on a school day is 0.3. If it rains, the probability that Sara is late is 0.4. If it does not rain, the probability that she is late is 0.1.", [
    part("a", "Find the probability that it rains and Sara is late.", 1, "0.12", ["⟦0.3 × 0.4⟧."]),
    part("b", "Find the probability that Sara is late.", 2, "0.19", ["⟦0.3 × 0.4 + 0.7 × 0.1 = 0.12 + 0.07⟧."]),
    part("c", "Over 40 school days, how many days would you expect Sara to be late?", 1, "7.6 days (about 8)", ["⟦40 × 0.19⟧."]),
  ], { calculator: false, diagram: { kind: "geo", shapes: [{ t: "seg", a: [0, 0], b: [3, 2], label: "0.3", side: -1 }, { t: "seg", a: [0, 0], b: [3, -2], label: "0.7", side: 1 }, { t: "label", at: [3.9, 2], text: "rain" }, { t: "label", at: [4.2, -2], text: "no rain" }, { t: "seg", a: [5, 2], b: [8, 3], label: "0.4", side: -1 }, { t: "seg", a: [5, 2], b: [8, 1], label: "0.6", side: 1 }, { t: "seg", a: [5.4, -2], b: [8, -1], label: "0.1", side: -1 }, { t: "seg", a: [5.4, -2], b: [8, -3], label: "0.9", side: 1 }, { t: "label", at: [8.8, 3], text: "late" }, { t: "label", at: [9.2, 1], text: "on time" }, { t: "label", at: [8.8, -1], text: "late" }, { t: "label", at: [9.2, -3], text: "on time" }] } }),
  q("probability", "P4", "medium", "A dice is thrown 200 times. The results are: 1 → 28, 2 → 30, 3 → 34, 4 → 32, 5 → 26, 6 → 50.", [
    part("a", "Find the relative frequency of a 6.", 1, "0.25", ["⟦50 ÷ 200⟧."]),
    part("b", "Estimate how many 6s there would be in 600 throws.", 1, "150", ["⟦600 × 0.25⟧."]),
    part("c", "Is the dice fair? Give a reason.", 1, "Probably biased: a 6 came up 25% of the time, far more than the ⟦1/6⟧ (about 17%) expected, over a large number of throws.", []),
  ], { calculator: false }),
  q("probability", "P5", "easy", "The two-way table shows 60 students.", [
    part("a", "A student is chosen at random. Find the probability that it is a girl who wears glasses.", 1, "⟦1/5⟧", ["⟦12/60⟧."]),
    part("b", "A boy is chosen at random. Find the probability that he wears glasses.", 1, "⟦3/10⟧", ["9 out of the 30 boys."]),
  ], { calculator: false, diagram: { kind: "table", head: ["", "Glasses", "No glasses", "Total"], rows: [["Boys", "9", "21", "30"], ["Girls", "12", "18", "30"], ["Total", "21", "39", "60"]] } }),
];

// ───────────── HCF and LCM question types (practice for the class-notes note) ─────────────
export const hcfTypesSet: QuestionSet = { id: "hcf-lcm-types", subjectId: "maths", title: "HCF & LCM: the six question types", description: "One question for each HCF and LCM question type. Non-calculator." };
const h = maker("hcf-lcm-types", "maths");

export const hcfTypesQuestions = [
  h("number", "1", "easy", undefined, [
    part("a", "Write 252 and 180 as products of prime factors.", 2, "⟦252 = 2² × 3² × 7⟧; ⟦180 = 2² × 3² × 5⟧", []),
    part("b", "Find the HCF of 252 and 180.", 1, "36", ["Shared: ⟦2² × 3²⟧."]),
    part("c", "Find the LCM of 252 and 180.", 1, "1260", ["Everything: ⟦2² × 3² × 5 × 7⟧.", "Check: ⟦36 × 1260 = 45 360 = 252 × 180⟧."]),
  ], { calculator: false }),
  h("number", "2", "medium", undefined, [
    part("", "Find the smallest integer n such that ⟦90n⟧ is a multiple of 84.", 2, "⟦n = 14⟧", ["⟦(2 × 3 × 3 × 5 × n) ÷ (2 × 2 × 3 × 7)⟧.", "Cancel one 2 and one 3. Left on the bottom: ⟦2 × 7⟧.", "Check: ⟦90 × 14 = 1260 = 84 × 15⟧."]),
  ], { calculator: false }),
  h("number", "3", "medium", undefined, [
    part("", "Find the smallest integer k such that ⟦120k⟧ is a perfect square.", 2, "⟦k = 30⟧", ["⟦120 = (2 × 2) × 2 × 3 × 5⟧.", "Lonely primes: 2, 3, 5.", "Check: ⟦120 × 30 = 3600 = 60²⟧."]),
  ], { calculator: false }),
  h("number", "4", "hard", undefined, [
    part("", "Find the smallest integer k such that ⟦90k⟧ is a perfect cube.", 2, "⟦k = 300⟧", ["⟦90 = 2 × 3 × 3 × 5⟧.", "Each prime needs to make a triplet: 2 needs two more 2s, 3 needs one more 3, 5 needs two more 5s.", "⟦k = 2² × 3 × 5² = 300⟧. Check: ⟦90 × 300 = 27 000 = 30³⟧."]),
  ], { calculator: false }),
  h("number", "5", "hard", "The HCF of 120 and N is 24. N is less than 120.", [
    part("", "Find the greatest possible value of N.", 2, "⟦N = 96⟧", ["⟦120 = 2³ × 3 × 5⟧, and N must contain ⟦24 = 2³ × 3⟧.", "120 has only three 2s, so extra 2s in N are safe: 48 and 96 both still give HCF 24.", "Do not add a 5 (that would make the HCF 120). The largest multiple of 24 below 120 is 96, and ⟦HCF(120, 96) = 24⟧."]),
  ], { calculator: false }),
  h("number", "6", "hard", "The LCM of ⟦A = 2³ × 3 × 5²⟧ and N is ⟦2³ × 3² × 5² × 11⟧.", [
    part("", "Find the smallest possible value of N.", 2, "⟦N = 99⟧", ["A already gives ⟦2³⟧ and ⟦5²⟧, so N needs no 2s or 5s.", "N must give ⟦3²⟧ (A has only one 3) and 11.", "⟦N = 3² × 11 = 99⟧."]),
  ], { calculator: false }),
  h("number", "7", "easy", "Two bells ring together at 9:00 a.m. One rings every 12 minutes and the other every 18 minutes.", [
    part("", "When do they next ring together?", 2, "9:36 a.m.", ["LCM of 12 and 18 = ⟦36 minutes⟧."]),
  ], { calculator: false }),
];
