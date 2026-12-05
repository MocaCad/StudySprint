import { diagram, example, formula, interactive, mistake, points, table, text, tip, type RevisionNote } from "./types";

/** Cambridge O Level Mathematics (Syllabus D) 4024, 2025–2027. One note per syllabus subtopic (some closely linked ones combined). */
const m = (id: string, topicId: string, ref: string, title: string, summary: string, blocks: RevisionNote["blocks"]): RevisionNote => ({
  id: `maths-${id}`, subjectId: "maths", topicId, ref, title, summary, blocks,
});

export const mathsNotes: RevisionNote[] = [
  // ───────────────────────────── 1 Number ─────────────────────────────
  m("types-of-number", "number", "1.1", "Types of number, HCF and LCM", "Primes, factors, multiples, prime factorisation, HCF, LCM, rational and irrational numbers, reciprocals.", [
    points([
      "**Natural numbers**: 1, 2, 3, … (some textbooks also count 0). **Integers**: …, ⟦−2⟧, ⟦−1⟧, 0, 1, 2, …",
      "**Prime number**: exactly two factors, 1 and itself. 1 is NOT prime. 2 is the only even prime.",
      "Primes to 100: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97.",
      "**Square numbers**: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225. **Cube numbers**: 1, 8, 27, 64, 125, 1000.",
      "**Rational**: can be written as a fraction ⟦a/b⟧ of integers (includes terminating and recurring decimals, e.g. 0.3̇ = ⟦1/3⟧). **Irrational**: cannot, e.g. ⟦√2⟧, ⟦√40⟧, π.",
      "**Reciprocal** of x is ⟦1/x⟧. Reciprocal of 0.4 = ⟦1 ÷ 0.4 = 2.5⟧; reciprocal of ⟦3/5⟧ is ⟦5/3⟧.",
      "**Real numbers**: every rational and irrational number together. Every natural number is an integer, every integer is rational, every rational is real.",
    ], "Key words"),
    table(["Number", "Natural", "Integer", "Rational", "Irrational"], [
      ["7", "✓", "✓", "✓", ""], ["⟦−3⟧", "", "✓", "✓", ""], ["0", "(some books)", "✓", "✓", ""], ["⟦2/9⟧", "", "", "✓", ""], ["0.25", "", "", "✓", ""], ["⟦√49⟧", "✓", "✓", "✓", ""], ["⟦√50⟧", "", "", "", "✓"], ["π", "", "", "", "✓"],
    ], "Classify by testing each family"),
    points(["Six billion = 6 000 000 000 (a billion is a thousand million). 2.3 million = 2 300 000.", "10 007 in words: ten thousand and seven. 4 080 500: four million, eighty thousand, five hundred."], "Numbers in words and figures"),
    mistake("Calling ⟦√49⟧ irrational because it has a root sign. Work it out first: ⟦√49 = 7⟧, which is rational."),
    example("Write 72 as a product of its prime factors.", ["Divide by primes: ⟦72 ÷ 2 = 36⟧, ⟦÷ 2 = 18⟧, ⟦÷ 2 = 9⟧, ⟦÷ 3 = 3⟧, ⟦÷ 3 = 1⟧.", "Collect them: ⟦2 × 2 × 2 × 3 × 3⟧."], "⟦72 = 2³ × 3²⟧"),
    example("Find the HCF and LCM of 72 and 120.", [
      "⟦72 = 2³ × 3²⟧ and ⟦120 = 2³ × 3 × 5⟧.",
      "HCF: primes in **both**, lowest power → ⟦2³ × 3 = 24⟧.",
      "LCM: **every** prime, highest power → ⟦2³ × 3² × 5 = 360⟧.",
      "Check: ⟦HCF × LCM = 24 × 360 = 8640 = 72 × 120⟧ ✓",
    ], "⟦HCF = 24⟧, ⟦LCM = 360⟧"),
    tip("‘Next time two events happen together’ questions (buses every 30 min, trains every 45 min) are LCM questions: ⟦LCM(30, 45) = 90⟧ minutes later."),
    tip("Useful shortcut: HCF × LCM = product of the two numbers. If ⟦HCF = 12⟧, ⟦LCM = 360⟧ and one number is 72, the other is ⟦12 × 360 ÷ 72 = 60⟧."),
    mistake("Listing the prime factors but forgetting to write them as a product ⟦(2³ × 3²)⟧. The question says ‘product’, so use × signs or index form."),
  ]),
  m("hcf-lcm-types", "number", "1.1", "HCF and LCM: the six question types", "Prime factorisation by division, the Venn diagram method, and the six exam question types with the method for each.", [
    text("Every question type starts the same way: **break the numbers into primes first**."),
    table(["Divide by", "Number left"], [["2", "168"], ["2", "84"], ["2", "42"], ["3", "21"], ["7", "7"], ["", "1"]], "Prime factorisation by repeated division (the ‘ladder’)"),
    points(["Divide by the smallest prime that goes in, write the answer underneath, and keep going until you reach 1.", "Every number you divided by must be prime.", "So ⟦168 = 2 × 2 × 2 × 3 × 7 = 2³ × 3 × 7⟧."]),
    points(["**HCF** (highest common factor): the biggest number that divides into both numbers exactly. It uses only the primes the numbers SHARE.", "**LCM** (lowest common multiple): the smallest number that appears in both times tables. It uses EVERY prime from both numbers, counting shared ones once."], "What they mean"),
    example("Type 1: Find the HCF and LCM of 168 and 140.", ["⟦168 = 2 × 2 × 2 × 3 × 7⟧ and 140 = ⟦2 × 2 × 5 × 7⟧.", "Put the shared primes (2, 2, 7) in the middle of a Venn diagram, the rest of 168 (2, 3) on the left and the rest of 140 (5) on the right.", "HCF = the middle = ⟦2 × 2 × 7 = 28⟧.", "LCM = everything in the diagram = ⟦2 × 2 × 2 × 3 × 7 × 5 = 840⟧.", "Check: ⟦HCF × LCM = 28 × 840 = 23 520 = 168 × 140⟧ ✓"], "⟦HCF = 28⟧, ⟦LCM = 840⟧"),
    diagram({ kind: "venn", sets: ["168", "140"], regions: { A: "2, 3", AB: "2, 2, 7", B: "5" } }, "Prime factors of 168 and 140. Middle = HCF; everything = LCM"),
    mistake("Writing the LCM of 168 and 140 as 940. It is **840**: ⟦168 = 2³ × 3 × 7⟧ and ⟦140 = 2² × 5 × 7⟧, so ⟦LCM = 2³ × 3 × 5 × 7 = 840⟧. Always check with HCF × LCM = the two numbers multiplied: ⟦28 × 840 = 23 520 = 168 × 140⟧."),
    example("Type 2: Find the smallest integer n such that ⟦168n⟧ is a multiple of 140.", ["‘Is a multiple of 140’ means ⟦168n ÷ 140⟧ must be a whole number (like ⟦12 ÷ 4 = 3⟧, so 12 is a multiple of 4).", "Write both as primes: ⟦(2 × 2 × 2 × 3 × 7 × n) ÷ (2 × 2 × 5 × 7)⟧.", "Cancel the primes that appear top and bottom: 2, 2 and 7.", "Whatever is LEFT on the bottom must be supplied by n: only 5 is left."], "⟦n = 5⟧ ⟦(168 × 5 = 840 = 140 × 6)⟧"),
    example("Type 2 again: Find the smallest n such that ⟦140n⟧ is a multiple of 168.", ["⟦(2 × 2 × 5 × 7 × n) ÷ (2 × 2 × 2 × 3 × 7)⟧.", "Cancel 2, 2 and 7. Left on the bottom: ⟦2 × 3⟧."], "⟦n = 6⟧"),
    example("Type 3: Find the smallest integer k such that ⟦168k⟧ is a perfect square.", ["A perfect square has every prime in **pairs** (‘twins’): ⟦36 = (2 × 2) × (3 × 3)⟧.", "⟦168k = (2 × 2) × 2 × 3 × 7 × k⟧. One pair of 2s is done; 2, 3 and 7 are on their own.", "k must give each lonely prime its twin: ⟦k = 2 × 3 × 7 = 42⟧.", "Check: ⟦168 × 42 = 7056 = 84²⟧."], "⟦k = 42⟧"),
    example("Type 4: Find the smallest integer k such that ⟦168k⟧ is a perfect cube.", ["Same idea, but every prime must come in **threes** (triplets): ⟦8 = 2 × 2 × 2⟧.", "⟦168 = (2 × 2 × 2) × 3 × 7⟧. The 2s are already a triplet.", "3 and 7 each need two more: ⟦k = 3 × 3 × 7 × 7 = 441⟧.", "Check: ⟦168 × 441 = 74 088 = 42³⟧."], "⟦k = 441⟧"),
    example("Type 5: The HCF of 96 and another number N is ⟦2³ × 3⟧. N is less than 96. Find the greatest value of N.", ["⟦96 = 2 × 2 × 2 × 2 × 2 × 3⟧.", "The HCF is the shared part, so N must contain ⟦2 × 2 × 2 × 3 = 24⟧.", "To make N bigger, multiply by primes, but do NOT add anything 96 could match: another 2 would make the HCF 48 (96 has spare 2s).", "Multiplying by 3 is safe (96 has only one 3): ⟦24 × 3 = 72⟧. The next safe choice, ⟦24 × 5 = 120⟧, is too big."], "⟦N = 72⟧"),
    example("Type 6: The LCM of ⟦A = 2² × 5² × 7⟧ and N is ⟦2² × 3 × 5³ × 7⟧. Find the smallest possible value of N.", ["The LCM takes the HIGHEST power of each prime from A or N.", "⟦2²⟧: A already has it, so N needs no 2s. 7: A has it, so N needs no 7.", "3: A has none, so N must have 3.", "⟦5³⟧: A only has ⟦5²⟧, so N must have ⟦5³⟧ (all three 5s; two would not be enough)."], "⟦N = 3 × 5³ = 375⟧"),
    tip("Quick guide: HCF → only shared primes (lowest powers). LCM → all primes (highest powers). ‘Multiple of’ → cancel and see what's left on the bottom. ‘Perfect square/cube’ → make pairs/triplets."),
  ]),
  m("sets", "set-language", "1.2", "Sets and Venn diagrams", "Set notation, Venn diagrams with two or three sets, complements, unions and intersections.", [
    table(["Symbol", "Meaning"], [
      ["⟦n(A)⟧", "number of elements in A"], ["∈ / ∉", "is / is not an element of"], ["A′", "complement: everything in ℰ not in A"],
      ["∅", "the empty set"], ["ℰ", "the universal set"], ["A ⊆ B", "A is a subset of B"], ["A ⊈ B", "A is not a subset of B"],
      ["A ∪ B", "union: in A or B (or both)"], ["A ∩ B", "intersection: in both A and B"],
    ], "Notation used in the exam"),
    table(["Set-builder notation", "Read it as", "Members"], [
      ["{x : x is a natural number}", "the set of all x such that x is a natural number", "1, 2, 3, …"],
      ["{x : ⟦2 ⩽ x < 6⟧, x is an integer}", "all integers x from 2 up to (not including) 6", "2, 3, 4, 5"],
      ["{x : ⟦a ⩽ x ⩽ b⟧}", "every number between a and b, ends included", "an interval on the number line"],
      ["{(x, y) : ⟦y = 2x + 1⟧}", "all points (x, y) that lie on the line ⟦y = 2x + 1⟧", "(0, 1), (1, 3), ⟦(−2, −3)⟧, …"],
      ["{a, b, c, …}", "a list of members", "a, b, c and the rest of the pattern"],
    ], "Set-builder notation: describing a set by a rule"),
    points(["The colon ‘:’ (some books use ‘|’) means ‘such that’. The rule after it decides who gets in.", "Read the conditions carefully: ⩽ includes the end value, < does not; ‘integer’ means whole numbers only.", "A point set like {(x, y) : ⟦y = mx + c⟧} is a LINE. If A and B are two lines, A ∩ B is the point where they cross; if they are parallel, A ∩ B = ∅."], "Using set-builder notation"),
    example("ℰ = {x : x is an integer, ⟦1 ⩽ x ⩽ 20⟧}, P = {x : x is prime}, Q = {x : ⟦x² < 30⟧}. List P ∩ Q.", ["Q means ⟦x² < 30⟧, so ⟦x = 1, 2, 3, 4, 5⟧ (⟦6² = 36⟧ is too big).", "P = {2, 3, 5, 7, 11, 13, 17, 19}.", "In both: 2, 3, 5."], "{2, 3, 5}"),
    example("A = {(x, y) : ⟦y = 2x + 1⟧} and B = {(x, y) : ⟦y = 7 − x⟧}. Find A ∩ B.", ["Both rules hold at the same point: ⟦2x + 1 = 7 − x⟧.", "⟦3x = 6⟧, ⟦x = 2⟧, ⟦y = 5⟧."], "A ∩ B = {(2, 5)}"),
    interactive("venn-explorer", "Shade any set expression"),
    example("120 students: 61 pass maths, 27 pass both, 19 pass neither. Find ⟦n(E)⟧, the number who pass English.", [
      "Fill the Venn diagram from the **middle** outwards: both = 27.",
      "Maths only = ⟦61 − 27 = 34⟧. Outside = 19.",
      "English only = ⟦120 − 34 − 27 − 19 = 40⟧.",
      "⟦n(E)⟧ = English only + both = ⟦40 + 27⟧.",
    ], "⟦n(E) = 67⟧"),
    example("ℰ = {integers 1 to 12}, A = {even numbers}, B = {multiples of 3}. Find ⟦n(A′ ∩ B′)⟧.", [
      "A ∪ B = {2, 3, 4, 6, 8, 9, 10, 12}.",
      "A′ ∩ B′ means in neither set, which is the complement of A ∪ B: {1, 5, 7, 11}.",
    ], "⟦n(A′ ∩ B′) = 4⟧"),
    tip("A′ ∩ B′ = (A ∪ B)′. Shade the region on a quick sketch before you count. It stops you mixing up ∪ and ∩."),
    mistake("Writing elements when the question asks for n( ) (a number), or a number when it asks you to list the set."),
  ]),
  m("powers-roots", "number", "1.3", "Powers and roots", "Squares to ⟦15²⟧, cubes of 1–5 and 10, square and cube roots.", [
    points(["Learn squares ⟦1²⟧ to ⟦15²⟧ (225) and their roots: ⟦√169 = 13⟧, ⟦√196 = 14⟧.", "Learn the cubes ⟦1³ = 1⟧, ⟦2³ = 8⟧, ⟦3³ = 27⟧, ⟦4³ = 64⟧, ⟦5³ = 125⟧ and ⟦10³ = 1000⟧, and their cube roots, e.g. ⟦∛125 = 5⟧."]),
    example("Work out ⟦5² × ∛8⟧.", ["⟦5² = 25⟧ and ⟦∛8 = 2⟧."], "50"),
    tip("Paper 1 is non-calculator, so these must be instant recall."),
  ]),
  m("fractions-decimals", "number", "1.4", "Fractions, decimals, percentages and recurring decimals", "Equivalence, simplest form, converting recurring decimals to fractions.", [
    points(["Always give fractions in their **simplest form**.", "Dot notation: 0.17̇ = 0.1777…, 0.1̇23̇ = 0.123123…, 0.12̇3̇ = 0.12323…", "To convert a percentage to a ⟦decimal ÷ 100⟧: 61% = 0.61."]),
    example("Write 0.3̇6̇ (0.363636…) as a fraction in its simplest form.", ["Let ⟦x = 0.363636…⟧", "Two digits recur, so multiply by 100: ⟦100x = 36.363636…⟧", "Subtract: ⟦99x = 36⟧, so ⟦x = 36/99⟧."], "⟦4/11⟧"),
    example("Write 0.17̇ (0.1777…) as a fraction.", ["⟦x = 0.1777…⟧", "⟦10x = 1.777…⟧ and ⟦100x = 17.777…⟧", "⟦100x − 10x⟧: ⟦90x = 16⟧, so ⟦x = 16/90⟧."], "⟦8/45⟧"),
    tip("Multiply by ⟦10ⁿ⟧ so the recurring parts line up, then subtract to cancel them. Show both lines and the subtraction to get the method mark."),
    mistake("Stopping at ⟦16/90⟧ and forgetting to simplify to ⟦8/45⟧."),
  ]),
  m("ordering-operations", "number", "1.5–1.6", "Ordering and the four operations", "Inequality symbols, order of operations, negatives, fractions and mixed numbers.", [
    points(["Symbols: = ≠ > < ⩾ ⩽.", "To order mixed forms, convert everything to decimals: ⟦5/8 = 0.625⟧, 61% = 0.61, ⟦3/5 = 0.6⟧.", "Order of operations: Brackets, Indices, Division/Multiplication, Addition/Subtraction (BIDMAS).", "Negative × negative = positive; negative × positive = negative."]),
    example("Work out ⟦2⅓ − 1¾ × 2/3⟧.", ["Multiplication first: ⟦1¾ × 2/3 = 7/4 × 2/3 = 14/12 = 7/6⟧.", "⟦2⅓ = 7/3 = 14/6⟧.", "⟦14/6 − 7/6 = 7/6⟧."], "⟦1⅙⟧"),
    example("Work out ⟦2⅓ ÷ 1¾⟧.", ["Change to improper fractions: ⟦7/3 ÷ 7/4⟧.", "Flip the second and multiply: ⟦7/3 × 4/7 = 4/3⟧."], "⟦1⅓⟧"),
    example("Work out ⟦(−2)³ − 3 × (−4) + 12 ÷ (−3)⟧.", ["⟦(−2)³ = −8⟧; ⟦3 × (−4) = −12⟧; ⟦12 ÷ (−3) = −4⟧.", "⟦−8 − (−12) + (−4) = −8 + 12 − 4⟧."], "0"),
    mistake("Working left to right and doing ⟦2⅓ − 1¾⟧ first. Multiplication comes before subtraction."),
  ]),
  m("indices-1", "number", "1.7", "Indices I", "Positive, zero, negative and fractional indices, and the rules of indices.", [
    formula(["⟦aᵐ × aⁿ = aᵐ⁺ⁿ⟧", "⟦aᵐ ÷ aⁿ = aᵐ⁻ⁿ⟧", "⟦(aᵐ)ⁿ = aᵐⁿ⟧", "⟦a⁰ = 1⟧", "⟦a⁻ⁿ = 1/aⁿ⟧", "⟦a^(1/n) = ⁿ√a⟧", "⟦a^(m/n) = (ⁿ√a)ᵐ⟧"], { title: "Rules (not given in the exam)" }),
    example("Find the value of ⟦8^(−2/3)⟧.", ["Negative → reciprocal: ⟦1 / 8^(2/3)⟧.", "Denominator 3 → cube root first: ⟦∛8 = 2⟧.", "Then the power 2: ⟦2² = 4⟧."], "⟦1/4⟧"),
    example("Work out ⟦(27/8)^(−2/3)⟧.", ["Flip for the negative: ⟦(8/27)^(2/3)⟧.", "Cube root top and bottom: ⟦2/3⟧.", "Square: ⟦4/9⟧."], "⟦4/9⟧"),
    example("Work out ⟦16^(3/4) + 81^(−1/2)⟧.", ["⟦16^(3/4) = (⁴√16)³ = 2³ = 8⟧.", "⟦81^(−1/2) = 1/√81 = 1/9⟧."], "⟦8 1/9⟧"),
    tip("With a fractional power, take the root (denominator) first. The numbers stay small, which matters on the non-calculator paper."),
    mistake("Treating a negative index as a negative number: ⟦7⁻² = 1/49⟧, not ⟦−49⟧."),
  ]),
  m("standard-form", "number", "1.8", "Standard form", "⟦A × 10ⁿ⟧ with ⟦1 ⩽ A < 10⟧; converting and calculating.", [
    points(["Standard form is ⟦A × 10ⁿ⟧ where **⟦1 ⩽ A < 10⟧** and n is an integer.", "Large numbers: positive n ⟦(2.8 × 10² = 280)⟧. Small numbers: negative n ⟦(0.000 3 = 3 × 10⁻⁴)⟧."]),
    example("Work out ⟦(3.2 × 10⁵) × (5 × 10⁻²)⟧. Give your answer in standard form.", ["Multiply the numbers: ⟦3.2 × 5 = 16⟧.", "Add the powers: ⟦10⁵ × 10⁻² = 10³ → 16 × 10³⟧.", "16 is not between 1 and 10, so ⟦16 = 1.6 × 10¹ → 1.6 × 10⁴⟧."], "⟦1.6 × 10⁴⟧"),
    example("Work out ⟦(6 × 10⁷) + (4 × 10⁶)⟧.", ["To add, make the powers the same: ⟦6 × 10⁷ = 60 × 10⁶⟧.", "⟦60 × 10⁶ + 4 × 10⁶ = 64 × 10⁶⟧.", "⟦64 × 10⁶ = 6.4 × 10¹ × 10⁶ = 6.4 × 10⁷⟧."], "⟦6.4 × 10⁷⟧"),
    example("Work out ⟦(4.8 × 10⁻³) ÷ (1.2 × 10⁵)⟧.", ["⟦4.8 ÷ 1.2 = 4⟧.", "⟦10⁻³ ÷ 10⁵ = 10⁻⁸⟧."], "⟦4 × 10⁻⁸⟧"),
    mistake("Leaving answers like ⟦16 × 10³⟧ or ⟦64 × 10⁶⟧. They are not in standard form and lose the final mark. When the front number grows by one place, the power goes UP by one."),
    mistake("Adding powers when adding numbers: ⟦6 × 10⁷ + 4 × 10⁶⟧ is NOT ⟦10 × 10¹³⟧. Only multiplication adds the powers."),
  ]),
  m("estimation", "number", "1.9", "Estimation and rounding", "Decimal places, significant figures, estimating by rounding to 1 s.f.", [
    points(["Significant figures start at the first non-zero digit: 0.003 047 to 2 s.f. is 0.0030.", "Estimate by rounding **every** number to 1 significant figure, then calculate.", "Round final answers to a sensible accuracy (money to 2 d.p., 3 s.f. by default on Paper 2)."]),
    example("By rounding each number to 1 significant figure, estimate ⟦41.3 ÷ (9.79 × 0.765)⟧.", ["41.3 → 40, 9.79 → 10, 0.765 → 0.8.", "⟦40 ÷ (10 × 0.8) = 40 ÷ 8⟧."], "5"),
    example("Estimate ⟦(6.93 × 41.2) ÷ 0.0189⟧.", ["⟦7 × 40 ÷ 0.02 = 280 ÷ 0.02⟧.", "Dividing by 0.02 is the same as × 50."], "14 000"),
    mistake("Rounding to the nearest whole number instead of 1 s.f. (0.765 → 1 instead of 0.8). Write each rounded value down to get the method mark."),
  ]),
  m("bounds", "number", "1.10", "Limits of accuracy (bounds)", "Upper and lower bounds, and bounds of calculated results.", [
    points(["A value rounded to the nearest unit u lies within ⟦½u⟧ either side. 12 cm (nearest cm): ⟦11.5 ⩽ L < 12.5⟧.", "Nearest 10 km: ±5 km. 1 d.p.: ±0.05. Nearest 5 cm²: ±2.5 cm²."]),
    table(["To find the maximum of…", "use"], [["⟦a + b⟧", "⟦UB + UB⟧"], ["⟦a − b⟧", "⟦UB − LB⟧"], ["⟦a × b⟧", "⟦UB × UB⟧"], ["⟦a ÷ b⟧", "⟦UB ÷ LB⟧"]], "Choosing bounds"),
    example("A car travels 120 km (nearest 10 km) in 3 hours (nearest hour). Find the upper bound of its average speed.", ["Distance ⟦UB = 125⟧ km. Time ⟦LB = 2.5⟧ h.", "Max speed = biggest distance ÷ smallest time = ⟦125 ÷ 2.5⟧."], "50 km/h"),
    example("A rectangle is 12 cm by 7 cm, each to the nearest cm. Find the upper bound of its area.", ["UBs: 12.5 cm and 7.5 cm.", "⟦12.5 × 7.5 = 93.75⟧."], "93.75 cm²"),
    example("A triangle's base is 9 cm (nearest cm) and its area is 40 cm² (nearest 5 cm²). Find the upper bound of its height.", ["⟦h = 2A/b⟧, so ⟦max h = (2 × max A)/(min b)⟧.", "Max A = 42.5, min ⟦b = 8.5⟧.", "⟦h = 85 ÷ 8.5⟧."], "10 cm"),
    mistake("Using the upper bound for both parts of a division. To make a quotient as big as possible, divide by the SMALLEST value."),
  ]),
  m("ratio", "number", "1.11", "Ratio and proportion", "Simplifying, sharing in a ratio, recipes, map scales, best value.", [
    example("Share $360 in the ratio 2 : 3 : 4.", ["Total parts = 9. One part = ⟦360 ÷ 9 = $40⟧.", "⟦2 × 40⟧, ⟦3 × 40⟧, ⟦4 × 40⟧."], "$80, $120, $160"),
    example("A, B and C share money in the ratio 2 : 3 : 5. C gets $120 more than A. Find the total.", ["Difference ⟦C − A = 5 − 2 = 3⟧ parts = $120, so 1 part = $40.", "Total = 10 parts = $400."], "$400"),
    example("Map scale 1 : 50 000. Two towns are 6.4 cm apart on the map. Find the real distance in km.", ["⟦6.4 × 50 000 = 320 000 cm⟧.", "÷ 100 → 3200 m, ÷ 1000 → 3.2 km."], "3.2 km"),
    example("Increase 45 in the ratio 5 : 3.", ["'Increase in the ratio 5 : 3' means new : old = 5 : 3.", "New = ⟦45 × 5/3⟧."], "75"),
    example("8 pens cost $6.80. Find the cost of 11 pens.", ["Unitary method: 1 pen = ⟦6.80 ÷ 8 = $0.85⟧.", "⟦11 × 0.85⟧."], "$9.35"),
    example("6 workers take 15 days to build a wall. How long would 9 workers take?", ["Inverse proportion: total work = ⟦6 × 15 = 90⟧ worker-days.", "⟦90 ÷ 9⟧."], "10 days"),
    tip("Map areas scale by the SQUARE of the scale. 1 : 24 000 means ⟦1 cm = 0.24 km⟧, so ⟦1 cm² = 0.0576 km²⟧. A 32 cm² lake is ⟦32 × 0.0576 = 1.8432 km²⟧."),
  ]),
  m("rates", "number", "1.12", "Rates and average speed", "Speed, density, pressure, exchange and flow rates.", [
    formula(["⟦speed = distance/time⟧", "⟦density = mass/volume⟧ (formula given in the question)", "⟦pressure = force/area⟧ (given in the question)"], { title: "Speed–distance–time must be learned" }),
    example("A cyclist travels 45 km in 3 hours 45 minutes. Find the average speed.", ["⟦45 minutes = 45/60 = 0.75 hours⟧, so the time is 3.75 h.", "⟦45 ÷ 3.75⟧."], "12 km/h"),
    example("A car travels 60 km at 40 km/h, then 60 km at 60 km/h. Find the average speed for the whole journey.", ["Time 1 = ⟦60 ÷ 40 = 1.5 h⟧; time 2 = ⟦60 ÷ 60 = 1 h⟧.", "Average speed = total distance ÷ total time = ⟦120 ÷ 2.5⟧."], "48 km/h"),
    mistake("Writing 3 h 45 min as 3.45 h. Divide the minutes by 60: ⟦45 min = 0.75 h⟧, and ⟦36 min = 0.6 h⟧."),
    mistake("Averaging the two speeds ⟦((40 + 60) ÷ 2 = 50)⟧. Average speed is always total distance ÷ total time."),
  ]),
  m("percentages", "number", "1.13", "Percentages and interest", "Percentage change, reverse percentages, simple and compound interest.", [
    formula(["⟦Percentage change = (change/original) × 100⟧", "Simple interest: ⟦I = (P × r × n)/100⟧", "Compound: ⟦amount = P(1 + r/100)ⁿ⟧", "Depreciation: ⟦value = P(1 − r/100)ⁿ⟧"], { title: "Formulas are NOT given" }),
    example("Express 45 cm as a percentage of 2 m.", ["Same units first: ⟦2 m = 200 cm⟧.", "⟦45 ÷ 200 × 100⟧."], "22.5%"),
    example("A jacket is reduced by 15%. The sale price is $127.50. Find the original price.", ["Sale price = 85% of the original, so ⟦0.85 × original = 127.50⟧.", "Original = ⟦127.50 ÷ 0.85⟧."], "$150"),
    example("A car worth $12 000 loses 10% of its value each year. Find its value after 2 years.", ["Each year the value is multiplied by 0.9.", "⟦12 000 × 0.9² = 12 000 × 0.81⟧."], "$9720"),
    example("A price rises by 20%, then the new price falls by 20%. Find the overall change.", ["Multiplier: ⟦1.2 × 0.8 = 0.96⟧.", "0.96 means 96% of the original."], "4% decrease"),
    mistake("For compound change, taking 10% of the ORIGINAL every year (giving $9600). The second year's 10% is of $10 800, not $12 000. Use the multiplier."),
    mistake("Reverse percentages: taking 15% off $127.50. The 15% was of the original price, so divide by 0.85."),
  ]),
  m("finance", "number", "1.13, 1.16", "Profit, loss, discount, deposits and earnings", "Money problems: profit and loss, percentage profit, discounts, deposits and instalments, wages, overtime and commission.", [
    formula(["⟦Profit = selling price − cost price⟧ (a loss if negative)", "⟦Percentage profit = (profit/cost price) × 100⟧ — always divide by the COST price", "Sale price after ⟦d%⟧ discount = ⟦price × (1 − d/100)⟧", "⟦Pay = hours × hourly rate⟧; overtime at 'time and a half' = ⟦1.5⟧ × the normal rate"], { title: "Learn these (not given)" }),
    example("A shop buys a phone for $240 and sells it for $300. Find the percentage profit.", ["Profit = ⟦300 − 240 = $60⟧.", "⟦60 ÷ 240 × 100⟧ (divide by the COST price)."], "25%"),
    example("A trader sells a bike for $391 and makes a 15% profit. Find the cost price.", ["Selling price = 115% of cost, so cost ⟦× 1.15 = 391⟧.", "⟦391 ÷ 1.15⟧."], "$340"),
    example("A sofa costs $900 cash. On credit you pay a 20% deposit and then 12 monthly payments of $66. How much more is credit?", ["Deposit = ⟦0.2 × 900 = $180⟧.", "Credit total = ⟦180 + 12 × 66 = 180 + 792 = $972⟧.", "⟦972 − 900⟧."], "$72 more"),
    example("Aisha earns $14 per hour for 38 hours and time-and-a-half for 6 hours of overtime. Find her weekly pay.", ["Normal: ⟦38 × 14 = $532⟧.", "Overtime rate: ⟦1.5 × 14 = $21⟧; ⟦6 × 21 = $126⟧.", "⟦532 + 126⟧."], "$658"),
    example("A salesman earns $1500 a month plus 4% commission on sales. In March he sells $36 000 of goods. Find his pay.", ["Commission = ⟦0.04 × 36 000 = $1440⟧.", "⟦1500 + 1440⟧."], "$2940"),
    points(["**Gross pay** is before deductions; **net pay** (take-home) is after tax and other deductions.", "**Percentages over 100%**: 250% of 80 = ⟦2.5 × 80 = 200⟧. A 150% increase multiplies by 2.5.", "**Best buy**: find the price per unit (or units per $) for each option, then compare."], "Also know"),
    mistake("Working out percentage profit using the SELLING price. Profit and loss percentages are always out of the cost price unless the question says otherwise."),
  ]),
  m("calculator-time-money", "number", "1.14–1.16", "Using a calculator, time and money", "Calculator display, 24-hour clock, time zones, currency conversion.", [
    points(["Don't round in the middle of a calculation; round only the final answer.", "Calculator 4.8 in money means $4.80. 3.25 hours means 3 h 15 min ⟦(0.25 × 60)⟧.", "24-hour clock: 3.15 p.m. = 15 15. ⟦1 year = 365 days⟧."]),
    example("A flight leaves Lahore at 22 40 on Monday and takes 7 h 50 min. The destination is 5 hours behind Lahore. Find the local arrival time.", ["22 40 + 7 h 50 min = 06 30 on Tuesday (Lahore time).", "5 hours behind: 06 30 ⟦− 5 h = 01⟧ 30."], "01 30 on Tuesday"),
    example("Change 2400 SAR to PKR at ⟦1 SAR = 75 PKR⟧, with 4% commission taken from the PKR.", ["⟦2400 × 75 = 180 000 PKR⟧.", "Keep 96%: ⟦180 000 × 0.96⟧."], "172 800 PKR"),
    table(["Station", "Bus A", "Bus B"], [["City", "07 45", "09 20"], ["Market", "08 07", "09 42"], ["Airport", "08 51", "10 26"]], "Reading a timetable"),
    example("Using the timetable, how long does Bus A take from City to Airport? Give your answer in minutes.", ["07 45 → 08 45 is 60 min; 08 45 → 08 51 is 6 min."], "66 minutes"),
    points(["⟦60 s = 1 min⟧, ⟦60 min = 1 h⟧, ⟦24 h = 1 day⟧, ⟦7 days = 1 week⟧, ⟦365 days = 1 year⟧ (Cambridge uses 365).", "To change hours to h and min, multiply only the decimal part by 60: ⟦2.4 h = 2 h 24 min⟧."], "Time units"),
    tip("Time from 10.05 am to 1.02 pm: count up to 1.05 pm (3 h), then take off 3 min → 2 h 57 min."),
  ]),
  m("exponential", "number", "1.17", "Exponential growth and decay", "Repeated multiplication by the same factor.", [
    formula(["Growth: ⟦amount = start × multiplierⁿ⟧, with ⟦multiplier > 1⟧", "Decay: ⟦0 < multiplier < 1⟧"]),
    example("⟦V = 12 000 × 0.9ⁿ⟧. State the yearly percentage decrease.", ["The multiplier 0.9 means 90% is kept each year."], "10% per year"),
    example("500 bacteria double every 3 hours. How many after 12 hours?", ["⟦12 ÷ 3 = 4⟧ doublings.", "⟦500 × 2⁴ = 500 × 16⟧."], "8000"),
  ]),
  m("surds", "number", "1.18", "Surds", "Simplifying surds and rationalising denominators.", [
    formula(["⟦√(ab) = √a × √b⟧", "⟦√a × √a = a⟧", "⟦(a + √b)(a − √b) = a² − b⟧"]),
    example("Simplify ⟦√200 − √32⟧.", ["⟦√200 = √(100 × 2) = 10√2⟧.", "⟦√32 = √(16 × 2) = 4√2⟧."], "⟦6√2⟧"),
    example("Rationalise ⟦6/√3⟧.", ["Multiply top and bottom by ⟦√3⟧: ⟦6√3 / 3⟧.", "Simplify: ⟦6 ÷ 3 = 2⟧."], "⟦2√3⟧"),
    example("Rationalise ⟦1/(2 + √3)⟧.", ["Multiply by the conjugate ⟦(2 − √3)/(2 − √3)⟧.", "Denominator: ⟦(2 + √3)(2 − √3) = 4 − 3 = 1⟧.", "Numerator: ⟦2 − √3⟧."], "⟦2 − √3⟧"),
    example("Rationalise ⟦6/(3 − √3)⟧.", ["× ⟦(3 + √3)/(3 + √3)⟧.", "Denominator: ⟦9 − 3 = 6⟧.", "⟦6(3 + √3)/6⟧."], "⟦3 + √3⟧"),
    example("Write ⟦(√5 + 2)²⟧ in the form ⟦a + b√5⟧.", ["⟦(√5 + 2)(√5 + 2) = 5 + 2√5 + 2√5 + 4⟧."], "⟦9 + 4√5⟧"),
    mistake("Stopping at ⟦6√3/3⟧: always cancel the whole number. And with ⟦2 + √3⟧ below, multiply by the CONJUGATE ⟦2 − √3⟧, not by ⟦2 + √3⟧."),
  ]),

  // ───────────────────────────── 2 Algebra and graphs ─────────────────────────────
  m("algebra-intro", "algebra", "2.1–2.2", "Expressions, expanding and factorising", "Substitution, like terms, expanding brackets, factorising fully, completing the square.", [
    points(["Collect like terms: ⟦2a² + 3ab − 1 + 5a² − 9ab + 4 = 7a² − 6ab + 3⟧.", "Factorise fully: take out the HCF of numbers AND letters, e.g. ⟦9x² + 15xy = 3x(3x + 5y)⟧."]),
    table(["Type", "Example"], [
      ["Common factor", "⟦6x² − 9x = 3x(2x − 3)⟧"], ["Grouping", "ax + bx + ay + by = ⟦(a + b)(x + y)⟧"],
      ["Difference of two squares", "⟦9x² − 25y² = (3x − 5y)(3x + 5y)⟧"], ["Perfect square", "⟦x² + 6x + 9 = (x + 3)²⟧"],
      ["Quadratic", "⟦2x² − 5x − 3 = (2x + 1)(x − 3)⟧"], ["Cubic with x", "⟦2x³ + 7x² + 3x = x(2x + 1)(x + 3)⟧"],
    ], "Factorising patterns"),
    example("Expand ⟦(x − 2)(x + 3)(2x + 1)⟧.", ["⟦(x − 2)(x + 3) = x² + x − 6⟧.", "⟦(x² + x − 6)(2x + 1) = 2x³ + x² + 2x² + x − 12x − 6⟧."], "⟦2x³ + 3x² − 11x − 6⟧"),
    example("Write ⟦x² − 6x + 11⟧ in the form ⟦(x − a)² + b⟧.", ["Half of ⟦−6⟧ is ⟦−3⟧: ⟦(x − 3)² = x² − 6x + 9⟧.", "⟦x² − 6x + 11 = (x − 3)² − 9 + 11⟧."], "⟦(x − 3)² + 2⟧  (minimum point (3, 2))"),
    tip("Check a factorisation by expanding it again. It takes 10 seconds and catches sign errors."),
  ]),
  m("algebraic-fractions", "algebra", "2.3", "Algebraic fractions", "Adding, subtracting, multiplying, dividing and simplifying.", [
    example("Simplify ⟦(x² − 2x)/(x² − 5x + 6)⟧.", ["Factorise top: ⟦x(x − 2)⟧. Bottom: ⟦(x − 2)(x − 3)⟧.", "Cancel ⟦(x − 2)⟧."], "⟦x/(x − 3)⟧"),
    example("Write ⟦1/(x − 2) + 1/(x − 3)⟧ as a single fraction.", ["Common denominator ⟦(x − 2)(x − 3)⟧.", "Numerator: ⟦(x − 3) + (x − 2) = 2x − 5⟧."], "⟦(2x − 5)/((x − 2)(x − 3))⟧"),
    mistake("Cancelling terms instead of factors: in ⟦(x + 4)/x⟧ you cannot cancel the x. Only cancel whole brackets that multiply."),
  ]),
  m("indices-2", "algebra", "2.4", "Indices II", "Index laws with letters and solving index equations.", [
    example("Solve ⟦9ˣ = 27⟧.", ["Write both as powers of 3: ⟦3²ˣ = 3³⟧.", "⟦2x = 3⟧."], "⟦x = 3/2⟧"),
    example("Solve ⟦5ˣ⁺¹ = 25ˣ⟧.", ["⟦25ˣ = 5²ˣ⟧, so ⟦x + 1 = 2x⟧."], "⟦x = 1⟧"),
    example("Simplify ⟦(2x⁵/3)³⟧.", ["Cube everything: ⟦2³ = 8⟧, ⟦(x⁵)³ = x¹⁵⟧, ⟦3³ = 27⟧."], "⟦8x¹⁵/27⟧"),
    tip("To solve index equations, rewrite both sides with the SAME base, then set the powers equal."),
  ]),
  m("equations", "algebra", "2.5", "Equations", "Linear, fractional, simultaneous and quadratic equations; changing the subject.", [
    formula(["⟦x = (−b ± √(b² − 4ac)) / 2a⟧"], { title: "Quadratic formula (given)", given: true }),
    example("Solve ⟦5 − 2x = 3(x + 7)⟧.", ["⟦5 − 2x = 3x + 21⟧.", "⟦−16 = 5x⟧."], "⟦x = −3.2⟧"),
    example("Solve ⟦3x + 2y = 12⟧ and ⟦x − y = −1⟧.", ["From the second: ⟦x = y − 1⟧.", "⟦3(y − 1) + 2y = 12 → 5y = 15 → y = 3⟧, so ⟦x = 2⟧."], "⟦x = 2⟧, ⟦y = 3⟧"),
    example("Solve ⟦2x² − 5x − 3 = 0⟧.", ["⟦(2x + 1)(x − 3) = 0⟧."], "⟦x = −½⟧ or ⟦x = 3⟧"),
    example("Make r the subject of ⟦V = (4/3)πr³⟧.", ["⟦3V = 4πr³ → r³ = 3V/(4π)⟧."], "⟦r = ∛(3V/(4π))⟧"),
    example("Make x the subject of ⟦ax + b = cx + d⟧ (subject appears twice).", ["Collect x terms: ⟦ax − cx = d − b⟧.", "Factorise: ⟦x(a − c) = d − b⟧."], "⟦x = (d − b)/(a − c)⟧"),
    tip("If the question says ‘give your answer to 2 decimal places’, the quadratic won't factorise: go straight to the formula."),
  ]),
  m("inequalities", "algebra", "2.6", "Inequalities", "Number lines, solving linear inequalities, regions on graphs.", [
    points(["Number line: open circle for < or >, closed circle for ⩽ or ⩾.", "Multiplying or dividing by a NEGATIVE flips the sign.", "On graphs: broken line for < or >, solid line for ⩽ or ⩾; shade the UNWANTED region unless told otherwise."]),
    example("Solve ⟦−3 ⩽ 3x − 2 < 7⟧.", ["Add 2: ⟦−1 ⩽ 3x < 9⟧.", "Divide by 3."], "⟦−1/3 ⩽ x < 3⟧"),
    mistake("Forgetting to reverse the sign: ⟦−2x > 6⟧ gives ⟦x < −3⟧."),
  ]),
  m("sequences", "algebra", "2.7", "Sequences", "Term-to-term rules and nth terms of linear, quadratic, cubic and exponential sequences.", [
    points(["**⟦Tₙ⟧** (subscript notation) means the nth term of sequence T: ⟦T₁⟧ is the first term, ⟦T₅⟧ the fifth. If ⟦Tₙ = 3n² − 1⟧, then ⟦T₄ = 3 × 16 − 1 = 47⟧.", "Linear: constant difference d → nth term = dn + (first term − d).", "Quadratic: second difference constant → start with (second difference ÷ 2)n².", "Exponential: constant multiplier r → nth term = ⟦a × rⁿ⁻¹⟧.", "Recognise: ⟦n²⟧, ⟦n³⟧, ⟦2ⁿ⟧ and combinations such as ⟦n² + 1⟧."]),
    example("Find the nth term of 7, 11, 15, 19, …", ["⟦d = 4⟧, so ⟦4n⟧ + ?", "First term 7 = ⟦4 + 3⟧."], "⟦4n + 3⟧"),
    example("Find the nth term of 2, 9, 28, 65, 126, …", ["Compare with the cubes 1, 8, 27, 64, 125.", "Each term is one more than a cube."], "⟦n³ + 1⟧"),
    example("Sequence A has nth term ⟦2ⁿ⟧ and sequence B is 3, 5, 9, 17, 33, … Find the nth term of B.", ["⟦2ⁿ⟧ gives 2, 4, 8, 16, 32.", "B is one more each time: compare sequences term by term."], "⟦2ⁿ + 1⟧"),
    example("Find the nth term of 3, 9, 19, 33, …", ["Differences 6, 10, 14 → second difference ⟦4 → 2n²⟧.", "⟦2n²⟧ gives 2, 8, 18, 32; the sequence minus ⟦2n²⟧ gives 1, 1, 1, 1."], "⟦2n² + 1⟧"),
  ]),
  m("proportion", "algebra", "2.8", "Direct and inverse proportion", "y ∝ x, ⟦y ∝ x²⟧, ⟦y ∝ 1/x⟧, and finding the constant k.", [
    formula(["⟦y ∝ x → y = kx⟧", "⟦y ∝ x² → y = kx²⟧", "⟦y ∝ x³ → y = kx³⟧", "⟦y ∝ √x → y = k√x⟧", "⟦y ∝ ∛x → y = k∛x⟧", "⟦y ∝ 1/x → y = k/x⟧", "⟦y ∝ 1/x² → y = k/x²⟧", "⟦y ∝ 1/√x → y = k/√x⟧"]),
    points(["The symbol **∝** means ‘is proportional to’. Swap it for ‘= k ×’.", "‘Inversely’ means divide: y ∝ 1/(something)."]),
    example("p is proportional to the cube root of q. ⟦p = 12⟧ when ⟦q = 27⟧. Find p when ⟦q = 125⟧.", ["⟦p = k∛q → 12 = k × 3 → k = 4⟧.", "⟦p = 4 × ∛125 = 4 × 5⟧."], "⟦p = 20⟧"),
    example("y is inversely proportional to ⟦x²⟧. When ⟦x = 2⟧, ⟦y = 5⟧. Find y when ⟦x = 5⟧.", ["⟦y = k/x² → 5 = k/4 → k = 20⟧.", "⟦y = 20/25⟧."], "⟦y = 0.8⟧"),
    tip("Always: write the equation with k, find k, rewrite the equation, then use it. Each step earns a mark."),
  ]),
  m("practical-graphs", "algebra", "2.9", "Graphs in practical situations", "Travel graphs, conversion graphs, speed–time graphs, acceleration and distance.", [
    points(["Distance–time: gradient = speed. Horizontal line = stopped.", "Speed–time: gradient = acceleration (negative = deceleration).", "Distance travelled = area under a speed–time graph (split into triangles, rectangles and trapezia)."]),
    interactive("motion-graph", "Build a speed–time graph"),
    example("A tram accelerates from rest to 12 m/s in 20 s, travels at 12 m/s for 60 s, then decelerates to rest in 30 s. Find the distance and the average speed.", ["The area is a trapezium: parallel sides 60 s and 110 s, height 12.", "Area = ⟦½(60 + 110) × 12 = 1020⟧ m.", "Average speed = ⟦1020 ÷ 110⟧."], "1020 m; 9.27 m/s (3 s.f.)"),
  ]),
  m("graphs-of-functions", "algebra", "2.10–2.11", "Graphs of functions and sketching curves", "Tables of values, solving equations graphically, tangents, curve shapes and asymptotes.", [
    table(["Equation", "Shape"], [
      ["⟦y = mx + c⟧", "straight line"], ["⟦y = ax² + bx + c⟧", "parabola (∪ if a > 0, ∩ if a < 0); symmetric about its turning point"],
      ["⟦y = ax³ + …⟧", "S-shaped cubic"], ["⟦y = a/x⟧", "two branches; asymptotes ⟦x = 0⟧ and ⟦y = 0⟧"], ["⟦y = a × bˣ⟧", "exponential; asymptote ⟦y = 0⟧"],
    ], "Curves to recognise"),
    points(["To solve ⟦f(x) = g(x)⟧ graphically, draw ⟦y = g(x)⟧ on the same grid and read off x at the intersections.", "Gradient of a curve at a point: draw a tangent and find rise ÷ run.", "Turning point of a quadratic: complete the square, ⟦(x − p)² + q⟧ has its turning point at (p, q)."]),
    interactive("quadratic-explorer", "Explore ⟦y = ax² + bx + c⟧"),
    tip("Plot points with small crosses and join them with a smooth curve, not straight segments. Check any point that looks out of line."),
  ]),
  m("functions", "algebra", "2.12", "Functions", "Function notation, inverse functions, composite functions.", [
    points(["The **domain** is the set of inputs you are allowed to put in; the **range** is the set of outputs that come out. For ⟦f(x) = x²⟧ with domain {−2, ⟦−1⟧, 0, 1, 2}, the range is {0, 1, 4}.", "A **mapping diagram** shows each input with an arrow to its output. A function sends every input to exactly ONE output.", "Some inputs are not allowed: ⟦f(x) = 1/(x − 3)⟧ has no value at ⟦x = 3⟧, so 3 is not in the domain.", "fg(x) means do g FIRST, then f: ⟦fg(x) = f(g(x))⟧.", "Inverse ⟦f⁻¹⟧: write ⟦y = f(x)⟧, swap x and y, rearrange for y.", "⟦f⁻¹f(x) = x⟧ (they undo each other)."]),
    example("⟦f(x) = 1 + 4x⟧ and ⟦g(x) = x²⟧. Find gf(3), fg(x) and ⟦f⁻¹(x)⟧.", ["gf(3): ⟦f(3) = 13⟧, then ⟦g(13) = 169⟧.", "⟦fg(x) = f(x²) = 1 + 4x²⟧.", "Inverse: ⟦x = 1 + 4y → y = (x − 1)/4⟧."], "⟦gf(3) = 169⟧; ⟦fg(x) = 1 + 4x²⟧; ⟦f⁻¹(x) = (x − 1)/4⟧"),
    mistake("Doing the functions in the wrong order. In gf(3) you apply f first, because it is nearest to the 3."),
  ]),

  // ───────────────────────────── 3 Coordinate geometry ─────────────────────────────
  m("coordinates-lines", "coordinate-geometry", "3.1–3.3", "Coordinates, straight-line graphs and gradient", "Plotting lines and calculating gradients.", [
    formula(["⟦gradient m = (y₂ − y₁)/(x₂ − x₁)⟧"]),
    interactive("line-explorer", "Change m and c and watch the line"),
    points(["Uphill left to right = positive gradient; downhill = negative.", "To draw ⟦3x + 2y = 5⟧, find two or three points (e.g. ⟦x = 1 → y = 1⟧)."]),
  ]),
  m("length-midpoint", "coordinate-geometry", "3.4", "Length and midpoint", "Distance between two points and the midpoint of a line segment.", [
    formula(["⟦midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2)⟧", "⟦length = √((x₂ − x₁)² + (y₂ − y₁)²)⟧"]),
    example("A(1, 2), B(7, 10). Find the midpoint and the length of AB.", ["Midpoint: ⟦(8/2, 12/2)⟧.", "Length: ⟦√(6² + 8²) = √100⟧."], "(4, 6); 10 units"),
  ]),
  m("equation-of-line", "coordinate-geometry", "3.5–3.7", "Equations of lines, parallel and perpendicular lines", "⟦y = mx + c⟧, rearranging, parallel and perpendicular gradients, perpendicular bisectors.", [
    points(["⟦y = mx + c⟧: m is the gradient, c is the y-intercept.", "Rearrange to find m: ⟦5x + 4y = 8 → y = −(5/4)x + 2⟧, so ⟦m = −5/4⟧ and ⟦c = 2⟧.", "Parallel lines have equal gradients.", "Perpendicular gradients multiply to ⟦−1⟧: ⟦m₂ = −1/m₁⟧."]),
    example("Find the equation of the line through (2, 5) and (6, 13).", ["⟦m = 8/4 = 2⟧.", "⟦5 = 2(2) + c → c = 1⟧."], "⟦y = 2x + 1⟧"),
    example("⟦C(−1, 2)⟧, D(9, 7). Find the line perpendicular to CD through (1, 3).", ["Gradient ⟦CD = 5/10 = ½⟧.", "Perpendicular gradient = ⟦−2⟧.", "⟦3 = −2(1) + c → c = 5⟧."], "⟦y = −2x + 5⟧"),
    example("Find the perpendicular bisector of ⟦(−3, 8)⟧ and ⟦(9, −2)⟧.", ["Midpoint (3, 3). Gradient = ⟦−10/12 = −5/6⟧.", "Perpendicular gradient ⟦6/5⟧.", "⟦3 = (6/5)(3) + c → c = −3/5⟧."], "⟦y = (6/5)x − 3/5⟧  (or ⟦5y = 6x − 3⟧)"),
    mistake("Using ⟦−m⟧ instead of ⟦−1/m⟧ for a perpendicular gradient. Flip the fraction AND change the sign."),
  ]),

  // ───────────────────────────── 4 Geometry ─────────────────────────────
  m("geometric-terms", "geometry", "4.1", "Geometrical terms and vocabulary", "Angles, triangles, quadrilaterals, polygons, solids and circle words.", [
    points(["Acute < 90°, obtuse 90°–180°, reflex 180°–360°.", "Quadrilaterals: square, rectangle, rhombus (4 equal sides), parallelogram, kite, trapezium (one pair of parallel sides).", "Polygons: pentagon 5, hexagon 6, octagon 8, decagon 10.", "Circle: chord (line across the circle), tangent (touches once), arc, sector (‘pizza slice’), segment (cut off by a chord).", "Congruent = identical in shape and size. Similar = same shape, different size."]),
  ]),
  m("constructions-scale", "geometry", "4.2–4.3", "Constructions, nets, scale drawings and bearings", "Constructing triangles, nets, scale drawings and three-figure bearings.", [
    points(["Construct a triangle from three sides with ruler and compasses, and LEAVE the arcs showing.", "Bearings: measured from north, clockwise, written with 3 figures (e.g. 045°).", "Back bearing: add or subtract 180°. Bearing of B from A is 025° → bearing of A from B is 205°.", "Compass words: due east = 090°, due south = 180°, due west = 270°. ‘D is due east of C’ means the bearing of D from C is 090°."]),
    example("On a scale drawing 1 cm represents 4 km. P and Q are 7 cm apart. Find the real distance.", ["⟦7 × 4⟧."], "28 km"),
  ]),
  m("similarity", "geometry", "4.4", "Similarity", "Lengths, areas and volumes of similar shapes.", [
    formula(["length factor ⟦k⟧", "area factor ⟦k²⟧", "volume factor ⟦k³⟧"]),
    example("Two similar bottles have heights 10 cm and 15 cm. The small one holds 400 ml. Find the volume of the large one.", ["⟦k = 15/10 = 1.5⟧.", "Volume factor = ⟦1.5³ = 3.375⟧.", "⟦400 × 3.375⟧."], "1350 ml"),
    tip("If you're given areas, square-root to get k; if you're given volumes, cube-root."),
  ]),
  m("symmetry", "geometry", "4.5", "Symmetry", "Line symmetry, rotational symmetry and symmetry of solids.", [
    points(["Order of rotational symmetry = how many times the shape fits onto itself in one full turn.", "A regular n-sided polygon has n lines of symmetry and rotational symmetry of order n.", "Letters: Z and S have rotational order 2 and no lines; E and B have one line; X and H have two lines and order 2."]),
    table(["Solid", "Planes of symmetry", "Axis of rotational symmetry"], [
      ["Cuboid (not a cube)", "3", "3 axes, each order 2"], ["Cube", "9", "13 axes"], ["Prism on a regular n-gon", "⟦n + 1⟧", "1 axis of order n (plus others)"],
      ["Square-based pyramid", "4", "1 axis of order 4"], ["Cylinder", "infinitely many (plus 1 across the middle)", "1 axis of infinite order"], ["Cone", "infinitely many", "1 axis of infinite order"],
    ], "Symmetry of solids"),
    points(["A **plane of symmetry** slices a solid into two mirror-image halves.", "An **axis of symmetry** is a line the solid can rotate around and look the same; its order is how many times in one turn."]),
  ]),
  m("angles", "geometry", "4.6", "Angles and polygons", "Angle facts, parallel lines and polygon angles, with reasons.", [
    table(["Fact", "Reason to write"], [
      ["Angles on a straight line = 180°", "angles on a straight line"], ["Angles round a point = 360°", "angles at a point"],
      ["Vertically opposite angles are equal", "vertically opposite angles"], ["Triangle = 180°, quadrilateral = 360°", "angle sum of triangle/quadrilateral"],
      ["F shape", "corresponding angles are equal"], ["Z shape", "alternate angles are equal"], ["C/U shape", "co-interior angles add to 180°"],
    ]),
    formula(["Sum of exterior angles of any polygon = ⟦360°⟧", "⟦Interior angle sum = (n − 2) × 180°⟧", "Regular polygon: ⟦exterior angle = 360°/n⟧, ⟦interior angle = 180° − exterior angle⟧"]),
    interactive("parallel-angles", "Turn the crossing line"),
    example("Find one interior angle of a regular hexagon.", ["Exterior = ⟦360 ÷ 6 = 60°⟧.", "Interior = ⟦180 − 60⟧."], "120°"),
    tip("Use three-letter notation (angle ABC) and the exact reason wording. ‘Z angles’ won't earn the mark; ‘alternate angles’ will."),
  ]),
  m("circle-theorems", "geometry", "4.7–4.8", "Circle theorems", "Angle and symmetry properties of circles, with the reasons Cambridge accepts.", [
    table(["Theorem", "What it looks like"], [
      ["Angle in a semicircle = 90°", "triangle on a diameter"],
      ["Tangent ⟂ radius (90°)", "radius meets tangent"],
      ["Angle at centre = ⟦2⟧ × angle at circumference", "arrowhead from the same arc"],
      ["Angles in the same segment are equal", "‘bow-tie’ angles from the same chord"],
      ["Opposite angles of a cyclic quadrilateral add to 180°", "four corners on the circle"],
      ["Alternate segment theorem", "angle between tangent and chord = angle in the opposite segment"],
      ["Tangents from an external point are equal", "kite shape with two tangents"],
      ["Perpendicular from centre bisects a chord", "radius at 90° to a chord cuts it in half"],
      ["Equal chords are equidistant from the centre", "two chords the same length sit the same distance from O"],
      ["The perpendicular bisector of a chord passes through the centre", "useful for finding the centre of a circle"],
    ]),
    example("Angle AOB at the centre is 60°. C and D lie on the major arc. Find angle ACB and angle ADB.", ["Angle at circumference = half the angle at the centre: 30°.", "ACB and ADB stand on the same arc AB, so they are equal (angles in the same segment)."], "both 30°"),
    example("ABCD is a cyclic quadrilateral with angle ⟦ABC = 104°⟧. Find angle ADC.", ["Opposite angles add to 180°."], "76°"),
    interactive("circle-theorem", "Drag the point: the angle never changes"),
    tip("Look for the centre O first. If an angle stands on a diameter it's 90°, and two radii make an isosceles triangle. Then write each theorem as your reason."),
  ]),

  // ───────────────────────────── 5 Mensuration ─────────────────────────────
  m("units", "mensuration", "5.1", "Units of measure", "Converting lengths, areas, volumes and capacity.", [
    table(["Length", "Area", "Volume"], [["⟦1 cm = 10 mm⟧", "⟦1 cm² = 100 mm²⟧", "⟦1 cm³ = 1000 mm³⟧"], ["⟦1 m = 100 cm⟧", "⟦1 m² = 10 000 cm²⟧", "⟦1 m³ = 1 000 000 cm³⟧"], ["⟦1 km = 1000 m⟧", "⟦1 km² = 1 000 000 m²⟧", "⟦1 litre = 1000 cm³⟧; ⟦1 m³ = 1000 litres⟧"]]),
    mistake("Converting 3 m² to cm² by × 100. For area, square the length factor: × ⟦100² = × 10 000⟧."),
  ]),
  m("area-perimeter", "mensuration", "5.2", "Area and perimeter", "Rectangles, triangles, parallelograms and trapezia.", [
    formula(["⟦Triangle = ½ × base × height⟧ (given)", "⟦Parallelogram = base × perpendicular height⟧", "⟦Trapezium = ½(a + b)h⟧"], { title: "Only the triangle formula is given" }),
    example("A trapezium has parallel sides 72 mm and 180 mm and height 50 mm. Find its area.", ["⟦½ × (72 + 180) × 50 = ½ × 252 × 50⟧."], "6300 mm²"),
  ]),
  m("circles-arcs-sectors", "mensuration", "5.3", "Circles, arcs and sectors", "Circumference, area, arc length and sector area.", [
    formula(["⟦C = 2πr⟧", "⟦A = πr²⟧", "⟦arc length = (θ/360) × 2πr⟧", "⟦sector area = (θ/360) × πr²⟧"]),
    example("A sector has radius 9 cm and angle 80°. Find its arc length and area in terms of π.", ["Arc = ⟦80/360 × 18π = 4π⟧.", "Area = ⟦80/360 × 81π = 18π⟧."], "⟦4π⟧ cm, ⟦18π⟧ cm²"),
    interactive("sector-explorer", "Change the angle and radius"),
    tip("The perimeter of a sector = arc + 2 radii. Don't forget the two straight edges."),
  ]),
  m("surface-volume", "mensuration", "5.4", "Surface area and volume", "Prisms, cylinders, pyramids, cones and spheres.", [
    formula(["Prism: ⟦V = area of cross-section × length⟧", "Cylinder: ⟦V = πr²h⟧, curved surface area ⟦= 2πrh⟧", "Cone: ⟦V = ⅓πr²h⟧, curved surface area ⟦= πrl⟧", "Pyramid: ⟦V = ⅓ × base area × h⟧", "Sphere: ⟦V = (4/3)πr³⟧, surface area ⟦= 4πr²⟧"], { title: "Given on the formula list", given: true }),
    example("A cone has radius 6 cm and slant height 12 cm. Show its total surface area is ⟦108π⟧ cm².", ["Curved = ⟦πrl = 72π⟧.", "Base = ⟦πr² = 36π⟧.", "⟦72π + 36π = 108π⟧ ✓"], "⟦108π⟧ cm²"),
    example("A sphere has the same total surface area, ⟦108π⟧. Find its radius.", ["⟦4πx² = 108π → x² = 27⟧."], "⟦x = √27 = 3√3 ≈ 5.20⟧ cm"),
    mistake("Total surface area of a hemisphere is ⟦3πr²⟧ (curved ⟦2πr²⟧ + flat circle ⟦πr²⟧), not ⟦2πr²⟧."),
  ]),
  m("compound-shapes", "mensuration", "5.5", "Compound shapes and parts of shapes", "Splitting shapes and solids; frustums.", [
    points(["Split compound shapes into rectangles, triangles and sectors; add or subtract.", "Frustum = big cone − small cone (use similar triangles to find the small cone's height)."]),
    tip("Draw the split on the diagram and label each part's dimensions before you calculate."),
  ]),

  // ───────────────────────────── 6 Trigonometry ─────────────────────────────
  m("pythagoras-sohcahtoa", "trigonometry", "6.1–6.2", "Pythagoras and right-angled trigonometry", "⟦a² + b² = c²⟧, SOH CAH TOA, elevation, depression and bearings.", [
    formula(["⟦a² + b² = c²⟧ (c is the hypotenuse)", "⟦sin θ = opp/hyp⟧, ⟦cos θ = adj/hyp⟧, ⟦tan θ = opp/adj⟧"], { title: "Must be learned" }),
    example("The hypotenuse is 13 cm and one angle is 35°. Find the side opposite 35°.", ["opp = ⟦13 × sin 35°⟧."], "7.46 cm (3 s.f.)"),
    interactive("right-triangle", "See sin, cos and tan change with the angle"),
    points(["Angles of elevation and depression are measured from the HORIZONTAL.", "The shortest distance from a point to a line is the perpendicular distance.", "Give angles to 1 decimal place."]),
  ]),
  m("sine-cosine-rules", "trigonometry", "6.3", "Sine rule, cosine rule and area", "Any triangle, including obtuse angles and the ambiguous case.", [
    formula(["⟦a/sin A = b/sin B = c/sin C⟧", "⟦a² = b² + c² − 2bc cos A⟧", "⟦Area = ½ab sin C⟧"], { title: "Given on the formula list", given: true }),
    table(["You know…", "Use"], [["two angles and a side", "sine rule"], ["two sides and an angle opposite one of them", "sine rule (watch for the ambiguous case)"], ["two sides and the included angle", "cosine rule"], ["all three sides", "cosine rule rearranged for the angle"]]),
    example("Sides 7 cm and 9 cm with an included angle of 50°. Find the third side and the area.", ["⟦c² = 49 + 81 − 126 cos 50° = 49.01 → c = 7.00⟧ cm.", "Area = ⟦½ × 7 × 9 × sin 50° = 24.1⟧ cm²."], "7.00 cm; 24.1 cm²"),
    tip("Ambiguous case: sin gives an acute angle θ, but ⟦180° − θ⟧ may also fit. Check whether the obtuse angle is possible from the diagram."),
  ]),
  m("trig-3d", "trigonometry", "6.4", "Pythagoras and trigonometry in 3D", "Space diagonals and the angle between a line and a plane.", [
    points(["Find a right-angled triangle inside the solid, then use 2D methods.", "Cuboid space diagonal: ⟦d = √(a² + b² + c²)⟧.", "Angle between a line and a plane: drop a perpendicular onto the plane, then use the triangle formed by the line, its projection and the perpendicular."]),
    example("A cuboid is ⟦3 cm × 4 cm × 12 cm⟧. Find the space diagonal.", ["⟦√(9 + 16 + 144) = √169⟧."], "13 cm"),
  ]),

  // ───────────────────────────── 7 Transformations and vectors ─────────────────────────────
  m("transformations", "vectors-transformations", "7.1", "Transformations", "Reflection, rotation, enlargement and translation, and how to describe each fully.", [
    table(["Transformation", "To describe it fully, give…"], [
      ["Reflection", "the mirror line (e.g. ⟦y = x⟧)"], ["Rotation", "angle, direction (clockwise or anticlockwise) and centre"],
      ["Enlargement", "scale factor and centre"], ["Translation", "the column vector"],
    ]),
    points(["Negative scale factor: the image is on the OTHER side of the centre, upside down.", "Fractional scale factor (between 0 and 1): the image is smaller.", "‘Single transformation’ means ONE of these, never a combination."]),
    interactive("transformations", "Try each transformation on a flag shape"),
    mistake("Losing marks by leaving out one detail, e.g. ‘rotation of 90° about (0, 0)’ without the direction."),
  ]),
  m("vectors", "vectors-transformations", "7.2–7.4", "Vectors", "Column vectors, magnitude, position vectors and vector geometry.", [
    formula(["⟦|(x, y)| = √(x² + y²)⟧", "⟦AB = OB − OA⟧ (with position vectors: ⟦b − a⟧)"]),
    example("⟦a = (3, −2)⟧ and ⟦b = (−1, 4)⟧. Find ⟦2a − b⟧ and its magnitude.", ["⟦2a = (6, −4)⟧; ⟦2a − b = (7, −8)⟧.", "⟦√(49 + 64) = √113⟧."], "⟦(7, −8)⟧; 10.6 (3 s.f.)"),
    interactive("vector-explorer", "Add and subtract two vectors"),
    points(["Parallel vectors: one is a multiple of the other.", "Collinear points A, B, C: AB is a multiple of BC AND they share point B.", "Ratio questions: if M divides AB in the ratio 1 : 2, then ⟦AM = ⅓AB⟧."]),
  ]),

  // ───────────────────────────── 8 Probability ─────────────────────────────
  m("probability-basics", "probability", "8.1–8.2", "Probability and expected frequency", "Probability scale, ⟦P(A′)⟧, relative frequency, fair and biased.", [
    formula(["⟦P(A′) = 1 − P(A)⟧", "⟦Expected frequency = probability × number of trials⟧", "⟦Relative frequency = (number of successes)/(number of trials)⟧"]),
    example("A fair 9-sided spinner shows 2, 3, 5, 5, 5, 6, 6, 7, 8. It is spun 135 times. How many 6s are expected?", ["⟦P(6) = 2/9⟧.", "⟦2/9 × 135⟧."], "30"),
    points(["More trials give a more reliable relative frequency.", "Give probabilities as fractions, decimals or percentages, never as ‘2 out of 9’ or 2 : 9."]),
  ]),
  m("combined-events", "probability", "8.3", "Combined events", "Sample spaces, Venn diagrams and tree diagrams, with and without replacement.", [
    table(["", "1", "2", "3", "4", "5", "6"], [["1", "2", "3", "4", "5", "6", "7"], ["2", "3", "4", "5", "6", "7", "8"], ["3", "4", "5", "6", "7", "8", "9"], ["4", "5", "6", "7", "8", "9", "10"], ["5", "6", "7", "8", "9", "10", "11"], ["6", "7", "8", "9", "10", "11", "12"]], "Sample space diagram: total of two dice (36 equally likely outcomes)"),
    example("Two fair dice are thrown. Find P(total = 9) and P(total ⩾ 10).", ["Count 9s in the grid: (3,6), (4,5), (5,4), (6,3) → 4 outcomes.", "Totals 10, 11, 12: ⟦3 + 2 + 1 = 6⟧ outcomes."], "⟦4/36 = 1/9⟧ and ⟦6/36 = 1/6⟧"),
    example("In a class of 30, 18 study French (F), 12 study Art (A) and 5 study both. One student is chosen. Find ⟦P(F ∩ A)⟧ and ⟦P(F ∪ A)⟧.", ["F ∩ A is the overlap: 5 students.", "⟦F ∪ A = 18 + 12 − 5 = 25⟧ students."], "⟦1/6⟧ and ⟦5/6⟧"),
    points(["Along branches: MULTIPLY. Between outcomes: ADD.", "Without replacement, the second branch's numerator AND denominator change."]),
    example("A bag has 5 red and 3 blue counters. Two are taken without replacement. Find P(one of each colour).", ["⟦P(RB) = 5/8 × 3/7 = 15/56⟧.", "⟦P(BR) = 3/8 × 5/7 = 15/56⟧.", "Add: ⟦30/56⟧."], "⟦15/28⟧"),
    tip("‘At least one’ = 1 − P(none). It is usually much quicker."),
  ]),

  // ───────────────────────────── 9 Statistics ─────────────────────────────
  m("classifying-data", "statistics", "9.1–9.2", "Classifying and interpreting data", "Types of data, tally tables, two-way tables, comparing data sets and the limits of conclusions.", [
    table(["Type", "Meaning", "Examples"], [
      ["Qualitative (categorical)", "words or categories, not numbers", "favourite colour, type of car"],
      ["Discrete", "numbers you COUNT; only certain values", "number of siblings, shoe size, goals scored"],
      ["Continuous", "numbers you MEASURE; any value in a range", "height, mass, time, temperature"],
    ], "Kinds of data"),
    points(["A **tally table** groups data as you count it: |||| with a line across is 5.", "A **two-way table** splits data by two features at once; row and column totals must match the grand total.", "Continuous data is grouped with inequalities, e.g. ⟦150 < h ⩽ 160⟧, so every value has exactly one class."]),
    table(["", "Walk", "Bus", "Car", "Total"], [["Boys", "12", "9", "?", "30"], ["Girls", "?", "14", "6", "28"], ["Total", "20", "?", "?", "58"]], "Two-way table with gaps"),
    example("Complete the two-way table above.", ["Boys car = ⟦30 − 12 − 9 = 9⟧. Girls walk = ⟦20 − 12 = 8⟧.", "Bus total = ⟦9 + 14 = 23⟧. Car total = ⟦9 + 6 = 15⟧.", "Check: ⟦20 + 23 + 15 = 58⟧ ✓"], "Boys car 9, girls walk 8, bus total 23, car total 15"),
    points(["To **compare** two data sets, give one average (mean or median) AND one spread (range or IQR), and say what each means in context: ‘Class A scored higher on average but Class B's marks were more consistent.’", "Be careful with conclusions: a small or biased sample can't represent everyone, and correlation doesn't prove that one thing causes the other."], "Interpreting data"),
  ]),
  m("data-averages", "statistics", "9.3", "Averages and spread", "Mean, median, mode, range, modal class and estimating the mean of grouped data.", [
    points(["Median: put the values in order; the middle value is at position ⟦(n + 1)/2⟧.", "Range measures spread: a smaller range means more consistent results.", "Grouped data: estimated mean = Σfx ÷ Σf using the MIDPOINT x of each class. It is only an estimate because the exact values are unknown."]),
    example("Marks 6, 9, 4, 9, 12, 7, 9, 15. Find the mode, range, median and mean.", ["Sorted: 4, 6, 7, 9, 9, 9, 12, 15.", "Mode 9; range ⟦15 − 4 = 11⟧.", "Median = mean of the 4th and 5th values = 9.", "Mean = ⟦71 ÷ 8⟧."], "mode 9, range 11, median 9, mean 8.875"),
    example("Heights: 140–150 (4), 150–160 (10), 160–170 (14), 170–180 (8), 180–190 (4). Estimate the mean.", ["Midpoints 145, 155, 165, 175, 185.", "⟦Σfx = 580 + 1550 + 2310 + 1400 + 740 = 6580⟧.", "⟦6580 ÷ 40⟧."], "164.5 cm"),
    example("The mean of 5 numbers is 8. A sixth number, 14, is added. Find the new mean.", ["Total = ⟦5 × 8 = 40⟧; new total 54.", "⟦54 ÷ 6⟧."], "9"),
    points(["**Modal class**: the class with the highest frequency (in the heights example, 160–170).", "**Median class**: the class containing the ⟦((n + 1)/2)⟧th value: with 40 values, the 20.5th lies in 160–170.", "Which average? Mean uses every value but is pulled by outliers; median ignores extreme values; mode is the only one for categories."]),
    interactive("stats-explorer", "Type in your own data"),
  ]),
  m("charts", "statistics", "9.4", "Statistical charts and diagrams", "Bar charts (composite and dual), pie charts, pictograms, frequency tables.", [
    formula(["⟦Pie chart angle = (frequency/total) × 360°⟧"]),
    example("80 students: 28 travel by bus. Find the pie chart angle for bus.", ["⟦28/80 × 360⟧."], "126°"),
  ]),
  m("scatter", "statistics", "9.5", "Scatter diagrams", "Correlation and lines of best fit.", [
    points(["Positive correlation: as one variable increases, so does the other. Negative: one goes up as the other goes down. Zero: no pattern.", "Line of best fit: ONE ruled line by eye, across the whole data range, with points roughly balanced either side. It need not go through (0, 0).", "Only use the line within the range of the data (interpolation); predictions outside it are unreliable."]),
    mistake("Joining the points dot to dot, or drawing a line that starts at the origin."),
  ]),
  m("cumulative-frequency", "statistics", "9.6", "Cumulative frequency", "Cumulative frequency curves, median, quartiles, percentiles and IQR.", [
    points(["Plot cumulative frequency at the UPPER class boundary and join the points with a smooth curve.", "With ⟦n = 120⟧: median at 60, lower quartile at 30, upper quartile at 90.", "Interquartile range = UQ − LQ.", "‘More than 50 minutes’: read the cumulative frequency at 50, then subtract it from the total."]),
    example("Frequencies 6, 14, 20, 12, 8 for 0–10, 10–20, 20–30, 30–40, 40–50 minutes. Write the cumulative frequencies.", ["Keep a running total."], "6, 20, 40, 52, 60"),
  ]),
  m("histograms", "statistics", "9.7", "Histograms", "Unequal class widths and frequency density.", [
    formula(["⟦frequency density = frequency/(class width)⟧", "⟦frequency = frequency density × class width⟧ (the area of the bar)"]),
    example("Class ⟦30 < a ⩽ 60⟧ has frequency density 0.8. Find its frequency.", ["Class width 30.", "⟦0.8 × 30⟧."], "24"),
    mistake("Plotting frequency instead of frequency density on the vertical axis. With unequal widths that gives the wrong picture."),
  ]),
];
