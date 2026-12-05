/**
 * Maths practice sets: a sets and set-notation worksheet (with one mark-scheme slip corrected:
 * 25 is a square number in 10–25), and original practice written for Study Sprint that covers the
 * 4024 Paper 1 and Paper 2 question types with new numbers and contexts. Cambridge past-paper and
 * specimen questions are not reproduced. Every numerical answer was checked by computation.
 */
import type { PracticeQuestion, QuestionDifficulty, QuestionPart, QuestionSet } from "./questions";

export const schoolDrillSets: QuestionSet[] = [
  { id: "sets-practice", subjectId: "maths", title: "Sets & set notation practice sheet", description: "Set notation, Venn diagrams and set-builder notation: 5 questions, 30 marks." },
  { id: "number-gaps", subjectId: "maths", title: "Number: the missing pieces", description: "Number words, types of number, % of another quantity, profit and loss, discount, deposits, wages, ratio increase and timetables." },
  { id: "paper1-drill", subjectId: "maths", title: "Paper 1 drill (non-calculator)", description: "Original questions covering every Paper 1 question type, with new numbers. Same skills, no calculator." },
  { id: "algebra-drill", subjectId: "maths", title: "Algebra revision drill", description: "Rearranging, factorising, algebraic fractions, simultaneous equations, sequences and straight lines." },
  { id: "trig-drill", subjectId: "maths", title: "Trigonometry drill (calculator)", description: "Pythagoras, SOHCAHTOA, the sine and cosine rules, and 3D problems." },
  { id: "venn-stats-drill", subjectId: "maths", title: "Venn diagrams & statistics drill", description: "Venn diagrams, probability from Venn diagrams, and statistical diagrams." },
];

const part = (label: string, prompt: string, marks: number, answer: string, working: string[]): QuestionPart => ({ label, prompt, marks, answer, working });
const q = (setId: string, topicId: string, number: string, difficulty: QuestionDifficulty, calculator: boolean, stem: string | undefined, parts: QuestionPart[]): PracticeQuestion => ({
  id: `${setId}-${number}`, setId, subjectId: "maths", topicId, number, difficulty, calculator, stem, parts,
});

