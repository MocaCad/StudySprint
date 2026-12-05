/**
 * Topic questions with full worked solutions, taken from the learner's own worksheets
 * (questions from Cambridge past papers are not reproduced; the learner keeps those PDFs).
 * Every numerical answer was checked by computation.
 */
import type { DiagramSpec } from "./diagrams";

export type QuestionDifficulty = "easy" | "medium" | "hard";

export interface QuestionPart {
  label: string;
  prompt: string;
  marks: number;
  answer: string;
  working: string[];
  /** Drawn above this part. */
  diagram?: DiagramSpec;
}

export interface PracticeQuestion {
  id: string;
  setId: string;
  subjectId: string;
  topicId: string;
  number: string;
  difficulty: QuestionDifficulty;
  calculator: boolean;
  stem?: string;
  /** Drawn under the stem. */
  diagram?: DiagramSpec;
  parts: QuestionPart[];
}

export interface QuestionSet {
  id: string;
  subjectId: string;
  title: string;
  description: string;
}

import { schoolDrillQuestions, schoolDrillSets } from "./school-drills";
import { topicPracticeQuestions, topicPracticeSets } from "./topic-questions";
import { questionDiagrams } from "./question-diagrams";

const baseQuestionSets: QuestionSet[] = [
  { id: "fix-my-mistakes", subjectId: "maths", title: "Common mistakes: number", description: "The number question types where marks are most often dropped: standard form, depreciation, surds, speed and sets. A good place to start." },
  { id: "number-hard-p1", subjectId: "maths", title: "Number: Hard Practice (Paper 1 style)", description: "Topic 1.1–1.18, no calculator. 16 questions, 89 marks." },
  { id: "statistics-mock", subjectId: "maths", title: "Statistics Mock Test", description: "Topic 9.1–9.7, calculator allowed. 41 marks." },
  { id: "number-types", subjectId: "maths", title: "Number types, factors and primes", description: "Types of number, factors, multiples, primes, squares and cubes." },
  { id: "lcm-hcf", subjectId: "maths", title: "LCM and HCF practice", description: "15 quick prime factor, HCF and LCM questions." },
  { id: "mock-non-calc", subjectId: "maths", title: "Mock-style questions (non-calculator)", description: "Mixed Paper 1 style questions that don't need a diagram." },
];

const part = (label: string, prompt: string, marks: number, answer: string, working: string[]): QuestionPart => ({ label, prompt, marks, answer, working });
const q = (setId: string, topicId: string, number: string, difficulty: QuestionDifficulty, calculator: boolean, stem: string | undefined, parts: QuestionPart[]): PracticeQuestion => ({
  id: `${setId}-${number}`, setId, subjectId: "maths", topicId, number, difficulty, calculator, stem, parts,
});

