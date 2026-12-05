/**
 * "Explained simply" layer for every revision note, plus lecture videos.
 *
 * The explanations are written for Study Sprint in plain, friendly language: everyday
 * analogies first, then the method in small steps. Nothing is copied from other sites.
 *
 * Videos: each note links to free YouTube teachers who cover that topic for these syllabuses.
 * A link with kind "page" goes to a verified topic page; kind "search" opens YouTube search
 * for that teacher + topic, so the link never breaks or points to the wrong video.
 */
import { chemistryEntries, computerScienceEntries, physicsEntries } from "./simple-sciences";
import { englishEntries, urduEntries } from "./simple-languages";
import { mathsVideos, page, type Entry, type SimpleExplanation } from "./video-links";

export type { LectureVideo, SimpleExplanation } from "./video-links";


const mathsEntries: Entry[] = [
  // ─────────────────────────── Maths 4024 ───────────────────────────
  ["maths-types-of-number", mathsVideos("HCF and LCM prime factors"), [
    "Think of numbers as families. **Integers** are whole numbers ⟦(…, −2, −1, 0, 1, 2, …)⟧. **Prime** numbers have exactly two factors: 1 and themselves (2, 3, 5, 7, 11…). 1 is NOT prime because it only has one factor.",
    "**Factors** go *into* a number (factors of 12: 1, 2, 3, 4, 6, 12). **Multiples** come *out of* a number's times table (multiples of 12: 12, 24, 36…). Easy way to remember: factors are few, multiples are many.",
    "To find HCF and LCM fast, break both numbers into primes (a factor tree), then draw a Venn diagram. The middle (shared primes) multiplied together = **HCF**. Everything in the whole diagram multiplied = **LCM**.",
    "Bigger families contain the smaller ones, like boxes inside boxes: natural numbers sit inside the integers, the integers sit inside the **rational** numbers (anything you can write as a fraction, including recurring decimals), and rational plus **irrational** (⟦√2, π⟧: decimals that go on forever with no pattern) make the **real** numbers. Always simplify first: ⟦√36 = 6⟧ is rational.",
    "Word-problem clue: \"largest size that fits both\" or \"share equally\" → HCF. \"When will they next happen together\" (buses, lights, bells) → LCM.",
  ]],
  ["maths-hcf-lcm-types", mathsVideos("HCF LCM prime factors perfect square"), [
    "Think of prime factors as LEGO bricks: every whole number is built from them. 168 is built from 2, 2, 2, 3 and 7.",
    "**HCF** = the bricks two numbers SHARE. **LCM** = all the bricks you need to build either number (shared ones only once). Put them in a Venn diagram: the middle is the HCF, the whole thing is the LCM.",
    "‘⟦168n⟧ is a multiple of 140’: put ⟦168n⟧ over 140, cross off bricks that appear on top and bottom, and n must supply whatever is still on the bottom.",
    "‘Perfect square’: every brick needs a twin. ‘Perfect cube’: every brick needs to be in a set of three. Find the lonely bricks and give them partners.",
    "HCF or LCM given and you need N: the HCF tells you N's shared bricks; the LCM tells you the highest number of each brick that must appear in A or N.",
  ]],
  ["maths-sets", mathsVideos("Venn diagrams sets notation"), [
    "Set-builder notation is a rule instead of a list: {x : x is even, ⟦x < 10⟧} reads ‘all x such that x is even and less than 10’, which is {2, 4, 6, 8}. The colon means ‘such that’. {(x, y) : ⟦y = 2x + 1⟧} is every point on a line.",
    "A **set** is just a bag of things with a name, like A = {2, 4, 6}. **ξ** (the universal set) is the whole room — everything we are allowed to talk about.",
    "**A ∩ B** (looks like an arch, \"and\") = only things in BOTH bags. **A ∪ B** (looks like a cup, \"or\") = things in either bag or both. **A′** = everything in the room that is NOT in A.",
    "For Venn diagram questions, always fill the **middle first**, then the rest of each circle, then the outside. If a question gives totals, subtract the middle from each circle total before writing the number in.",
    "⟦n(A)⟧ means \"how many are in A\" — it is a count, not the list.",
  ]],
  ["maths-powers-roots", mathsVideos("squares cubes roots"), [
    "Squaring means a number times itself ⟦(5² = 25)⟧ — picture a square tile pattern 5 by 5. Cubing means three times ⟦(2³ = 8)⟧ — picture a ⟦2×2×2⟧ cube.",
    "A **square root** undoes squaring: ⟦√49 = 7⟧ because ⟦7 × 7 = 49⟧. A **cube root** undoes cubing: ⟦∛27 = 3⟧.",
    "Learn the squares up to ⟦15²⟧ and cubes ⟦1³⟧ to ⟦5³⟧ and ⟦10³⟧ by heart — non-calculator papers lean on them constantly.",
  ]],
  ["maths-fractions-decimals", mathsVideos("fractions decimals percentages recurring decimals to fractions"), [
    "Fractions, decimals and percentages are three outfits for the same number: ⟦½ = 0.5 = 50%⟧. To switch: fraction → decimal, divide top by bottom; decimal → percentage, × 100.",
    "Adding fractions: make the bottoms the same first, then add the tops. Multiplying: tops × tops, bottoms × bottoms. Dividing: **keep, change, flip** (keep the first, change ÷ to ×, flip the second).",
    "Recurring decimal to fraction, the simple way: call it x. Multiply by 10 (one repeating digit) or 100 (two repeating digits) so the repeating parts line up. Subtract to kill the repeating tail, then divide. Example: ⟦x = 0.444…⟧, ⟦10x = 4.444…⟧, so ⟦9x = 4⟧ and ⟦x = 4/9⟧.",
  ]],
  ["maths-ordering-operations", mathsVideos("BIDMAS negative numbers ordering"), [
    "**BIDMAS** is the queue order: Brackets, Indices, then Division and Multiplication (left to right), then Addition and Subtraction (left to right). ⟦3 + 4 × 2 = 11⟧, not 14.",
    "Negative numbers: think of a thermometer. Going from ⟦−3⟧ to 5 is a rise of 8. Two negatives multiplied or divided make a positive; different signs make a negative.",
    "To order mixed numbers (fractions, decimals, %), turn them all into decimals first, then line them up.",
  ]],
  ["maths-indices-1", mathsVideos("laws of indices negative fractional"), [
    "An index is a shortcut for repeated multiplying: ⟦2⁴ = 2×2×2×2⟧. The rules come straight from counting: **multiply → add the powers** ⟦(a³ × a² = a⁵)⟧, **divide → subtract** ⟦(a⁵ ÷ a² = a³)⟧, **power of a power → multiply** ⟦((a²)³ = a⁶)⟧.",
    "Anything to the power **0 is 1**. A **negative** power means \"flip it\": ⟦2⁻³ = 1/2³ = 1/8⟧.",
    "A **fractional** power is a root: the bottom of the fraction is the root, the top is the power. ⟦8^(2/3)⟧: cube root of 8 is 2, then square it → 4. Always do the root first — numbers stay small.",
  ]],
  ["maths-standard-form", [page("Corbettmaths", "Standard form videos 300–303", "https://corbettmaths.com/2018/09/20/standard-form-videos/"), ...mathsVideos("standard form")], [
    "Standard form is a tidy way to write huge or tiny numbers: **⟦A × 10ⁿ⟧**, where A is at least 1 but less than 10. So ⟦3 400 000 = 3.4 × 10⁶⟧ and ⟦0.0005 = 5 × 10⁻⁴⟧.",
    "The power just counts how many places the decimal point jumps. Big numbers → positive power. Small numbers (less than 1) → negative power.",
    "**Multiplying/dividing**: deal with the front numbers, then the powers (add or subtract), then fix the front number if it's not between 1 and 10. ⟦(4 × 10³) × (3 × 10⁵) = 12 × 10⁸ = 1.2 × 10⁹⟧.",
    "**Adding/subtracting**: you cannot just add the powers. Make the powers the same first (or write both as ordinary numbers), then add. ⟦(6 × 10⁷) + (4 × 10⁶) = 60 000 000 + 4 000 000 = 64 000 000⟧ = **⟦6.4 × 10⁷⟧**.",
  ]],
  ["maths-estimation", mathsVideos("estimation significant figures"), [
    "To estimate, round every number to **1 significant figure** first, then do the easy sum. ⟦48.7 × 0.312 ≈ 50 × 0.3 = 15⟧.",
    "Significant figures start at the first non-zero digit. 0.004 82 to 2 s.f. is 0.0048. Decimal places count after the point only.",
    "Examiners want to see the rounded numbers written down — the working is where the marks are.",
  ]],
  ["maths-bounds", mathsVideos("upper and lower bounds"), [
    "If a length is \"8 cm to the nearest cm\", the real length could be anywhere from 7.5 up to (but not including) 8.5. Rule: **half the rounding unit either side**.",
    "To get the biggest possible answer, ask yourself what makes it biggest. **Adding or multiplying** → use both upper bounds. **Subtracting or dividing** → upper of the first with the LOWER of the second (taking away less, or dividing by less, leaves more).",
  ]],
  ["maths-ratio", mathsVideos("ratio sharing"), [
    "A ratio compares parts, like a recipe: 2 : 3 means for every 2 cups of one thing there are 3 of the other.",
    "Sharing £40 in the ratio 2 : 3? Add the parts (5), find one part ⟦(40 ÷ 5 = 8)⟧, then multiply: 16 and 24. That three-step method works for every sharing question.",
    "Simplify ratios like fractions — divide both sides by the same number. Make units the same first (cm with cm).",
  ]],
  ["maths-rates", mathsVideos("speed distance time"), [
    "A rate is \"how much per one\" — km per hour, dollars per kg. Speed = distance ÷ time. Cover the one you want in the D/S×T triangle to see the formula.",
    "**Average speed = total distance ÷ total time** — never average the two speeds. Change minutes to hours by dividing by 60 ⟦(45 min = 0.75 h)⟧.",
  ]],
  ["maths-percentages", mathsVideos("percentages compound interest reverse percentages"), [
    "The power move is the **multiplier**. Increase by 15% → × 1.15. Decrease by 15% → × 0.85. Then any percentage question is just one multiplication.",
    "**Compound interest** is the multiplier repeated: amount = start × (multiplier)ⁿ. **Simple interest** is the same amount every year: ⟦P × r × t ÷ 100⟧.",
    "**Reverse percentage** (find the original): divide by the multiplier, don't subtract the percentage. A price after a 20% rise is $72 → original = ⟦72 ÷ 1.2 = $60⟧.",
    "Percentage change = change ⟦÷ ORIGINAL × 100⟧.",
  ]],
  ["maths-finance", mathsVideos("profit and loss percentage wages overtime"), [
    "Think like a shopkeeper. **Cost price** is what you paid, **selling price** is what you got. The difference is your profit (or loss).",
    "Percentage profit always compares the profit with what you **paid** (the cost price): ⟦(profit/cost) × 100⟧. Bought for $50, sold for $60 → $10 profit → ⟦(10/50) × 100 = 20%⟧.",
    "Going backwards (find the cost price from the selling price) is a reverse percentage: a 20% profit means selling price = ⟦cost × 1.2⟧, so cost = ⟦selling ÷ 1.2⟧.",
    "Wages: hours × rate. \"Time and a half\" means the overtime rate is 1.5 times the normal rate. Commission is a percentage of what you sell, added to your basic pay.",
    "Buying on credit: add the deposit and all the instalments, then compare with the cash price. The extra is what credit costs you.",
  ]],
  ["maths-calculator-time-money", mathsVideos("time calculations money conversions"), [
    "Time is not decimal! ⟦1.5 hours = 1 h 30 min⟧, not 1 h 50 min. To convert 0.35 h to minutes, multiply by 60 (21 min).",
    "For currency, write the rate as a sentence: ⟦$1 = 280 rupees⟧. Going to rupees → multiply; going back to dollars → divide.",
    "Calculator: put brackets round tops and bottoms of fractions, and write down the full display before rounding.",
  ]],
  ["maths-exponential", mathsVideos("exponential growth and decay"), [
    "Exponential change means the same **percentage** each time, so the amount snowballs (or shrinks faster at first). Formula: final = start × (multiplier)ⁿ.",
    "Growth 8% a year → multiplier 1.08. Decay (losing value) 12% a year → 0.88. n is the number of time periods.",
  ]],
  ["maths-surds", mathsVideos("surds simplifying rationalising"), [
    "A surd is a root that won't come out as a nice number, like ⟦√2⟧. We keep it as ⟦√2⟧ because it's exact.",
    "To simplify, look for the **biggest square number** hiding inside: ⟦√50 = √25 × √2 = 5√2⟧.",
    "Surds behave like algebra letters: ⟦3√2 + 5√2 = 8√2⟧ (like ⟦3x + 5x⟧), but ⟦√2 + √3⟧ can't be combined.",
    "**Rationalising** means getting the root off the bottom. ⟦6/√3⟧: multiply top and bottom by ⟦√3 → 6√3/3 = 2√3⟧. For a bottom like ⟦2 + √3⟧, multiply by its \"opposite twin\" ⟦2 − √3⟧.",
  ]],
  ["maths-algebra-intro", mathsVideos("expanding brackets factorising quadratics"), [
    "Letters are just numbers we don't know yet. ⟦3x⟧ means 3 lots of x. You can only add **like terms** (⟦3x + 2x = 5x⟧, but ⟦3x + 2y⟧ stays).",
    "**Expanding** = multiply everything inside by what's outside. Double brackets: every term in the first times every term in the second (FOIL or a grid).",
    "**Factorising** is the reverse — put things back into brackets. For ⟦x² + 5x + 6⟧, find two numbers that **multiply to 6 and add to 5** (2 and 3) → (x + 2)(x + 3).",
    "Difference of two squares: ⟦a² − b² = (a + b)(a − b)⟧. Spot it whenever you see \"something squared minus something squared\".",
  ]],
  ["maths-algebraic-fractions", mathsVideos("algebraic fractions"), [
    "Algebraic fractions follow exactly the same rules as number fractions. Simplifying? **Factorise first**, then cancel whole brackets — never cancel single terms out of a sum.",
    "Adding? Common denominator (often just multiply the two bottoms), cross-multiply the tops, then tidy up.",
  ]],
  ["maths-indices-2", mathsVideos("algebraic indices"), [
    "Same index laws as with numbers, now with letters: ⟦(2x³)⁴ = 2⁴ × x¹² = 16x¹²⟧. Remember the power applies to the number at the front too.",
    "For equations like ⟦2ˣ = 32⟧, write both sides with the same base ⟦(32 = 2⁵)⟧, then the powers must match: ⟦x = 5⟧.",
  ]],
  ["maths-equations", mathsVideos("solving equations simultaneous quadratic formula"), [
    "An equation is a balance — whatever you do to one side, do to the other. Undo things in reverse order to get x alone.",
    "**Simultaneous equations**: make one letter's numbers match, then add or subtract to eliminate it (same signs → subtract, different signs → add). Solve, then substitute back.",
    "**Quadratics** (with ⟦x²⟧): get everything = 0, then factorise. If it won't factorise, use the formula ⟦x = (−b ± √(b² − 4ac)) ÷ 2a⟧. Two answers is normal.",
    "Changing the subject is just solving an equation where the answer is letters.",
  ]],
  ["maths-inequalities", mathsVideos("inequalities number line regions"), [
    "Solve an inequality exactly like an equation — but if you **multiply or divide by a negative**, flip the sign.",
    "On a number line: < or > gets an **open** circle, ≤ or ≥ gets a **filled** circle.",
    "For regions on a graph, draw each line, then test a point like (0, 0) to see which side is allowed. Read the question to know whether to shade the wanted or unwanted region.",
  ]],
  ["maths-sequences", mathsVideos("nth term linear quadratic sequences"), [
    "Linear sequence (adds the same each time): nth term = **difference × n + (first term − difference)**. For 5, 8, 11…: ⟦3n + 2⟧.",
    "Quadratic sequence: the SECOND differences are equal. Half the second difference is the number in front of ⟦n²⟧. Subtract that ⟦n²⟧ part and find the linear bit left over.",
    "To check a number is in a sequence, set the nth term equal to it — a whole-number n means yes.",
  ]],
  ["maths-proportion", mathsVideos("direct and inverse proportion"), [
    "**Direct**: one goes up, the other goes up in step (⟦y = kx⟧, or ⟦y = kx²⟧ etc.). **Inverse**: one goes up, the other goes down ⟦(y = k/x)⟧.",
    "The method never changes: 1) write the formula with k, 2) use the given pair to find k, 3) write the full formula, 4) use it.",
  ]],
  ["maths-practical-graphs", mathsVideos("distance time speed time graphs"), [
    "On a **distance–time** graph, steepness = speed; flat = standing still.",
    "On a **speed–time** graph, steepness = acceleration and the **area underneath = distance**. Split the area into triangles and rectangles.",
  ]],
  ["maths-graphs-of-functions", mathsVideos("quadratic cubic reciprocal graphs"), [
    "Learn the shapes: straight line ⟦(y = mx + c)⟧, U or ∩ shape (quadratic), S shape (cubic), and two separate curves that never touch the axes (reciprocal ⟦y = k/x⟧).",
    "To draw a graph: make a table of values, plot carefully, join with a **smooth curve** (not straight lines dot to dot).",
    "To solve an equation using a graph, read off the x values where the curve meets the line asked for. A tangent's gradient = rise ÷ run.",
  ]],
  ["maths-functions", mathsVideos("functions composite inverse"), [
    "A function is a machine: put x in, f does something, a number comes out. ⟦f(3)⟧ means \"put 3 in\".",
    "**Composite** fg(x): do g FIRST, then f (work from the inside out). **Inverse** ⟦f⁻¹⟧: the machine run backwards — swap x and y, then rearrange for y.",
  ]],
  ["maths-coordinates-lines", mathsVideos("gradient y=mx+c"), [
    "In ⟦y = mx + c⟧, **m is the steepness** (gradient) and **c is where it crosses the y-axis**.",
    "Gradient = change in y ÷ change in x (rise over run). Going up left-to-right = positive; down = negative.",
  ]],
  ["maths-length-midpoint", mathsVideos("midpoint length of line segment"), [
    "Midpoint = the average of the x's and the average of the y's.",
    "Length = Pythagoras in disguise: draw the right-angled triangle, the sides are the x-gap and y-gap, so length = √(x-gap² + y-gap²).",
  ]],
  ["maths-equation-of-line", mathsVideos("parallel perpendicular lines equation of a line"), [
    "To find a line's equation: get the gradient m, then substitute one point into ⟦y = mx + c⟧ to find c.",
    "**Parallel** lines have the same gradient. **Perpendicular** gradients are \"flip and change sign\": 2 becomes ⟦−½⟧.",
  ]],
  ["maths-geometric-terms", mathsVideos("geometry vocabulary"), [
    "Learn the names like words in a new language: acute (< 90°), right, obtuse (90°–180°), reflex (> 180°). Polygon names: pentagon 5, hexagon 6, octagon 8, decagon 10.",
    "Know the shapes' properties (e.g. a rhombus has 4 equal sides and diagonals that cross at right angles) — they are the reasons you quote in proofs.",
  ]],
  ["maths-constructions-scale", mathsVideos("bearings constructions scale drawings"), [
    "**Bearings** have three rules: measure from **North**, go **clockwise**, write **3 figures** (045°, not 45°).",
    "Back bearing: add 180° (or subtract if over 360°).",
    "Scale 1 : 50 000 means 1 cm on the map is 50 000 cm (= 500 m) in real life. Leave construction arcs showing — they earn the marks.",
  ]],
  ["maths-similarity", mathsVideos("similar shapes area and volume scale factor"), [
    "Similar shapes are zoomed copies — same angles, sides all multiplied by the same **scale factor k**.",
    "Areas scale by **⟦k²⟧** and volumes by **⟦k³⟧**. If lengths double, area is ⟦4⟧ × and volume is 8×.",
    "Going backwards: area factor → square-root it to get k; volume factor → cube-root it.",
  ]],
  ["maths-symmetry", mathsVideos("line symmetry rotational symmetry"), [
    "Line symmetry: could you fold it so the halves match? Rotational order: how many times does it look the same in one full turn?",
    "A regular n-sided polygon has n lines of symmetry and rotational order n.",
  ]],
  ["maths-angles", mathsVideos("angles in polygons parallel lines"), [
    "The core facts: angles on a line = 180°, round a point = 360°, in a triangle = 180°.",
    "Parallel lines: **Z-shape → alternate angles equal**, **F-shape → corresponding equal**, **C/U-shape → co-interior add to 180°**.",
    "Polygons: **exterior angles always total 360°**. Interior + exterior = 180°. For a regular polygon, exterior = ⟦360 ÷ n⟧.",
    "Always give a reason in words (\"alternate angles\") — reasons carry marks.",
  ]],
  ["maths-circle-theorems", mathsVideos("circle theorems"), [
    "Picture each theorem as a shape to spot: angle in a **semicircle** = 90° (triangle sitting on the diameter). **Tangent meets radius** at 90°.",
    "Angle at the **centre** is **double** the angle at the edge (arrowhead shape). Angles in the **same segment** are equal (bow-tie shape).",
    "**Cyclic quadrilateral** (all four corners on the circle): opposite angles add to 180°. Two tangents from one point are equal length. Alternate segment: the angle between tangent and chord equals the angle in the opposite segment.",
  ]],
  ["maths-units", mathsVideos("converting units area volume"), [
    "⟦1 m = 100 cm⟧, but ⟦1 m² = 100 × 100 = 10 000 cm²⟧ and ⟦1 m³ = 1 000 000 cm³⟧. Square the factor for area, cube it for volume.",
    "⟦1 cm³ = 1 ml⟧, ⟦1000 cm³ = 1 litre⟧.",
  ]],
  ["maths-area-perimeter", mathsVideos("area of trapezium parallelogram"), [
    "Perimeter is the fence around the edge; area is the grass inside.",
    "⟦Triangle = ½ × base × height⟧ (the height must be at 90° to the base). ⟦Parallelogram = base × height⟧. Trapezium = ⟦½(a + b)h⟧ — average the parallel sides, times the height.",
  ]],
  ["maths-circles-arcs-sectors", mathsVideos("arc length sector area"), [
    "Circumference = πd, area = ⟦πr²⟧. A **sector** is a pizza slice: it is just a fraction ⟦(angle ÷ 360)⟧ of the whole circle.",
    "Arc length = ⟦(θ/360) × 2πr⟧. Sector area = ⟦(θ/360) × πr²⟧. Sector perimeter = arc + two radii — don't forget the straight edges.",
  ]],
  ["maths-surface-volume", mathsVideos("volume surface area cone sphere prism"), [
    "**Prism** (same shape all the way through): volume = cross-section area × length.",
    "Pyramids and cones are one-third of the matching prism. Formulas for cone and sphere are usually given — know which letter is which (l is the slant height).",
    "Surface area = add up every face. Draw the net if you get lost.",
  ]],
  ["maths-compound-shapes", mathsVideos("compound shapes frustum"), [
    "Break a weird shape into ones you know (rectangles, triangles, semicircles), find each, then add or subtract.",
    "A **frustum** (cone with the top cut off) = big cone − small cone.",
  ]],
  ["maths-pythagoras-sohcahtoa", mathsVideos("pythagoras SOHCAHTOA"), [
    "**Pythagoras** (no angles involved): ⟦a² + b² = c²⟧, where c is the longest side opposite the right angle. Finding the long side → add; a short side → subtract.",
    "**SOH CAH TOA** (an angle is involved): label the sides from the angle — Opposite, Adjacent (next to it), Hypotenuse (longest). Pick the pair you have, choose the ratio, solve.",
    "To find an angle, use the inverse button ⟦(sin⁻¹, cos⁻¹, tan⁻¹)⟧. Calculator in degrees mode!",
  ]],
  ["maths-sine-cosine-rules", mathsVideos("sine rule cosine rule area ½absinC"), [
    "These work on ANY triangle, not just right-angled ones. Label sides with small letters opposite the matching capital-letter angles.",
    "**Sine rule** when you have an \"opposite pair\" (a side and the angle facing it). **Cosine rule** when you have two sides and the angle between them, or all three sides.",
    "Area = ⟦½ab sin C⟧ — two sides and the angle squeezed between them.",
  ]],
  ["maths-trig-3d", mathsVideos("3D pythagoras trigonometry"), [
    "3D problems are just 2D triangles hidden inside a box. Find the right-angled triangle you need, sketch it flat, solve it.",
    "The angle between a line and a plane: drop a vertical from the top of the line; the angle is at the bottom, inside that triangle.",
  ]],
  ["maths-transformations", mathsVideos("transformations describe fully"), [
    "There are four, and each needs its own details to \"describe fully\": **Translation** (vector), **Reflection** (equation of mirror line), **Rotation** (angle, direction, centre), **Enlargement** (scale factor, centre).",
    "Use ONE transformation name only — if you say two, you get zero.",
    "Negative scale factor: the shape flips through the centre and comes out upside-down on the other side.",
  ]],
  ["maths-vectors", mathsVideos("vectors column vectors geometry"), [
    "A vector is a journey: how far across, how far up. Column vector ⟦(3, −2)⟧ means 3 right, 2 down.",
    "To find a route like AB, go **any way you can** through known vectors: ⟦AB = AO + OB = −a + b⟧. Going against an arrow makes it negative.",
    "Parallel vectors are multiples of each other. Magnitude (length) = Pythagoras on the two components.",
  ]],
  ["maths-probability-basics", mathsVideos("probability expected frequency relative frequency"), [
    "Probability = wanted outcomes ÷ total outcomes, always between 0 (impossible) and 1 (certain).",
    "All probabilities of every outcome add to 1, so P(not A) = 1 − P(A).",
    "Expected frequency = probability × number of trials. Relative frequency = how often it happened ÷ total trials.",
  ]],
  ["maths-combined-events", mathsVideos("tree diagrams conditional probability"), [
    "Tree diagrams: **multiply along the branches** (A then B), **add the end results** (this way OR that way).",
    "\"Without replacement\": the second branch changes because one item is gone — the total goes down by 1.",
    "\"At least one\" is easiest as 1 − P(none).",
  ]],
  ["maths-classifying-data", mathsVideos("types of data two-way tables"), [
    "Data comes in three flavours. **Words** (favourite sport) are qualitative. Numbers you **count** (goals, siblings) are discrete: they jump 1, 2, 3. Numbers you **measure** (height, time) are continuous: 1.62 m, 1.625 m… any value is possible.",
    "A two-way table is a grid that sorts people by two things at once, like boys/girls and walk/bus/car. Every row and column must add up to its total, so if one number is missing, subtract to find it.",
    "When you compare two groups, always say two things: which one is bigger on average, and which one is more spread out (or more consistent). Then say it in the words of the question.",
  ]],
  ["maths-data-averages", mathsVideos("mean from frequency table averages"), [
    "Mean = total ÷ how many. Median = the middle when lined up. Mode = the most common. Range = biggest − smallest (spread).",
    "From a frequency table, mean = Σfx ÷ Σf. For grouped data use the midpoint of each group as x — it's an estimate.",
  ]],
  ["maths-charts", mathsVideos("pie charts stem and leaf"), [
    "Pie charts: each person or item is worth ⟦360⟧ ÷ total degrees. Stem-and-leaf: needs a key and the leaves in order.",
    "Always read axis labels and scales before reading values.",
  ]],
  ["maths-scatter", mathsVideos("scatter graphs line of best fit correlation"), [
    "Scatter graphs show if two things are linked. Uphill = positive correlation, downhill = negative, a cloud = none.",
    "Line of best fit: a straight ruler line through the middle of the points (roughly equal points either side), not through the origin unless it should be. Only trust readings inside the data range.",
  ]],
  ["maths-cumulative-frequency", mathsVideos("cumulative frequency box plots"), [
    "Cumulative frequency is a running total. Plot each total at the **upper end** of its class, join with a smooth S-curve.",
    "Median: go across from half the total. Lower quartile at ⟦¼⟧, upper at ⟦¾⟧. Interquartile range = UQ − LQ (the spread of the middle half).",
  ]],
  ["maths-histograms", mathsVideos("histograms frequency density"), [
    "In a histogram the **area** of each bar shows the frequency, so bars can have different widths. Height = **frequency density** = frequency ÷ class width.",
    "Reading one back: frequency = density × width.",
  ]],
];

const entries: Entry[] = [...mathsEntries, ...physicsEntries, ...chemistryEntries, ...computerScienceEntries, ...englishEntries, ...urduEntries];

export const simpleExplanations: SimpleExplanation[] = entries.map(([noteId, videos, paragraphs]) => ({ noteId, videos, paragraphs }));
export const simpleByNoteId = new Map(simpleExplanations.map((entry) => [entry.noteId, entry]));