export const schoolDrillQuestions: PracticeQuestion[] = [
  // ───────────────────────────── Sets practice sheet ─────────────────────────────
  q("sets-practice", "set-language", "1", "easy", false, "ξ = {x : x is an integer and ⟦1 ≤ x ≤ 12⟧}. A = {multiples of 3}, B = {factors of 12}.", [
    part("a(i)", "List the elements of A.", 1, "A = {3, 6, 9, 12}", ["Multiples of 3 that are 12 or less."]),
    part("a(ii)", "List the elements of B.", 1, "B = {1, 2, 3, 4, 6, 12}", ["Every number that divides 12 exactly."]),
    part("b", "Find ⟦n(A ∩ B)⟧.", 1, "3", ["A ∩ B = {3, 6, 12}, so there are 3 elements."]),
    part("c", "List the elements of A′.", 1, "{1, 2, 4, 5, 7, 8, 10, 11}", ["Everything in ξ that is not a multiple of 3."]),
  ]),
  q("sets-practice", "set-language", "2", "easy", false, "In a class of 30 students, 18 study Physics (P), 15 study Chemistry (C) and 3 study neither.", [
    part("a", "Find the number in each region of the Venn diagram.", 3, "P only 12, both 6, C only 9, outside 3", ["Students in at least one subject: ⟦30 − 3 = 27⟧.", "⟦18 + 15 = 33⟧, which is 6 more than 27, so 6 study both.", "P only = ⟦18 − 6 = 12⟧. C only = ⟦15 − 6 = 9⟧."]),
    part("b", "Find ⟦n(P ∩ C)⟧.", 1, "6", ["The middle region."]),
    part("c", "Find ⟦n(P ∪ C)′⟧.", 1, "3", ["Outside both circles."]),
  ]),
  q("sets-practice", "set-language", "3", "easy", false, "ξ = {1, 2, 3, …, 10}. X = {2, 3, 5, 7}, Y = {1, 3, 5, 7, 9}.", [
    part("a", "List the elements of X ∪ Y.", 1, "{1, 2, 3, 5, 7, 9}", ["Everything in X or Y, each listed once."]),
    part("b", "List the elements of X ∩ Y.", 1, "{3, 5, 7}", ["In both."]),
    part("c", "List the elements of X ∩ Y′.", 2, "{2}", ["Y′ = {2, 4, 6, 8, 10}.", "In X and in Y′: only 2."]),
    part("d(i)", "True or false: 2 ∈ Y.", 1, "False", ["2 is not in Y."]),
    part("d(ii)", "True or false: ⟦n(X ∪ Y) = n(X) + n(Y) − n(X ∩ Y)⟧.", 1, "True", ["⟦6 = 4 + 5 − 3⟧. Subtracting the overlap stops it being counted twice."]),
  ]),
  q("sets-practice", "set-language", "4", "medium", false, "n(ξ) = 40, ⟦n(A) = 22⟧, ⟦n(B) = 18⟧ and ⟦n(A ∩ B) = 8⟧.", [
    part("a", "Calculate ⟦n(A ∪ B)⟧.", 2, "32", ["⟦22 + 18 − 8 = 32⟧."]),
    part("b", "Calculate ⟦n((A ∪ B)′)⟧.", 1, "8", ["⟦40 − 32 = 8⟧."]),
    part("c(i)", "Write in set notation: in A but not in B.", 1, "A ∩ B′", []),
    part("c(ii)", "Write in set notation: in neither A nor B.", 1, "(A ∪ B)′ or A′ ∩ B′", []),
    part("d", "A third set C has ⟦n(A ∩ B ∩ C) = 3⟧. Find the number of elements of A ∩ B that are not in C.", 2, "5", ["⟦8 − 3 = 5⟧."]),
  ]),
  q("sets-practice", "set-language", "5", "medium", false, "ξ = {x : x is an integer, ⟦10 ≤ x ≤ 25⟧}. P = {prime numbers}, Q = {even numbers}, R = {square numbers}.", [
    part("a(i)", "List the elements of P.", 2, "{11, 13, 17, 19, 23}", ["Check each odd number from 11 to 25. 15, 21 and 25 are not prime."]),
    part("a(ii)", "List the elements of R.", 1, "{16, 25}", ["⟦4² = 16⟧ and ⟦5² = 25⟧ are both in the range 10 to 25.", "Don't leave out 25: the set includes 25, because ⟦25 ≤ 25⟧."]),
    part("b", "Find ⟦n(P ∩ Q)⟧.", 1, "0", ["The only even prime is 2, which is not in ξ."]),
    part("c", "Find ⟦n(Q ∪ R)⟧.", 2, "9", ["Q = {10, 12, 14, 16, 18, 20, 22, 24} has 8 elements.", "R adds 25 (16 is already in Q).", "⟦8 + 1 = 9⟧. (The sheet's mark scheme says 8 because it missed 25.)"]),
    part("d", "List the elements of (P ∪ Q ∪ R)′.", 2, "{15, 21}", ["P ∪ Q ∪ R = {10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 22, 23, 24, 25}.", "Left over: 15 and 21. (25 is in R, so the sheet's {15, 21, 25} is wrong.)"]),
  ]),

  // ───────────────────────────── Number: the missing pieces (original) ─────────────────────────────
  q("number-gaps", "number", "1", "easy", false, undefined, [
    part("a", "Write six billion in figures.", 1, "6 000 000 000", ["A billion is a thousand million: 9 zeros."]),
    part("b", "Write 4 080 500 in words.", 1, "four million, eighty thousand, five hundred", []),
    part("c", "Write 3.7 million in figures.", 1, "3 700 000", []),
  ]),
  q("number-gaps", "number", "2", "medium", false, "Numbers: ⟦−4⟧, 0.6̇, ⟦√20⟧, 9, ⟦3/8⟧, ⟦√81⟧, π", [
    part("a", "Which are natural numbers?", 1, "9 and ⟦√81⟧", ["⟦√81 = 9⟧, so it counts."]),
    part("b", "Which are integers?", 1, "⟦−4⟧, 9 and ⟦√81⟧", []),
    part("c", "Which are irrational?", 2, "⟦√20⟧ and π", ["0.6̇ = ⟦2/3⟧ is rational. ⟦√20⟧ is not a perfect square."]),
  ]),
  q("number-gaps", "number", "3", "easy", false, undefined, [
    part("a", "Express 45 cm as a percentage of 2 m.", 2, "22.5%", ["⟦2 m = 200 cm⟧. ⟦45/200 × 100⟧."]),
    part("b", "Express 35 minutes as a percentage of 2 hours. Give your answer to 1 decimal place.", 2, "29.2%", ["⟦2 h = 120 min⟧. ⟦35/120 × 100 = 29.16…⟧"]),
    part("c", "Find 250% of 80.", 1, "200", ["⟦2.5 × 80⟧."]),
  ]),
  q("number-gaps", "number", "4", "medium", true, undefined, [
    part("a", "A shop buys a phone for $240 and sells it for $300. Find the percentage profit.", 2, "25%", ["Profit 60, out of the cost 240."]),
    part("b", "A car bought for $15 000 is sold for $11 400. Find the percentage loss.", 2, "24%", ["Loss ⟦3600 ÷ 15 000 × 100⟧."]),
    part("c", "A bike sells for $391 at a 15% profit. Find the cost price.", 2, "$340", ["⟦391 ÷ 1.15⟧."]),
  ]),
  q("number-gaps", "number", "5", "medium", true, undefined, [
    part("a", "A $64 jacket has a 35% discount. Find the sale price.", 2, "$41.60", ["⟦64 × 0.65⟧."]),
    part("b", "A TV costs $900 cash, or a 20% deposit then 12 payments of $66. How much more does credit cost?", 3, "$72", ["Deposit ⟦180 + 792 = 972⟧. ⟦972 − 900⟧."]),
  ]),
  q("number-gaps", "number", "6", "medium", true, undefined, [
    part("a", "Aisha earns $14 an hour for 38 hours, plus 6 hours' overtime at time and a half. Find her pay.", 3, "$658", ["⟦532 + 6 × 21⟧."]),
    part("b", "A salesman earns $1500 a month plus 4% commission. He sells $36 000 of goods. Find his monthly pay.", 2, "$2940", ["⟦1500 + 1440⟧."]),
    part("c", "Bilal's gross pay is $2400. He pays 15% tax. Find his net pay.", 2, "$2040", ["⟦2400 × 0.85⟧."]),
  ]),
  q("number-gaps", "number", "7", "easy", false, undefined, [
    part("a", "Increase 45 in the ratio 5 : 3.", 1, "75", ["⟦45 × 5/3⟧."]),
    part("b", "Decrease 72 in the ratio 5 : 8.", 1, "45", ["⟦72 × 5/8⟧."]),
    part("c", "8 pens cost $6.80. Find the cost of 11 pens.", 2, "$9.35", ["One pen $0.85."]),
    part("d", "6 workers take 15 days to build a wall. How long would 9 workers take?", 2, "10 days", ["90 worker⟦-days ÷ 9⟧."]),
  ]),
  q("number-gaps", "number", "8", "easy", false, "Timetable: Bus A leaves City 07 45, Market 08 07, Airport 08 51. Bus B leaves City 09 20, Market 09 42, Airport 10 26.", [
    part("a", "How long does Bus A take from City to Airport?", 1, "66 minutes (1 h 6 min)", []),
    part("b", "Sara reaches City station at 8.10 a.m. What time does she reach the Airport on the next bus?", 2, "10 26 (10.26 a.m.)", ["Bus A has gone (07 45), so she takes Bus B."]),
    part("c", "Write 2.4 hours in hours and minutes.", 1, "2 h 24 min", ["⟦0.4 × 60 = 24⟧."]),
  ]),
  q("number-gaps", "number", "9", "easy", false, undefined, [
    part("a", "At 6 a.m. the temperature is ⟦−7 °C⟧. By noon it has risen 12 degrees. Find the noon temperature.", 1, "5 °C", ["⟦−7 + 12⟧."]),
    part("b", "Work out ⟦−6 × 3 + 5⟧ and ⟦(−3)² − (−4)⟧.", 2, "⟦−13⟧ and 13", ["⟦−18 + 5 = −13⟧. ⟦9 + 4 = 13⟧."]),
  ]),

  // ───────────────────────────── Paper 1 drill (original, non-calculator) ─────────────────────────────
  q("paper1-drill", "number", "1", "easy", false, undefined, [
    part("a", "Write 3.458 27 correct to 3 decimal places.", 1, "3.458", ["The 4th decimal digit is 2, so round down."]),
    part("b", "Write 0.007 049 correct to 2 significant figures.", 1, "0.0070", ["First significant figure is 7. Next is 0, then 4 → round down. Keep the trailing 0: it is the 2nd significant figure."]),
    part("c", "Write down the reciprocal of 7.", 1, "⟦1/7⟧", ["Reciprocal = ⟦1⟧ ÷ the number."]),
  ]),
  q("paper1-drill", "number", "2", "easy", false, undefined, [
    part("a", "Work out ⟦0.3 × 0.06⟧.", 1, "0.018", ["⟦3 × 6 = 18⟧. There are 3 decimal places in total, so 0.018."]),
    part("b", "Work out ⟦2/5 + 3/4⟧. Give your answer as a mixed number.", 2, "⟦1 3/20⟧", ["Common denominator 20: ⟦8/20 + 15/20 = 23/20⟧.", "⟦23/20 = 1 3/20⟧."]),
    part("c", "Work out ⟦2 1/3 ÷ 1 3/4⟧.", 2, "⟦1 1/3⟧", ["⟦7/3 ÷ 7/4 = 7/3 × 4/7 = 4/3⟧.", "= ⟦1 1/3⟧."]),
  ]),
  q("paper1-drill", "algebra", "3", "easy", false, undefined, [
    part("a", "Simplify ⟦7a − 3a + 2a⟧.", 1, "⟦6a⟧", []),
    part("b", "Factorise completely ⟦12x − 8xy⟧.", 2, "⟦4x(3 − 2y)⟧", ["HCF of ⟦12x⟧ and ⟦8xy⟧ is ⟦4x⟧."]),
  ]),
  q("paper1-drill", "number", "4", "easy", false, "Brackets puzzle: ⟦18 ÷ 6 + 3 × 2⟧.", [
    part("a", "Put one pair of brackets in ⟦18 ÷ 6 + 3 × 2⟧ so that it equals 4.", 1, "⟦18 ÷ (6 + 3) × 2 = 4⟧", ["⟦18 ÷ 9 = 2⟧, then ⟦× 2 = 4⟧."]),
    part("b", "Put one pair of brackets in ⟦18 ÷ 6 + 3 × 2⟧ so that it equals 12.", 1, "⟦(18 ÷ 6 + 3) × 2 = 12⟧", ["⟦3 + 3 = 6⟧, then ⟦× 2 = 12⟧."]),
  ]),
  q("paper1-drill", "number", "5", "medium", false, undefined, [
    part("a", "Write 0.45̇ (0.454 545…) as a fraction in its simplest form.", 2, "⟦5/11⟧", ["⟦x = 0.4545…⟧, ⟦100x = 45.4545…⟧", "⟦99x = 45⟧, ⟦x = 45/99 = 5/11⟧."]),
    part("b", "Write 0.16̇ (0.166 66…) as a fraction in its simplest form.", 2, "⟦1/6⟧", ["⟦100x = 16.666…⟧, ⟦10x = 1.666…⟧", "⟦90x = 15⟧, ⟦x = 15/90 = 1/6⟧."]),
  ]),
  q("paper1-drill", "number", "6", "medium", false, undefined, [
    part("a", "Find the value of ⟦27^(2/3)⟧.", 1, "9", ["Cube root of 27 = 3, then ⟦3² = 9⟧."]),
    part("b", "Find the value of ⟦16^(−1/2)⟧.", 1, "⟦1/4⟧", ["⟦√16 = 4⟧, the negative power flips it."]),
    part("c", "Simplify ⟦(2x³)⁴⟧.", 2, "⟦16x¹²⟧", ["⟦2⁴ = 16⟧ and ⟦(x³)⁴ = x¹²⟧."]),
  ]),
  q("paper1-drill", "number", "7", "medium", false, undefined, [
    part("a", "Write 360 as a product of its prime factors.", 2, "⟦2³ × 3² × 5⟧", ["⟦360 = 8 × 45 = 2³ × 3² × 5⟧."]),
    part("b", "Find the HCF of 360 and 84.", 1, "12", ["⟦84 = 2² × 3 × 7⟧. Shared: ⟦2² × 3 = 12⟧."]),
    part("c", "Find the LCM of 360 and 84.", 1, "2520", ["Highest powers of every prime: ⟦2³ × 3² × 5 × 7 = 2520⟧."]),
  ]),
  q("paper1-drill", "number", "8", "medium", false, undefined, [
    part("a", "Write ⟦2.6 × 10⁴⟧ as an ordinary number.", 1, "26 000", []),
    part("b", "Work out ⟦(4 × 10³)²⟧. Give your answer in standard form.", 2, "⟦1.6 × 10⁷⟧", ["⟦16 × 10⁶ = 1.6 × 10⁷⟧."]),
    part("c", "Work out ⟦(3 × 10⁵) + (4 × 10⁴)⟧. Give your answer in standard form.", 2, "⟦3.4 × 10⁵⟧", ["⟦300 000 + 40 000 = 340 000⟧."]),
  ]),
  q("paper1-drill", "number", "9", "easy", false, undefined, [
    part("a", "Write the ratio 60 : 150 : 240 in its simplest form.", 2, "2 : 5 : 8", ["Divide every part by 30."]),
    part("b", "Omar buys a toy for $8.00 and sells it for $6.80. Calculate his percentage loss.", 2, "15%", ["Loss = $1.20.", "⟦1.20 ÷ 8 × 100 = 15%⟧."]),
    part("c", "A metal block has mass 3 kg and volume 400 cm³. Find its density in g/cm³.", 2, "7.5 g/cm³", ["⟦3 kg = 3000 g⟧.", "⟦3000 ÷ 400 = 7.5⟧."]),
    part("d", "Convert 0.25 m² into cm².", 1, "2500 cm²", ["⟦1 m² = 10 000 cm²⟧."]),
  ]),
  q("paper1-drill", "probability", "10", "easy", false, "A spinner is spun 80 times and lands on 3 twenty times.", [
    part("a", "Write down the relative frequency of landing on 3.", 1, "⟦1/4⟧", ["⟦20/80⟧."]),
    part("b", "The spinner is spun 600 times. How many times would you expect it to land on 3?", 1, "150", ["⟦600 × 1/4⟧."]),
  ]),
  q("paper1-drill", "probability", "11", "medium", false, "A bag has 5 red and 3 blue counters. Two are taken without replacement.", [
    part("a", "Find the probability that both are blue.", 2, "⟦3/28⟧", ["⟦3/8 × 2/7 = 6/56 = 3/28⟧."]),
    part("b", "Find the probability that one of each colour is taken.", 3, "⟦15/28⟧", ["RB: ⟦5/8 × 3/7 = 15/56⟧. BR: ⟦3/8 × 5/7 = 15/56⟧.", "Add: ⟦30/56 = 15/28⟧."]),
  ]),
  q("paper1-drill", "coordinate-geometry", "12", "medium", false, "Line P has equation ⟦3x + 2y = 12⟧. Line Q has equation ⟦y = x + 1⟧.", [
    part("a", "Find the gradient of line P.", 1, "⟦−3/2⟧", ["⟦2y = −3x + 12⟧, ⟦y = −1.5x + 6⟧."]),
    part("b", "Find where line P crosses the x-axis.", 1, "(4, 0)", ["⟦y = 0⟧: ⟦3x = 12⟧."]),
    part("c", "Find the point of intersection of P and Q.", 2, "(2, 3)", ["⟦3x + 2(x + 1) = 12⟧, ⟦5x = 10⟧, ⟦x = 2⟧, ⟦y = 3⟧."]),
  ]),
  q("paper1-drill", "algebra", "13", "medium", false, "⟦f(x) = 4x − 3⟧, ⟦g(x) = x² + 2⟧.", [
    part("a", "Find ⟦f(5)⟧.", 1, "17", []),
    part("b", "Find fg(2).", 2, "21", ["⟦g(2) = 6⟧, ⟦f(6) = 21⟧. Do g first."]),
    part("c", "Find gf(x) in the form ⟦ax² + bx + c⟧.", 2, "⟦16x² − 24x + 11⟧", ["⟦(4x − 3)² + 2 = 16x² − 24x + 9 + 2⟧."]),
    part("d", "Find ⟦f⁻¹(x)⟧.", 2, "⟦(x + 3)/4⟧", ["⟦y = 4x − 3 → x = (y + 3)/4⟧."]),
  ]),
  q("paper1-drill", "algebra", "14", "hard", false, undefined, [
    part("a", "Write ⟦3/(x + 2) − 2/(x − 1)⟧ as a single fraction in its simplest form.", 3, "⟦(x − 7)/((x + 2)(x − 1))⟧", ["Top: ⟦3(x − 1) − 2(x + 2) = 3x − 3 − 2x − 4 = x − 7⟧."]),
    part("b", "Write ⟦x² − 10x + 18⟧ in the form ⟦(x − a)² − b⟧.", 2, "⟦(x − 5)² − 7⟧", ["⟦(x − 5)² = x² − 10x + 25⟧. ⟦18 − 25 = −7⟧."]),
    part("c", "Write down the coordinates of the turning point of ⟦y = x² − 10x + 18⟧.", 1, "⟦(5, −7)⟧", []),
  ]),
  q("paper1-drill", "number", "15", "hard", false, undefined, [
    part("a", "Simplify ⟦√75 − √12⟧.", 2, "⟦3√3⟧", ["⟦5√3 − 2√3⟧."]),
    part("b", "Rationalise the denominator of ⟦10/√5⟧.", 2, "⟦2√5⟧", ["⟦10√5/5⟧."]),
    part("c", "Rationalise the denominator of ⟦4/(3 − √5)⟧ and simplify.", 3, "⟦3 + √5⟧", ["× ⟦(3 + √5)⟧: bottom ⟦9 − 5 = 4⟧.", "⟦4(3 + √5)/4 = 3 + √5⟧."]),
  ]),
  q("paper1-drill", "algebra", "16", "easy", false, "The sequence 7, 11, 15, 19, …", [
    part("a", "Find the nth term.", 2, "⟦4n + 3⟧", ["Difference 4; ⟦7 − 4 = 3⟧."]),
    part("b", "The kth term is 103. Find k.", 1, "25", ["⟦4k + 3 = 103⟧."]),
  ]),
  q("paper1-drill", "number", "17", "medium", false, undefined, [
    part("a", "Ella's height is 180 cm to the nearest 10 cm. Rafael's is 152 cm to the nearest cm. Find the upper bound of the difference in their heights.", 2, "33.5 cm", ["Largest Ella 185, smallest Rafael 151.5.", "⟦185 − 151.5 = 33.5⟧."]),
    part("b", "A rectangle is 40 cm by 25 cm, both to the nearest cm. Find the upper bound of its area.", 2, "1032.75 cm²", ["⟦40.5 × 25.5 = 1032.75⟧."]),
  ]),
  q("paper1-drill", "algebra", "18", "medium", false, "y is inversely proportional to ⟦(x + 2)²⟧. When ⟦x = 2⟧, ⟦y = 5⟧.", [
    part("", "Find y when ⟦x = 6⟧.", 3, "⟦5/4⟧", ["⟦y = k/(x + 2)²⟧: ⟦5 = k/16⟧, ⟦k = 80⟧.", "⟦x = 6⟧: ⟦80/64 = 5/4⟧."]),
  ]),
  q("paper1-drill", "algebra", "19", "medium", false, "A car speeds up from rest to 12 m/s in 30 s, keeps that speed for 60 s, then slows to rest in 30 s.", [
    part("a", "Calculate the acceleration for the first 30 s.", 1, "0.4 m/s²", ["⟦12 ÷ 30⟧."]),
    part("b", "Calculate the average speed for the whole journey.", 3, "9 m/s", ["Distance = area: ⟦½×30×12 + 60×12 + ½×30×12 = 180 + 720 + 180 = 1080⟧ m.", "Time 120 s. ⟦1080 ÷ 120 = 9⟧."]),
  ]),
  q("paper1-drill", "geometry", "20", "easy", false, undefined, [
    part("a", "A regular polygon has interior angle 156°. Find the number of sides.", 2, "15", ["Exterior = 24°. ⟦360 ÷ 24 = 15⟧."]),
    part("b", "The bearing of A from B is 162°. Find the bearing of B from A.", 1, "342°", ["⟦162 + 180⟧."]),
  ]),
  q("paper1-drill", "vectors-transformations", "21", "easy", false, "⟦p = (3, −1)⟧ and ⟦q = (−2, 5)⟧ as column vectors.", [
    part("a", "Find 2p + q.", 1, "(4, 3)", ["⟦(6 − 2, −2 + 5)⟧."]),
    part("b", "Find |2p + q|.", 1, "5", ["⟦√(16 + 9)⟧."]),
  ]),
  q("paper1-drill", "statistics", "22", "medium", false, undefined, [
    part("", "The range, mode, median and mean of five positive integers are all 8. Find one possible set of the five integers.", 3, "e.g. 4, 8, 8, 8, 12", ["Median 8 and mode 8: put 8 in the middle more than once.", "Sum must be ⟦5 × 8 = 40⟧; range 8: smallest a, largest a + 8.", "⟦a + 8 + 8 + 8 + a + 8 = 40 → a = 4⟧."]),
  ]),
  q("paper1-drill", "number", "23", "easy", false, undefined, [
    part("", "$400 is invested at 3% per year simple interest. Find the total value after 4 years.", 2, "$448", ["Interest = ⟦400 × 0.03 × 4 = 48⟧."]),
  ]),

  // ───────────────────────────── Algebra drill (original) ─────────────────────────────
  q("algebra-drill", "algebra", "1", "hard", false, undefined, [
    part("", "Make x the subject of ⟦y = (3x + a)/(x − 2)⟧.", 4, "⟦x = (a + 2y)/(y − 3)⟧", ["⟦yx − 2y = 3x + a⟧.", "⟦yx − 3x = a + 2y⟧.", "⟦x(y − 3) = a + 2y⟧."]),
  ]),
  q("algebra-drill", "algebra", "2", "medium", false, "A rectangle is ⟦(x + 3)⟧ cm by ⟦(x − 1)⟧ cm. Its area is 45 cm².", [
    part("a", "Show that ⟦x² + 2x − 48 = 0⟧.", 2, "Shown", ["⟦(x + 3)(x − 1) = x² + 2x − 3 = 45⟧."]),
    part("b", "Solve by factorisation.", 3, "⟦x = 6⟧ or ⟦x = −8⟧", ["⟦(x + 8)(x − 6) = 0⟧."]),
    part("c", "Work out the perimeter of the rectangle.", 2, "28 cm", ["⟦x = 6⟧ (a length can't be negative): 9 by 5.", "⟦2(9 + 5) = 28⟧."]),
  ]),
  q("algebra-drill", "algebra", "3", "medium", false, "Factorise completely.", [
    part("a", "⟦6x²y − 9xy²⟧", 2, "⟦3xy(2x − 3y)⟧", []),
    part("b", "⟦2x² + 7x − 15⟧", 2, "⟦(2x − 3)(x + 5)⟧", ["Check: ⟦2x² + 10x − 3x − 15⟧."]),
    part("c", "⟦9a² − 25b²⟧", 1, "⟦(3a − 5b)(3a + 5b)⟧", ["Difference of two squares."]),
    part("d", "⟦3x² − 48⟧", 2, "⟦3(x − 4)(x + 4)⟧", ["Take out 3 first: ⟦3(x² − 16)⟧."]),
  ]),
  q("algebra-drill", "algebra", "4", "medium", false, undefined, [
    part("a", "Expand and simplify ⟦(x + 4)(x − 3)(2x + 1)⟧.", 3, "⟦2x³ + 3x² − 23x − 12⟧", ["⟦(x² + x − 12)(2x + 1) = 2x³ + x² + 2x² + x − 24x − 12⟧."]),
    part("b", "⟦x² + 8x + a = (x + b)² − 5⟧. Find a and b.", 2, "⟦b = 4⟧, a = 11", ["⟦(x + 4)² − 5 = x² + 8x + 16 − 5⟧."]),
  ]),
  q("algebra-drill", "algebra", "5", "medium", false, undefined, [
    part("a", "Write ⟦(x + 1)/3 − (x − 2)/4⟧ as a single fraction.", 3, "⟦(x + 10)/12⟧", ["⟦(4(x + 1) − 3(x − 2))/12 = (4x + 4 − 3x + 6)/12⟧."]),
    part("b", "Simplify ⟦(x² − 9)/(x² + x − 6)⟧.", 3, "⟦(x − 3)/(x − 2)⟧", ["⟦(x − 3)(x + 3) / ((x + 3)(x − 2))⟧."]),
  ]),
  q("algebra-drill", "algebra", "6", "hard", true, undefined, [
    part("", "Solve ⟦5/(x + 1) + 2/(x − 2) = 3⟧. Give your answers correct to 2 decimal places.", 5, "⟦x = 3.12⟧ or ⟦x = 0.21⟧", ["⟦5(x − 2) + 2(x + 1) = 3(x + 1)(x − 2)⟧.", "⟦7x − 8 = 3x² − 3x − 6 → 3x² − 10x + 2 = 0⟧.", "⟦x = (10 ± √76)/6⟧."]),
  ]),
  q("algebra-drill", "algebra", "7", "medium", false, "Solve the simultaneous equations.", [
    part("a", "⟦3x + 2y = 16⟧ and ⟦5x − 2y = 8⟧", 3, "⟦x = 3⟧, ⟦y = 3.5⟧", ["Add: ⟦8x = 24⟧."]),
    part("b", "⟦y = x + 1⟧ and ⟦x² + y² = 25⟧", 5, "⟦x = 3⟧, ⟦y = 4⟧ or ⟦x = −4⟧, ⟦y = −3⟧", ["⟦x² + (x + 1)² = 25 → 2x² + 2x − 24 = 0 → x² + x − 12 = 0⟧.", "⟦(x + 4)(x − 3) = 0⟧."]),
  ]),
  q("algebra-drill", "algebra", "8", "easy", false, undefined, [
    part("", "Find all the integers n that satisfy ⟦3 < 2n − 1 ≤ 11⟧.", 2, "3, 4, 5, 6", ["Add 1: ⟦4 < 2n ≤ 12⟧. Halve: ⟦2 < n ≤ 6⟧."]),
  ]),
  q("algebra-drill", "algebra", "9", "hard", false, undefined, [
    part("a", "Find the nth term of 5, 11, 19, 29, 41, …", 3, "⟦n² + 3n + 1⟧", ["Second difference ⟦2 → n²⟧.", "Subtract ⟦n²⟧: 4, 7, 10, 13, ⟦16 → 3n + 1⟧."]),
    part("b", "The nth term of a sequence is an² + b. The first two terms are 5 and 14. Find a and b.", 3, "a = 3, ⟦b = 2⟧", ["⟦a + b = 5⟧, ⟦4a + b = 14 → 3a = 9⟧."]),
  ]),
  q("algebra-drill", "coordinate-geometry", "10", "medium", false, "P is ⟦(−2, 7)⟧ and Q is (6, 1).", [
    part("a", "Calculate the length PQ.", 2, "10", ["⟦√(8² + 6²)⟧."]),
    part("b", "Find the equation of the line parallel to PQ through ⟦(4, −1)⟧.", 3, "⟦y = −3/4⟧ x + 2", ["Gradient ⟦−6/8 = −3/4⟧. ⟦−1 = −3 + c⟧."]),
    part("c", "Find the equation of the perpendicular bisector of PQ.", 4, "⟦y = 4/3⟧ ⟦x + 4/3⟧", ["Midpoint (2, 4). Perpendicular gradient ⟦4/3⟧.", "⟦4 = 8/3 + c → c = 4/3⟧."]),
  ]),

  // ───────────────────────────── Trigonometry drill (original, calculator) ─────────────────────────────
  q("trig-drill", "trigonometry", "1", "easy", true, undefined, [
    part("a", "A rectangle is 15 cm by w cm. Its diagonal is 21 cm. Find w.", 3, "14.7", ["⟦w² = 21² − 15² = 216⟧.", "⟦w = √216 = 14.69…⟧"]),
    part("b", "A 6.5 m ladder leans on a wall with its foot 2.1 m from the wall. How high up the wall does it reach?", 2, "6.15 m", ["⟦√(6.5² − 2.1²) = √37.84⟧."]),
  ]),
  q("trig-drill", "trigonometry", "2", "easy", true, "Right-angled triangles.", [
    part("a", "The hypotenuse is 12 cm and one angle is 38°. Find the side opposite 38°.", 2, "7.39 cm", ["⟦12 sin 38°⟧."]),
    part("b", "The sides next to the right angle are 9 cm and 14 cm. Find the angle opposite the 9 cm side.", 2, "32.7°", ["⟦tan⁻¹(9/14)⟧."]),
    part("c", "The side adjacent to a 41° angle is 18.2 cm. Show that the opposite side x is 15.8 cm to 3 s.f.", 3, "⟦x = 18.2 tan 41° = 15.82… = 15.8⟧", ["Write the unrounded value (15.82…) before rounding, or you lose the mark."]),
  ]),
  q("trig-drill", "trigonometry", "3", "medium", true, "Triangle ABC has angle A = 48°, angle ⟦B = 67°⟧ and ⟦BC = 11⟧ cm.", [
    part("", "Calculate AC.", 3, "13.6 cm", ["Sine rule: ⟦AC/sin 67° = 11/sin 48°⟧.", "⟦AC = 11 sin 67°/sin 48° = 13.62…⟧"]),
  ]),
  q("trig-drill", "trigonometry", "4", "medium", true, undefined, [
    part("a", "Two sides of a triangle are 8 cm and 11 cm with 52° between them. Find the third side.", 3, "8.75 cm", ["⟦c² = 64 + 121 − 176 cos 52° = 76.64…⟧"]),
    part("b", "A triangle has sides 7, 9 and 12 cm. Find the largest angle.", 3, "96.4°", ["⟦cos C = (49 + 81 − 144)/(2 × 7 × 9) = −14/126⟧."]),
    part("c", "Find the area of a triangle with sides 9 cm and 13 cm and 40° between them.", 2, "37.6 cm²", ["⟦½ × 9 × 13 × sin 40°⟧."]),
  ]),
  q("trig-drill", "trigonometry", "5", "hard", true, "In triangle PQR, ⟦PR = 10⟧ cm, ⟦PQ = 8⟧ cm and angle ⟦PRQ = 40°⟧.", [
    part("", "Work out the two possible values of angle PQR.", 4, "53.5° or 126.5°", ["⟦sin Q / 10 = sin 40°/8 → sin Q = 0.8034…⟧", "⟦Q = 53.46°⟧ or ⟦180 − 53.46 = 126.54°⟧. Both fit, since ⟦40 + 126.5 < 180⟧."]),
  ]),
  q("trig-drill", "trigonometry", "6", "medium", true, undefined, [
    part("a", "From a point 40 m from the base of a tower, the angle of elevation of the top is 28°. Find the height.", 2, "21.3 m", ["⟦40 tan 28°⟧."]),
    part("b", "A cuboid ABCDEFGH is 8 cm by 6 cm by 5 cm. Find the length of the diagonal AG.", 2, "11.2 cm", ["⟦√(8² + 6² + 5²) = √125⟧."]),
    part("c", "Find the angle between AG and the base.", 2, "26.6°", ["⟦sin⁻¹(5/√125)⟧."]),
  ]),

  // ───────────────────────────── Venn & statistics drill (original) ─────────────────────────────
  q("venn-stats-drill", "set-language", "1", "easy", false, "In a class of 40 students, 25 play football (F), 19 play basketball (B) and 6 play neither.", [
    part("a", "Find the number in each region.", 2, "F only 15, both 10, B only 9, neither 6", ["⟦25 + 19 + 6 − 40 = 10⟧ play both."]),
    part("b", "Use set notation for the region containing 34 students.", 1, "F ∪ B", ["⟦15 + 10 + 9 = 34⟧."]),
    part("c", "A student is picked at random. Find P(football but not basketball).", 1, "⟦3/8⟧", ["⟦15/40⟧."]),
  ]),
  q("venn-stats-drill", "set-language", "2", "medium", false, "ξ = {x : x is an integer, ⟦1 ≤ x ≤ 15⟧}. A = {multiples of 4}, B = {factors of 24}.", [
    part("a", "List A and B.", 2, "A = {4, 8, 12}, B = {1, 2, 3, 4, 6, 8, 12}", []),
    part("b", "x ∈ (A ∪ B)′. Find the smallest value of x.", 1, "5", ["⟦A ∪ B = B⟧ here. Smallest number not in it is 5."]),
    part("c", "Find ⟦n(A ∩ B′)⟧.", 1, "0", ["Every element of A is in B."]),
  ]),
  q("venn-stats-drill", "set-language", "3", "hard", false, "A club has 40 members. 20 run (R), 22 cycle (C), 15 swim (S). 4 cycle and swim but do not run, 7 run and cycle but do not swim, 3 run and swim but do not cycle, 5 run only.", [
    part("a", "Find how many do all three.", 2, "5", ["Start with R: ⟦5 + 7 + 3 + x = 20⟧, ⟦x = 5⟧."]),
    part("b", "Find how many do none of the three.", 2, "7", ["C only = ⟦22 − 7 − 5 − 4 = 6⟧. S only = ⟦15 − 3 − 5 − 4 = 3⟧.", "In the circles: ⟦5 + 7 + 3 + 5 + 6 + 4 + 3 = 33⟧. ⟦40 − 33 = 7⟧."]),
    part("c", "Find ⟦n(C ∩ S ∩ R′)⟧.", 1, "4", []),
  ]),
  q("venn-stats-drill", "statistics", "4", "medium", true, "Heights h cm of 40 plants: ⟦0 < h ≤ 10⟧: 8, ⟦10 < h ≤ 20⟧: 14, ⟦20 < h ≤ 40⟧: 12, ⟦40 < h ≤ 60⟧: 6.", [
    part("a", "Calculate an estimate of the mean height.", 4, "22.75 cm", ["Midpoints 5, 15, 30, 50.", "⟦Σfx = 40 + 210 + 360 + 300 = 910⟧. ⟦910 ÷ 40⟧."]),
    part("b", "Find the frequency density of each bar for a histogram.", 3, "0.8, 1.4, 0.6, 0.3", ["Frequency ÷ class width: ⟦8/10⟧, ⟦14/10⟧, ⟦12/20⟧, ⟦6/20⟧."]),
    part("c", "On another histogram, the bar for ⟦20 < t ≤ 35⟧ has frequency density 2.4. Find its frequency.", 1, "36", ["⟦2.4 × 15⟧."]),
  ]),
  q("venn-stats-drill", "statistics", "5", "medium", true, "Cumulative frequencies for the times (minutes) of 200 students: ≤10: 12, ≤20: 45, ≤30: 110, ≤40: 168, ≤50: 192, ≤60: 200.", [
    part("a", "Estimate the median.", 2, "about 28.5 minutes (28–29)", ["100th student: between 20 (45) and 30 (110).", "⟦20 + 10 × 55/65 = 28.46⟧. Reading from a graph gives about the same."]),
    part("b", "How many students took more than 40 minutes?", 1, "32", ["⟦200 − 168⟧."]),
  ]),
  q("venn-stats-drill", "statistics", "6", "easy", false, undefined, [
    part("a", "In a pie chart for 72 students, 20 chose swimming. Find the angle.", 2, "100°", ["⟦360 ÷ 72 = 5°⟧ each. ⟦20 × 5⟧."]),
    part("b", "Data: 5, 9, 7, 31, 3, 3, 2, 8, 3, 9. Find the mode, median and mean.", 4, "mode 3, median 6, mean 8", ["Ordered: 2, 3, 3, 3, 5, 7, 8, 9, 9, 31.", "Median = ⟦(5 + 7)/2 = 6⟧. Mean = ⟦80/10 = 8⟧. The outlier 31 pulls the mean above the median."]),
  ]),
];