const basePracticeQuestions: PracticeQuestion[] = [
  // ───────────────────────────── Common mistakes: number ─────────────────────────────
  q("fix-my-mistakes", "number", "1", "medium", false, "Standard form. Two common slips: leaving an answer as ⟦16 × 10³⟧, and adding the powers when adding two numbers.", [
    part("a", "Work out ⟦(3.2 × 10⁵) × (5 × 10⁻²)⟧. Give your answer in standard form.", 2, "⟦1.6 × 10⁴⟧", ["⟦3.2 × 5 = 16⟧ and ⟦10⁵ × 10⁻² = 10³⟧, giving ⟦16 × 10³⟧.", "16 is not between 1 and 10: ⟦16 = 1.6 × 10¹⟧.", "⟦1.6 × 10¹ × 10³ = 1.6 × 10⁴⟧."]),
    part("b", "Work out ⟦(6 × 10⁷) + (4 × 10⁶)⟧. Give your answer in standard form.", 2, "⟦6.4 × 10⁷⟧", ["Make the powers match: ⟦6 × 10⁷ = 60 × 10⁶⟧.", "⟦60 × 10⁶ + 4 × 10⁶ = 64 × 10⁶⟧.", "⟦64 × 10⁶ = 6.4 × 10⁷⟧. (Not ⟦6.4 × 10⁶⟧: moving the decimal point LEFT raises the power.)"]),
  ]),
  q("fix-my-mistakes", "number", "2", "medium", true, "Compound depreciation. A common slip is taking 10% of $12 000 in both years.", [
    part("", "A car is worth $12 000. Its value falls by 10% each year. Find its value after 2 years.", 2, "$9720", ["Each year multiply by 0.9 (keep 90%).", "Year 1: ⟦12 000 × 0.9 = 10 800⟧. Year 2: ⟦10 800 × 0.9 = 9720⟧.", "Or in one step: ⟦12 000 × 0.9² = 9720⟧."]),
  ]),
  q("fix-my-mistakes", "number", "3", "medium", false, "Rationalising denominators.", [
    part("a", "Rationalise the denominator of ⟦6/√3⟧. Give your answer in its simplest form.", 2, "⟦2√3⟧", ["× ⟦√3/√3⟧: ⟦6√3/3⟧.", "Cancel ⟦6 ÷ 3 = 2 → 2√3⟧. Don't stop at ⟦6√3/3⟧."]),
    part("b", "Rationalise the denominator of ⟦1/(2 + √3)⟧.", 2, "⟦2 − √3⟧", ["Multiply top and bottom by the conjugate ⟦(2 − √3)⟧.", "Bottom: ⟦(2 + √3)(2 − √3) = 4 − 3 = 1⟧.", "Top: ⟦2 − √3⟧, so the answer is ⟦2 − √3⟧."]),
  ]),
  q("fix-my-mistakes", "number", "4", "easy", false, "Speed with hours and minutes.", [
    part("", "A cyclist travels 45 km in 3 hours 45 minutes. Find the average speed.", 2, "12 km/h", ["⟦45 minutes = 45 ÷ 60 = 0.75 hours⟧, so the time is 3.75 hours (not 3.45 or 3.6).", "⟦45 ÷ 3.75 = 12 km/h⟧."]),
  ]),
  q("fix-my-mistakes", "set-language", "5", "easy", false, "ℰ = {integers from 1 to 12}, A = {even numbers}, B = {multiples of 3}.", [
    part("a", "List A ∩ B.", 1, "{6, 12}", ["Numbers that are even AND multiples of 3."]),
    part("b", "Find ⟦n(A′ ∩ B′)⟧.", 2, "4", ["A ∪ B = {2, 3, 4, 6, 8, 9, 10, 12}.", "Neither set: {1, 5, 7, 11}, so ⟦n = 4⟧."]),
    part("c", "Use set notation to describe the set {1, 5, 7, 11}.", 1, "(A ∪ B)′  (or A′ ∩ B′)", ["It's everything outside A and outside B."]),
  ]),
  q("fix-my-mistakes", "number", "6", "medium", false, undefined, [
    part("a", "Write 0.17̇ (0.1777…) as a fraction in its simplest form.", 2, "⟦8/45⟧", ["⟦x = 0.1777…⟧, ⟦10x = 1.777…⟧, ⟦100x = 17.777…⟧", "⟦90x = 16 → x = 16/90 = 8/45⟧."]),
    part("b", "Write ⟦√200 − √32⟧ in the form ⟦a√2⟧.", 2, "⟦6√2⟧", ["⟦√200 = 10√2⟧, ⟦√32 = 4√2⟧.", "⟦10√2 − 4√2 = 6√2⟧."]),
    part("c", "A rectangle measures 12 cm by 7 cm, each to the nearest cm. Find the upper bound of its area.", 2, "93.75 cm²", ["Upper bounds 12.5 and 7.5.", "⟦12.5 × 7.5 = 93.75⟧."]),
  ]),

  // ───────────────────────────── Number: Hard Practice P1 ─────────────────────────────
  q("number-hard-p1", "number", "1", "medium", false, undefined, [
    part("a", "The HCF of two numbers is 12 and their LCM is 360. One of the numbers is 72. Find the other number.", 2, "60", ["HCF × LCM = product of the numbers: ⟦12 × 360 = 4320⟧.", "⟦4320 ÷ 72 = 60⟧."]),
    part("b", "Write down the reciprocal of 0.4.", 1, "2.5", ["⟦1 ÷ 0.4 = 10 ÷ 4 = 2.5⟧."]),
  ]),
  q("number-hard-p1", "number", "2", "medium", false, undefined, [
    part("a", "Show that ⟦(3 + √5)(3 − √5)⟧ is a rational number.", 2, "= 4, which is rational", ["Expand: ⟦9 − 3√5 + 3√5 − 5⟧.", "The ⟦√5⟧ terms cancel: ⟦9 − 5 = 4⟧. ⟦4 = 4/1⟧, so it is rational."]),
    part("b", "Write ⟦√45 + √20⟧ in the form ⟦a√5⟧.", 2, "⟦5√5⟧", ["⟦√45 = 3√5⟧, ⟦√20 = 2√5⟧.", "⟦3√5 + 2√5 = 5√5⟧."]),
  ]),
  q("number-hard-p1", "set-language", "3", "hard", false, "ℰ = {integers x : ⟦1 ⩽ x ⩽ 20⟧}. A = {multiples of 3}, B = {even numbers}, C = {factors of 24}.", [
    part("a", "Find ⟦n(A ∩ B ∩ C)⟧.", 2, "2", ["A ∩ B = multiples of 6: {6, 12, 18}.", "Factors of 24 among them: {6, 12}, so ⟦n = 2⟧."]),
    part("b", "Find ⟦n((A ∪ B) ∩ C′)⟧.", 3, "7", ["A ∪ B = {2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20}.", "C = {1, 2, 3, 4, 6, 8, 12}; remove these.", "Left: {9, 10, 14, 15, 16, 18, 20} → 7."]),
    part("c", "Use set notation to complete: A ∩ B ___ B", 1, "⊆  (A ∩ B is a subset of B)", ["Every element of A ∩ B is in B."]),
  ]),
  q("number-hard-p1", "number", "4", "hard", false, undefined, [
    part("a", "Work out ⟦(27/8)^(−2/3)⟧.", 2, "⟦4/9⟧", ["Negative power → flip: ⟦(8/27)^(2/3)⟧.", "Cube root: ⟦2/3⟧. Square: ⟦4/9⟧."]),
    part("b", "Solve ⟦9ˣ = 27⟧.", 2, "⟦x = 3/2⟧", ["⟦3²ˣ = 3³ → 2x = 3⟧."]),
    part("c", "Work out ⟦16^(3/4) + 81^(−1/2)⟧. Give your answer as a mixed number.", 2, "⟦8 1/9⟧", ["⟦16^(3/4) = 2³ = 8⟧.", "⟦81^(−1/2) = 1/9⟧."]),
  ]),
  q("number-hard-p1", "number", "5", "medium", false, undefined, [
    part("a", "Write 0.363636… as a fraction in its simplest form.", 2, "⟦4/11⟧", ["⟦100x − x = 36 → 99x = 36 → x = 36/99 = 4/11⟧."]),
    part("b", "Write 0.41111… (the 1 recurs) as a fraction in its simplest form.", 3, "⟦37/90⟧", ["⟦10x = 4.111…⟧, ⟦100x = 41.111…⟧", "⟦90x = 37 → x = 37/90⟧."]),
  ]),
  q("number-hard-p1", "number", "6", "medium", false, undefined, [
    part("a", "Write in order, smallest first: ⟦5/8⟧, 0.62, 61%, ⟦3/5⟧", 2, "⟦3/5⟧, 61%, 0.62, ⟦5/8⟧", ["As decimals: 0.625, 0.62, 0.61, 0.6."]),
    part("b", "Work out ⟦2⅓ − 1¾ × 2/3⟧. Give your answer as a mixed number.", 3, "⟦1⅙⟧", ["Multiply first: ⟦7/4 × 2/3 = 7/6⟧.", "⟦7/3 − 7/6 = 14/6 − 7/6 = 7/6 = 1⅙⟧."]),
    part("c", "Work out ⟦(−2)³ − 3 × (−4) + 12 ÷ (−3)⟧.", 2, "0", ["⟦−8 + 12 − 4 = 0⟧."]),
  ]),
  q("number-hard-p1", "number", "7", "hard", false, undefined, [
    part("a", "Work out ⟦(4.8 × 10⁻³) ÷ (1.2 × 10⁵)⟧. Give your answer in standard form.", 2, "⟦4 × 10⁻⁸⟧", ["⟦4.8 ÷ 1.2 = 4⟧; ⟦10⁻³⁻⁵ = 10⁻⁸⟧."]),
    part("b", "Work out ⟦3 × 10⁵ − 2.5 × 10⁴⟧. Give your answer in standard form.", 2, "⟦2.75 × 10⁵⟧", ["⟦30 × 10⁴ − 2.5 × 10⁴ = 27.5 × 10⁴ = 2.75 × 10⁵⟧."]),
    part("c", "A virus is ⟦1.2 × 10⁻⁷⟧ m wide. How many fit in a line across 3 mm? Give your answer in standard form.", 3, "⟦2.5 × 10⁴⟧", ["⟦3 mm = 3 × 10⁻³ m⟧.", "⟦(3 × 10⁻³) ÷ (1.2 × 10⁻⁷) = 2.5 × 10⁴⟧."]),
  ]),
  q("number-hard-p1", "number", "8", "hard", false, undefined, [
    part("a", "By rounding each number to 1 significant figure, estimate ⟦(6.93 × 41.2) ÷ 0.0189⟧.", 2, "14 000", ["⟦7 × 40 ÷ 0.02 = 280 ÷ 0.02 = 14 000⟧."]),
    part("b", "A rectangle is 8.4 cm by 5.2 cm, each correct to 1 d.p. Find the lower bound of its perimeter.", 2, "27.0 cm", ["Lower bounds 8.35 and 5.15.", "⟦2 × (8.35 + 5.15) = 27.0⟧."]),
    part("c", "A car travels 120 km (nearest 10 km) in 3 hours (nearest hour). Find the upper bound of the average speed.", 3, "50 km/h", ["Max distance 125 km, min time 2.5 h.", "⟦125 ÷ 2.5 = 50⟧."]),
  ]),
  q("number-hard-p1", "number", "9", "medium", false, undefined, [
    part("a", "Amir, Bilal and Chen share money in the ratio 2 : 3 : 5. Chen gets $120 more than Amir. Find the total.", 3, "$400", ["⟦5 − 2 = 3⟧ parts = $120 → 1 part = $40.", "10 parts = $400."]),
    part("b", "A recipe for 6 people uses 450 g of flour. Find the flour needed for 15 people.", 2, "1125 g", ["⟦450 ÷ 6 = 75 g⟧ per person; ⟦× 15 = 1125 g⟧."]),
    part("c", "Map scale 1 : 50 000; two towns are 6.4 cm apart. Find the real distance in km.", 2, "3.2 km", ["⟦6.4 × 50 000 = 320 000 cm = 3.2 km⟧."]),
  ]),
  q("number-hard-p1", "number", "10", "medium", false, undefined, [
    part("a", "A car travels 60 km at 40 km/h, then 60 km at 60 km/h. Find the average speed for the whole journey.", 3, "48 km/h", ["Times: 1.5 h and 1 h.", "⟦120 ÷ 2.5 = 48⟧."]),
    part("b", "A metal block has mass 3 kg and volume 400 cm³. Find its density in g/cm³.", 2, "7.5 g/cm³", ["⟦3 kg = 3000 g⟧; ⟦3000 ÷ 400 = 7.5⟧."]),
  ]),
  q("number-hard-p1", "number", "11", "medium", false, undefined, [
    part("", "A flight leaves Lahore at 22 40 on Monday and takes 7 h 50 min. Local time at the destination is 5 hours behind Lahore. Find the day and local arrival time (24-hour clock).", 3, "01 30 on Tuesday", ["22 40 + 7 h 50 min = 06 30 Tuesday (Lahore time).", "− 5 h = 01 30 Tuesday."]),
  ]),
  q("number-hard-p1", "number", "12", "hard", false, undefined, [
    part("a", "A jacket is reduced by 15%. The sale price is $127.50. Find the original price.", 3, "$150", ["⟦127.50 = 0.85 × original → 127.50 ÷ 0.85 = 150⟧."]),
    part("b", "$5000 is invested at 4% simple interest for 3 years. Find the total amount.", 2, "$5600", ["Interest = ⟦5000 × 0.04 × 3 = 600⟧."]),
    part("c", "$8000 is invested at 5% compound interest. Find the amount after 2 years.", 2, "$8820", ["⟦8000 × 1.05² = 8000 × 1.1025 = 8820⟧."]),
    part("d", "A price rises by 20% and then falls by 20%. Find the overall percentage change.", 2, "4% decrease", ["⟦1.2 × 0.8 = 0.96 → 4%⟧ decrease."]),
  ]),
  q("number-hard-p1", "number", "13", "hard", false, undefined, [
    part("a", "Ali changes 2400 SAR to PKR at ⟦1 SAR = 75 PKR⟧. The bureau takes 4% commission from the PKR. How many PKR does he receive?", 3, "172 800 PKR", ["⟦2400 × 75 = 180 000⟧.", "⟦180 000 × 0.96 = 172 800⟧."]),
    part("b", "⟦V = 12 000 × 0.9ⁿ⟧. Write down the yearly percentage decrease.", 1, "10%", ["0.9 = keep 90%."]),
    part("c", "Find the car's value after 2 years.", 2, "$9720", ["⟦12 000 × 0.81 = 9720⟧."]),
    part("d", "500 bacteria double every 3 hours. Find the number after 12 hours.", 2, "8000", ["4 doublings: ⟦500 × 2⁴ = 8000⟧."]),
  ]),
  q("number-hard-p1", "number", "14", "hard", false, undefined, [
    part("a", "Simplify ⟦√72 + √50 − √8⟧ in the form ⟦a√2⟧.", 2, "⟦9√2⟧", ["⟦6√2 + 5√2 − 2√2 = 9√2⟧."]),
    part("b", "Rationalise ⟦6 ÷ (3 − √3)⟧. Give your answer in its simplest form.", 3, "⟦3 + √3⟧", ["× ⟦(3 + √3)/(3 + √3)⟧: bottom ⟦9 − 3 = 6⟧.", "⟦6(3 + √3)/6 = 3 + √3⟧."]),
    part("c", "Write ⟦(√5 + 2)²⟧ in the form ⟦a + b√5⟧.", 2, "⟦9 + 4√5⟧", ["⟦5 + 4√5 + 4⟧."]),
  ]),
  q("number-hard-p1", "number", "15", "hard", false, undefined, [
    part("", "Find the smallest positive integer k such that ⟦360k⟧ is a square number.", 2, "10", ["⟦360 = 2³ × 3² × 5⟧.", "Square numbers need even powers: multiply by ⟦2 × 5 = 10 → 3600 = 60²⟧."]),
  ]),
  q("number-hard-p1", "number", "16", "hard", false, undefined, [
    part("", "Boys : girls = 3 : 2. 40% of the boys and 60% of the girls walk to school. What percentage of all students walk?", 3, "48%", ["Boys ⟦3/5⟧, girls ⟦2/5⟧.", "⟦0.4 × 3/5 + 0.6 × 2/5 = 0.24 + 0.24 = 0.48⟧."]),
  ]),

  // ───────────────────────────── Statistics mock ─────────────────────────────
  q("statistics-mock", "statistics", "1", "easy", true, "Eight students scored: 6, 9, 4, 9, 12, 7, 9, 15.", [
    part("a", "Write down the mode.", 1, "9", ["9 appears three times."]),
    part("b", "Find the range.", 1, "11", ["⟦15 − 4⟧."]),
    part("c", "Find the median.", 2, "9", ["Ordered: 4, 6, 7, 9, 9, 9, 12, 15; middle two are 9 and 9."]),
    part("d", "Calculate the mean.", 2, "8.875 (8.88 to 3 s.f.)", ["Total ⟦71 ÷ 8⟧."]),
  ]),
  q("statistics-mock", "statistics", "2", "easy", true, "80 students: Bus 28, Car 20, Walk 24, Cycle 8. The data is shown on a pie chart.", [
    part("a", "Work out the angle for Bus.", 2, "126°", ["⟦28/80 × 360⟧."]),
    part("b", "Work out the angle for Cycle.", 2, "36°", ["⟦8/80 × 360⟧."]),
  ]),
  q("statistics-mock", "statistics", "3", "medium", true, "Heights of 40 students: 140–150: 4, 150–160: 10, 160–170: 14, 170–180: 8, 180–190: 4.", [
    part("a", "Write down the modal class.", 1, "⟦160 < h ⩽ 170⟧", ["Highest frequency (14)."]),
    part("b", "Calculate an estimate of the mean height.", 4, "164.5 cm", ["Midpoints 145, 155, 165, 175, 185.", "⟦Σfx = 580 + 1550 + 2310 + 1400 + 740 = 6580⟧.", "⟦6580 ÷ 40 = 164.5⟧."]),
    part("c", "Explain why this is only an estimate.", 1, "Midpoints are used; the exact heights are not known.", ["Any answer that says the actual data values in each class are unknown."]),
  ]),
  q("statistics-mock", "statistics", "4", "medium", true, "Hours revised x: 1–8. Marks y: 38, 42, 47, 50, 57, 61, 68, 72.", [
    part("b", "Describe the correlation.", 1, "Positive", ["As hours revised increase, marks increase."]),
    part("d", "Use a line of best fit to estimate the mark for 5.5 hours.", 1, "About 59 (accept 57–61)", ["Read up from 5.5 to your line, then across."]),
  ]),
  q("statistics-mock", "statistics", "5", "medium", true, "Journey times of 60 people: 0–10: 6, 10–20: 14, 20–30: 20, 30–40: 12, 40–50: 8.", [
    part("a", "Complete the cumulative frequency row.", 2, "6, 20, 40, 52, 60", ["Running totals."]),
    part("c", "Use the curve to estimate the median.", 1, "About 25 minutes", ["Read across at 30 (half of 60)."]),
    part("d", "Estimate the interquartile range.", 2, "About 18 minutes (LQ ≈ 16, UQ ≈ 34)", ["LQ at 15, UQ at 45; subtract."]),
  ]),
  q("statistics-mock", "statistics", "6", "hard", true, "Ages: ⟦0 < a ⩽ 10⟧ frequency 15; ⟦10 < a ⩽ 30⟧ frequency 40; ⟦30 < a ⩽ 60⟧ frequency density 0.8.", [
    part("a", "Complete the table (class widths, frequency densities, missing frequency).", 3, "Widths 10, 20, 30; densities 1.5, 2; frequency 24", ["⟦fd = f ÷ width⟧: ⟦15 ÷ 10 = 1.5⟧; ⟦40 ÷ 20 = 2⟧.", "⟦f = 0.8 × 30 = 24⟧."]),
    part("b", "Work out the total number of people.", 1, "79", ["⟦15 + 40 + 24⟧."]),
  ]),
  q("statistics-mock", "statistics", "7", "medium", true, undefined, [
    part("a", "Class A: mean 62, range 40. Class B: mean 62, range 18. Which is more consistent? Give a reason.", 2, "Class B: smaller range", ["Smaller range = less spread = more consistent."]),
    part("b", "60 students study French or Spanish (not both): 28 boys, 32 girls, 35 study French, 14 girls study Spanish. Complete the two-way table.", 3, "Boys: French 17, Spanish 11. Girls: French 18, Spanish 14. Spanish total 25.", ["Girls French = ⟦32 − 14 = 18⟧.", "Boys French = ⟦35 − 18 = 17⟧; boys Spanish = ⟦28 − 17 = 11⟧."]),
  ]),
  q("statistics-mock", "statistics", "8", "medium", true, undefined, [
    part("a", "The mean of 5 numbers is 8. A sixth number, 14, is added. Find the new mean.", 2, "9", ["⟦5 × 8 = 40⟧; ⟦(40 + 14) ÷ 6 = 9⟧."]),
    part("b", "The mean of 4 numbers is 10. Three are 6, 9 and 13. Find the fourth.", 2, "12", ["⟦4 × 10 = 40⟧; ⟦40 − 28 = 12⟧."]),
  ]),

  // ───────────────────────────── Number types ─────────────────────────────
  q("number-types", "number", "1", "easy", false, "List: 9, 16, 18, 29, 57, 64, 87, 96.", [
    part("a", "Write down a factor of 48.", 1, "16", ["⟦48 ÷ 16 = 3⟧."]),
    part("b", "Write down a cube number.", 1, "64", ["⟦4³ = 64⟧."]),
    part("c", "Write down a prime number.", 1, "29", ["⟦57 = 3 × 19⟧ and 87 = ⟦3 × 29⟧ are not prime."]),
  ]),
  q("number-types", "number", "2", "easy", false, undefined, [
    part("a", "Find the reciprocal of 8.", 1, "⟦1/8⟧", []),
    part("b", "Complete: a prime number between 90 and 100 is ___", 1, "97", ["⟦91 = 7 × 13⟧, ⟦93 = 3 × 31⟧, ⟦99 = 9 × 11⟧."]),
    part("c", "Write down the prime number between 62 and 70.", 1, "67", []),
  ]),
  q("number-types", "number", "3", "easy", false, "Use the integers from 60 to 75 only.", [
    part("a", "Find a multiple of 17.", 1, "68", ["⟦17 × 4⟧."]),
    part("b", "Find the prime numbers.", 2, "61, 67, 71, 73", []),
  ]),
  q("number-types", "number", "4", "medium", false, undefined, [
    part("", "Show that there is not a square number between 50 and 60.", 2, "⟦7² = 49⟧ and ⟦8² = 64⟧, so no square lies between 50 and 60.", ["State the two consecutive squares either side."]),
  ]),
  q("number-types", "number", "5", "medium", false, "n is an integer and ⟦120 < n < 140⟧.", [
    part("a", "n is a multiple of 45.", 1, "135", []),
    part("b", "n is a square number.", 1, "121", []),
    part("c", "n is a factor of 402.", 1, "134", ["⟦402 = 2 × 3 × 67⟧, and ⟦2 × 67 = 134⟧."]),
    part("d", "n is a cube number.", 1, "125", []),
  ]),
  q("number-types", "number", "6", "easy", false, "List: 22, 17, 25, 41, 39, 4.", [
    part("", "Work out the difference between the two prime numbers.", 2, "24", ["Primes: 17 and 41; ⟦41 − 17 = 24⟧."]),
  ]),
  q("number-types", "number", "7", "medium", false, undefined, [
    part("a", "Complete the list of factors of 36: 1, 2, …, 36.", 2, "1, 2, 3, 4, 6, 9, 12, 18, 36", ["Work in pairs: ⟦1×36⟧, ⟦2×18⟧, ⟦3×12⟧, ⟦4×9⟧, ⟦6×6⟧."]),
    part("b", "A train leaves every 30 minutes and a bus every 45 minutes. Both leave at 11 40. When do they next leave together?", 3, "13 10", ["⟦LCM(30, 45) = 90⟧ min.", "11 40 + ⟦1 h 30 min = 13⟧ 10."]),
  ]),

  // ───────────────────────────── LCM and HCF ─────────────────────────────
  ...[
    ["1", "Write 30 as a product of its prime factors.", "⟦2 × 3 × 5⟧", ["⟦30 = 2 × 15 = 2 × 3 × 5⟧."]],
    ["2", "Find the LCM of 30 and 45.", "90", ["⟦30 = 2 × 3 × 5⟧, ⟦45 = 3² × 5 → 2 × 3² × 5 = 90⟧."]],
    ["3", "Find the HCF of 54 and 90.", "18", ["⟦54 = 2 × 3³⟧, ⟦90 = 2 × 3² × 5 → 2 × 3² = 18⟧."]],
    ["4", "Find the HCF of 36 and 90.", "18", ["⟦36 = 2² × 3²⟧, ⟦90 = 2 × 3² × 5 → 2 × 3² = 18⟧."]],
    ["5", "Write 72 as a product of its prime factors.", "⟦2³ × 3²⟧", ["⟦72 = 8 × 9⟧."]],
    ["6", "Find the HCF of 56 and 70.", "14", ["⟦56 = 2³ × 7⟧, ⟦70 = 2 × 5 × 7 → 14⟧."]],
    ["7", "Find the LCM of 36 and 48.", "144", ["⟦2² × 3²⟧ and ⟦2⁴ × 3 → 2⁴ × 3² = 144⟧."]],
    ["8", "Find the LCM of 28 and 35.", "140", ["⟦2² × 7⟧ and ⟦5 × 7 → 2² × 5 × 7 = 140⟧."]],
    ["9", "Find the LCM of 18 and 21.", "126", ["⟦2 × 3²⟧ and ⟦3 × 7 → 2 × 3² × 7 = 126⟧."]],
    ["10", "Write 432 as a product of its prime factors.", "⟦2⁴ × 3³⟧", ["⟦432 = 16 × 27⟧."]],
    ["11", "Find the HCF and LCM of 12 and 78.", "HCF 6, LCM 156", ["⟦12 = 2² × 3⟧, ⟦78 = 2 × 3 × 13⟧.", "HCF ⟦2 × 3 = 6⟧; LCM ⟦2² × 3 × 13 = 156⟧."]],
    ["12", "Find the HCF and LCM of 28 and 98.", "HCF 14, LCM 196", ["⟦28 = 2² × 7⟧, ⟦98 = 2 × 7²⟧.", "HCF ⟦2 × 7 = 14⟧; LCM ⟦2² × 7² = 196⟧."]],
    ["13", "Write down all the factors of 18.", "1, 2, 3, 6, 9, 18", ["Pairs: ⟦1×18⟧, ⟦2×9⟧, ⟦3×6⟧."]],
    ["14", "Find the HCF of 90 and 48.", "6", ["⟦90 = 2 × 3² × 5⟧, ⟦48 = 2⁴ × 3 → 2 × 3 = 6⟧."]],
    ["15", "Find the HCF and LCM of 72 and 120.", "HCF 24, LCM 360", ["⟦72 = 2³ × 3²⟧, ⟦120 = 2³ × 3 × 5⟧.", "HCF ⟦2³ × 3 = 24⟧; LCM ⟦2³ × 3² × 5 = 360⟧."]],
  ].map(([num, prompt, answer, working]) =>
    q("lcm-hcf", "number", num as string, "easy", false, undefined, [part("", prompt as string, 2, answer as string, working as string[])]),
  ),

  // ───────────────────────────── Mock (non-calculator) ─────────────────────────────
  q("mock-non-calc", "number", "1", "easy", false, "Find", [
    part("a", "the smallest multiple of 7 greater than 100,", 1, "105", ["⟦7 × 15 = 105⟧."]),
    part("b", "the largest cube number less than 100,", 1, "64", ["⟦4³ = 64⟧; ⟦5³ = 125⟧ is too big."]),
    part("c", "the six factors of 45,", 2, "1, 3, 5, 9, 15, 45", []),
    part("d", "an irrational number between 6 and 7.", 1, "e.g. ⟦√40⟧ (any ⟦√37⟧ to ⟦√48⟧)", ["⟦6² = 36⟧ and ⟦7² = 49⟧, so √ of any non-square between them."]),
  ]),
  q("mock-non-calc", "set-language", "2", "medium", false, "120 students: 61 pass maths, 27 pass both, 19 pass neither.", [
    part("a", "Complete the Venn diagram.", 3, "M only 34, both 27, E only 40, outside 19", ["⟦61 − 27 = 34⟧; ⟦120 − 34 − 27 − 19 = 40⟧."]),
    part("b", "Find ⟦n(E)⟧.", 1, "67", ["⟦40 + 27⟧."]),
  ]),
  q("mock-non-calc", "number", "3", "easy", false, "Temperatures (°C): Mon ⟦−3⟧, Tue 4, Wed ⟦−1⟧, Thu 0, Fri ⟦−5⟧, Sat 2, Sun 1.", [
    part("a", "Which day was coldest?", 1, "Friday", []),
    part("b", "Find the difference between Monday and Tuesday.", 1, "7 °C", ["⟦4 − (−3)⟧."]),
    part("c", "On Sunday the temperature falls 6 °C by midnight. Find the midnight temperature.", 1, "⟦−5 °C⟧", ["⟦1 − 6⟧."]),
  ]),
  q("mock-non-calc", "number", "4", "easy", false, undefined, [
    part("a", "Write ⟦2.8 × 10²⟧ as an ordinary number.", 1, "280", []),
    part("b", "Work out ⟦2.5 × 10⁸ × 2 × 10⁻²⟧. Give your answer in standard form.", 2, "⟦5 × 10⁶⟧", ["⟦2.5 × 2 = 5⟧; ⟦10⁸⁻² = 10⁶⟧."]),
  ]),
  q("mock-non-calc", "number", "7", "hard", false, undefined, [
    part("", "A triangle's base is 9 cm to the nearest cm and its area is 40 cm² to the nearest 5 cm². Find the upper bound of its perpendicular height.", 3, "10 cm", ["⟦h = 2A ÷ b⟧; maximise A, minimise b.", "⟦2 × 42.5 ÷ 8.5 = 10⟧."]),
  ]),
  q("mock-non-calc", "number", "8", "easy", false, undefined, [
    part("", "Alexa, Ben and Chloe share a $60 000 profit in the ratio 2 : 6 : 7. Work out how much each receives.", 3, "$8000, $24 000, $28 000", ["15 parts → $4000 per part."]),
  ]),
  q("mock-non-calc", "number", "9", "medium", false, "In 2018 Gretal earned $32 000.", [
    part("a", "She paid 24% tax. Work out the tax.", 2, "$7680", ["10% = 3200, 20% = 6400, 4% = 1280 → 7680."]),
    part("b", "In 2019 her earnings increased by 7%. Work out her 2019 earnings.", 2, "$34 240", ["7% of 32 000 = 2240."]),
  ]),
  q("mock-non-calc", "number", "10", "easy", false, undefined, [
    part("", "A run starts at 10.05 am and finishes at 1.02 pm. How long does it take?", 1, "2 h 57 min", ["10.05 → 1.05 is 3 h; minus 3 min."]),
  ]),
  q("mock-non-calc", "algebra", "15", "medium", false, "⟦f(x) = 1 + 4x⟧ and ⟦g(x) = x²⟧.", [
    part("a", "Find gf(3).", 2, "169", ["⟦f(3) = 13⟧; ⟦g(13) = 169⟧."]),
    part("b", "Find fg(x).", 1, "⟦1 + 4x²⟧", []),
    part("c", "Find ⟦f⁻¹f(x)⟧.", 1, "x", ["A function and its inverse cancel out."]),
  ]),
  q("mock-non-calc", "number", "19", "hard", false, undefined, [
    part("", "On a map with scale 1 : 24 000, a lake has an area of 32 cm². Find the actual area in km².", 2, "1.8432 km²", ["⟦1 cm = 24 000 cm = 0.24 km⟧.", "⟦1 cm² = 0.24² = 0.0576⟧ km²; ⟦× 32 = 1.8432⟧."]),
  ]),
  q("mock-non-calc", "mensuration", "22", "hard", false, "A cone has base radius 6 cm and slant height 12 cm. A sphere of radius x cm and a solid hemisphere of radius y cm have the same total surface area as the cone. (Curved SA of cone = πrl, SA of sphere = ⟦4πr²⟧.)", [
    part("a", "Show that the cone's total surface area is ⟦108π⟧ cm².", 2, "⟦π × 6 × 12 + π × 6² = 72π + 36π = 108π⟧", []),
    part("b", "Find x and y.", 4, "⟦x = √27 = 3√3⟧; ⟦y = 6⟧", ["Sphere: ⟦4πx² = 108π → x² = 27⟧.", "Hemisphere: ⟦2πy² + πy² = 3πy² = 108π → y² = 36⟧."]),
  ]),
  q("mock-non-calc", "probability", "25", "easy", false, "A fair 9-sided spinner shows 2, 3, 5, 5, 5, 6, 6, 7, 8.", [
    part("a", "Find ⟦P(8)⟧ and P(less than 7).", 2, "⟦1/9⟧ and ⟦7/9⟧", ["Less than 7: 2, 3, 5, 5, 5, 6, 6 → 7 numbers."]),
    part("b", "It is spun 135 times. Find the expected number of 6s.", 2, "30", ["⟦2/9 × 135 = 30⟧."]),
  ]),
];

export const questionSets: QuestionSet[] = [...schoolDrillSets.slice(0, 1), ...baseQuestionSets, ...schoolDrillSets.slice(1), ...topicPracticeSets];
const withDiagrams = (question: PracticeQuestion): PracticeQuestion => {
  const whole = questionDiagrams[question.id];
  const parts = question.parts.map((p) => (questionDiagrams[`${question.id}:${p.label}`] ? { ...p, diagram: questionDiagrams[`${question.id}:${p.label}`] } : p));
  return whole || parts.some((p, i) => p !== question.parts[i]) ? { ...question, ...(whole ? { diagram: whole } : {}), parts } : question;
};
export const practiceQuestions: PracticeQuestion[] = [...basePracticeQuestions, ...schoolDrillQuestions, ...topicPracticeQuestions].map(withDiagrams);

export const questionsForTopic = (subjectId: string, topicId: string) => practiceQuestions.filter((question) => question.subjectId === subjectId && question.topicId === topicId);
export const questionsInSet = (setId: string) => practiceQuestions.filter((question) => question.setId === setId);
export const totalMarks = (question: PracticeQuestion) => question.parts.reduce((sum, item) => sum + item.marks, 0);
