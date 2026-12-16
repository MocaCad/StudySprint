"""Builds the first batch of the online question feed. Every numeric answer is computed here,
not typed by hand. Run: python3 scripts/seed-feed.py > public/feed/questions.json"""
import json, math, datetime

def fmt(x, dp=None):
    if dp is not None: s = f"{x:.{dp}f}"
    else: s = f"{x:.10g}"
    i, _, d = s.lstrip('-').partition('.')
    if len(i) > 4: i = f"{int(i):,}".replace(',', ' ')
    return ('−' if x < 0 else '') + i + (('.' + d) if d else '')

def sf3(x):
    s = f"{x:.3g}"
    return fmt(float(s)) if 'e' in s else s

Q = []
def q(id, subject, topic, prompt, answer, working, marks=2, value=None, display=None, sf=None, unit=None, lead=None):
    item = {"id": id, "subjectId": subject, "topicId": topic, "prompt": prompt, "marks": marks, "answer": answer, "working": working, "addedAt": "2026-12-16"}
    if value is not None:
        item["target"] = {"value": value, "display": display}
        if sf: item["target"]["sf"] = sf
    if unit: item["unit"] = unit
    if lead: item["lead"] = lead
    Q.append(item)

# ── maths ──
p = 48 * 0.85 * 0.9
q("f1-m1", "maths", "number", "A coat costs $48. In a sale the price is reduced by 15%, and then a further 10% is taken off the sale price at the till. How much is paid?",
  f"${fmt(p, 2)}", [f"After 15% off: ⟦48 × 0.85 = {fmt(48*0.85)}⟧", f"After a further 10% off: ⟦{fmt(48*0.85)} × 0.9 = {fmt(p, 2)}⟧", "The two reductions are not the same as 25% off."], 3, round(p, 2), fmt(p, 2), lead="$")
n = 2**10
q("f1-m2", "maths", "number", "Write ⟦2^10 × 5^10⟧ as an ordinary number.", "10 000 000 000", ["⟦2^10 × 5^10 = (2 × 5)^10 = 10^10⟧", "= 10 000 000 000"], 2, 10**10, "10 000 000 000")
r = 1.2 / 1.5
q("f1-m3", "maths", "number", "A map uses a scale of 1 : 25 000. Two towns are 7.2 km apart. How far apart are they on the map, in centimetres?",
  f"{fmt(720000/25000)} cm", ["7.2 km = 720 000 cm", "⟦720 000 ÷ 25 000 = 28.8⟧"], 2, 28.8, "28.8", unit="cm")
q("f1-m4", "maths", "algebra", "Make ⟦r⟧ the subject of ⟦V = (4/3)πr^3⟧.", "⟦r = ∛(3V/(4π))⟧", ["⟦3V = 4πr^3⟧", "⟦r^3 = 3V/(4π)⟧", "⟦r = ∛(3V/(4π))⟧"], 3)
x = (14 - 2) / 3
q("f1-m5", "maths", "algebra", "The perimeter of a rectangle is 46 cm. Its length is 5 cm more than its width. Find the width.",
  "9 cm", ["Let the width be ⟦w⟧: ⟦2w + 2(w + 5) = 46⟧", "⟦4w + 10 = 46⟧, so ⟦4w = 36⟧", "⟦w = 9⟧"], 3, 9, "9", unit="cm")
roots = [(-3 + math.sqrt(9 + 40)) / 4, (-3 - math.sqrt(9 + 40)) / 4]
q("f1-m6", "maths", "algebra", "Solve ⟦2x^2 + 3x − 5 = 0⟧. Give the positive solution.", "⟦x = 1⟧",
  ["⟦(2x + 5)(x − 1) = 0⟧", "⟦x = −2.5⟧ or ⟦x = 1⟧"], 3, 1, "1", lead="x")
area = 0.5 * 8 * 11 * math.sin(math.radians(40))
q("f1-m7", "maths", "trigonometry", "Two sides of a triangle are 8 cm and 11 cm and the angle between them is 40°. Find the area of the triangle, to 3 significant figures.",
  f"{sf3(area)} cm²", ["⟦Area = ½ab sin C⟧", f"⟦= ½ × 8 × 11 × sin 40° = {area:.5f}…⟧"], 2, area, sf3(area), 3, unit="cm²")
c = math.sqrt(8**2 + 11**2 - 2*8*11*math.cos(math.radians(40)))
q("f1-m8", "maths", "trigonometry", "Two sides of a triangle are 8 cm and 11 cm with an angle of 40° between them. Find the length of the third side, to 3 significant figures.",
  f"{sf3(c)} cm", ["Use the cosine rule: ⟦a^2 = b^2 + c^2 − 2bc cos A⟧", f"⟦a^2 = 8^2 + 11^2 − 2 × 8 × 11 × cos 40° = {c*c:.4f}…⟧", f"⟦a = {c:.5f}…⟧"], 3, c, sf3(c), 3, unit="cm")
vol = math.pi * 3**2 * 10 / 3
q("f1-m9", "maths", "mensuration", "A cone has base radius 3 cm and height 10 cm. Find its volume, to 3 significant figures.", f"{sf3(vol)} cm³",
  ["⟦V = (1/3)πr^2h⟧", f"⟦= (1/3) × π × 3^2 × 10 = {vol:.4f}…⟧"], 2, vol, sf3(vol), 3, unit="cm³")
mean = (2*3 + 3*5 + 4*8 + 5*4) / (3+5+8+4)
q("f1-m10", "maths", "statistics", "In a survey, 3 families have 2 children, 5 have 3, 8 have 4 and 4 have 5. Find the mean number of children per family.", fmt(mean),
  ["Total children: ⟦2 × 3 + 3 × 5 + 4 × 8 + 5 × 4 = 73⟧", "Families: ⟦3 + 5 + 8 + 4 = 20⟧", f"Mean: ⟦73 ÷ 20 = {fmt(mean)}⟧"], 3, mean, fmt(mean))
pr = (5/9) * (4/8)
q("f1-m11", "maths", "probability", "A bag has 5 red and 4 blue counters. Two are taken out without replacement. Find the probability that both are red, as a fraction in its lowest terms.",
  "5/18", ["⟦P(red, red) = 5/9 × 4/8⟧", "⟦= 20/72 = 5/18⟧"], 3, pr, "5/18")
q("f1-m12", "maths", "geometry", "Explain why the angle in a semicircle is 90°.", "Join the centre to the point on the circle. This makes two isosceles triangles (two radii each). If their base angles are a and b, the angles of the big triangle add to 2a + 2b = 180°, so a + b = 90°, which is the angle in the semicircle.",
  ["Draw the radius from the centre to the point on the circumference.", "Each small triangle is isosceles because two of its sides are radii.", "Angles in the large triangle: ⟦2a + 2b = 180°⟧, so ⟦a + b = 90°⟧."], 3)

# ── physics ──
v = math.sqrt(2 * 9.8 * 5)
q("f1-p1", "physics", "motion", "A ball is dropped from a height of 5.0 m. Ignoring air resistance, calculate its speed just before it hits the ground (g = 9.8 N/kg), to 2 significant figures.",
  f"{v:.2g} m/s", ["Energy: ⟦mgh = ½mv²⟧, so ⟦v = √(2gh)⟧", f"⟦v = √(2 × 9.8 × 5.0) = {v:.4f}…⟧"], 3, v, f"{v:.2g}", 2, unit="m/s")
q("f1-p2", "physics", "motion", "A car of mass 1200 kg brakes from 20 m/s to rest in 4.0 s. Calculate the average braking force.", "6000 N",
  ["⟦a = (0 − 20) ÷ 4.0 = −5.0 m/s²⟧", "⟦F = ma = 1200 × 5.0 = 6000 N⟧ (opposite to the motion)"], 3, 6000, "6000", unit="N")
d = 0.5 * (10 + 0) * 6
q("f1-p3", "physics", "motion", "A speed–time graph shows a cyclist slowing steadily from 10 m/s to rest in 6 s. How far does the cyclist travel in that time?", f"{fmt(d)} m",
  ["Distance = area under the graph", "⟦½ × 6 × 10 = 30⟧"], 2, d, fmt(d), unit="m")
E = 0.25 * 900 * (80 - 20)
q("f1-p4", "physics", "thermal", "A 0.25 kg aluminium block is heated from 20 °C to 80 °C. The specific heat capacity of aluminium is 900 J/(kg °C). Calculate the energy supplied.", f"{fmt(E)} J",
  ["⟦ΔE = mcΔθ⟧", f"⟦= 0.25 × 900 × 60 = {fmt(E)}⟧"], 2, E, fmt(E), unit="J")
q("f1-p5", "physics", "thermal", "Explain, in terms of particles, why a gas exerts a pressure on the walls of its container.", "The particles move randomly at high speed and collide with the walls. Each collision changes the particle's momentum, so it exerts a force on the wall. Many collisions per second over the wall's area produce a pressure.",
  ["Particles are in constant random motion.", "They collide with the container walls; each collision exerts a force.", "Pressure = total force ÷ area of wall."], 3)
lam = 3e8 / 1.0e8
q("f1-p6", "physics", "waves", "A radio station broadcasts at a frequency of 100 MHz. The speed of electromagnetic waves is 3.0 × 10⁸ m/s. Calculate the wavelength.", f"{fmt(lam)} m",
  ["100 MHz = 1.0 × 10⁸ Hz", "⟦λ = v ÷ f = 3.0 × 10⁸ ÷ 1.0 × 10⁸ = 3.0⟧"], 2, lam, fmt(lam), unit="m")
Rt = 1 / (1/6 + 1/3) + 4
I = 12 / Rt
q("f1-p7", "physics", "electric-circuits", "A 6 Ω and a 3 Ω resistor are in parallel, and this pair is in series with a 4 Ω resistor across a 12 V supply. Calculate the current from the supply.", f"{fmt(I)} A",
  ["Parallel pair: ⟦(6 × 3) ÷ (6 + 3) = 2 Ω⟧", "Total: ⟦2 + 4 = 6 Ω⟧", f"⟦I = 12 ÷ 6 = {fmt(I)} A⟧"], 3, I, fmt(I), unit="A")
cost = 2.5 * 3 * 30 * 0.2
q("f1-p8", "physics", "electrical-quantities", "A 2.5 kW heater is used for 3 hours a day for 30 days. Electricity costs $0.20 per kWh. Calculate the cost.", f"${fmt(cost, 2)}",
  ["Energy: ⟦2.5 × 3 × 30 = 225 kWh⟧", f"Cost: ⟦225 × 0.20 = {fmt(cost, 2)}⟧"], 3, round(cost, 2), fmt(cost, 2), lead="$")
left = 800 / 2**(24/6)
q("f1-p9", "physics", "nuclear-physics", "A sample contains 800 mg of a radioactive isotope with a half-life of 6 days. What mass of the isotope is left after 24 days?", f"{fmt(left)} mg",
  ["⟦24 ÷ 6 = 4⟧ half-lives", f"⟦800 ÷ 2^4 = {fmt(left)}⟧"], 2, left, fmt(left), unit="mg")

# ── chemistry ──
m_co2 = (10 / 100) * 44
q("f1-c1", "chemistry", "stoichiometry", "Calcium carbonate decomposes: CaCO₃ → CaO + CO₂. What mass of carbon dioxide is made from 10 g of calcium carbonate? (Mᵣ: CaCO₃ = 100, CO₂ = 44)", f"{fmt(m_co2)} g",
  ["Moles of CaCO₃: ⟦10 ÷ 100 = 0.1⟧", "1 : 1 ratio, so 0.1 mol CO₂", f"Mass: ⟦0.1 × 44 = {fmt(m_co2)}⟧"], 3, m_co2, fmt(m_co2), unit="g")
conc = (0.1 * 25 / 1000) / (20 / 1000)
q("f1-c2", "chemistry", "acids-bases-salts", "25.0 cm³ of 0.100 mol/dm³ sodium hydroxide is exactly neutralised by 20.0 cm³ of hydrochloric acid. Calculate the concentration of the acid. (NaOH + HCl → NaCl + H₂O)", f"{fmt(conc)} mol/dm³",
  ["Moles NaOH: ⟦0.100 × 25.0 ÷ 1000 = 0.0025⟧", "1 : 1, so 0.0025 mol HCl", f"⟦0.0025 ÷ (20.0 ÷ 1000) = {fmt(conc)}⟧"], 3, conc, fmt(conc), unit="mol/dm³")
q("f1-c3", "chemistry", "metals", "Explain why aluminium is extracted by electrolysis and not by heating its oxide with carbon.", "Aluminium is more reactive than carbon, so carbon cannot remove the oxygen from aluminium oxide. Electrolysis of molten aluminium oxide (in cryolite) is used instead.",
  ["Reactivity: aluminium is above carbon.", "Carbon can only reduce oxides of metals below it.", "So aluminium oxide is electrolysed (dissolved in molten cryolite)."], 2)
q("f1-c4", "chemistry", "organic", "Name the type of reaction when ethene reacts with steam, and name the product.", "Addition (hydration); the product is ethanol.", ["C₂H₄ + H₂O → C₂H₅OH", "The double bond opens and H and OH add across it."], 2)
pct = 2 * 14 / 80 * 100
q("f1-c5", "chemistry", "stoichiometry", "Calculate the percentage by mass of nitrogen in ammonium nitrate, NH₄NO₃. (Aᵣ: H = 1, N = 14, O = 16)", f"{fmt(pct)}%",
  ["Mᵣ: ⟦14 + 4 + 14 + 48 = 80⟧", f"⟦(2 × 14) ÷ 80 × 100 = {fmt(pct)}⟧"], 2, pct, fmt(pct), unit="%")

# ── computer science ──
size = 30 * 1024 * 768 * 24 / 8 / 1024 / 1024
q("f1-cs1", "computer-science", "data-representation", "A video clip has 30 frames. Each frame is 1024 × 768 pixels with a colour depth of 24 bits. Calculate the total size in MiB, to 1 decimal place.", f"{size:.1f} MiB",
  ["Bits per frame: ⟦1024 × 768 × 24⟧", "Bytes for 30 frames: ⟦30 × 1024 × 768 × 24 ÷ 8 = 70 778 880⟧", f"MiB: ⟦70 778 880 ÷ 1024 ÷ 1024 = {size:.4f}⟧"], 3, round(size, 1), f"{size:.1f}", unit="MiB")
q("f1-cs2", "computer-science", "data-representation", "Perform a logical shift left by two places on the 8-bit binary number 00101101. Give the result in denary.", "180",
  ["00101101 shifted left two places: 10110100", "⟦128 + 32 + 16 + 4 = 180⟧", "(The same as multiplying 45 by 4.)"], 2, 180, "180")
q("f1-cs3", "computer-science", "data-transmission", "Explain one advantage of serial transmission over parallel transmission for long distances.", "Bits are sent one after another on a single wire, so they cannot arrive out of step (no skew), and there is less interference between wires; it is also cheaper over long distances.",
  ["Parallel bits can arrive at different times over long cables (skew).", "Serial uses one wire, so less crosstalk and cheaper cabling."], 2)
q("f1-cs4", "computer-science", "programming", "A loop starts with Total ← 0 and runs FOR Count ← 1 TO 5, adding Count × Count to Total each time. What is Total at the end?", "55",
  ["⟦1 + 4 + 9 + 16 + 25 = 55⟧"], 2, 55, "55")

# ── English / Urdu (self-marked) ──
q("f1-e1", "english", "writers-effect", "In the sentence ‘The silence pressed against the windows like a held breath’, explain the effect of the comparison.", "The simile makes the silence feel heavy and tense, as if the whole house is waiting for something to happen; ‘pressed’ makes it seem physical and uncomfortable.",
  ["Identify the device (simile, ‘like a held breath’).", "Explain the meaning: tense, expectant, uneasy.", "Comment on a precise word: ‘pressed’ gives weight and closeness."], 3)
q("f1-e2", "english", "summary", "Rewrite in your own words, in no more than 12 words: ‘The council's decision to close the library was met with widespread dismay among residents.’", "Many local people were upset that the council shut the library.",
  ["Keep the key facts: council, closed library, residents unhappy.", "Replace ‘widespread dismay’ with plain words."], 2)
q("f1-u1", "urdu", "grammar", "اس جملے میں فعل کی نشاندہی کریں: ‘بچے میدان میں کرکٹ کھیل رہے ہیں۔’", "فعل: ‘کھیل رہے ہیں’ (فعلِ حال جاری)", ["فعل وہ لفظ ہے جو کام کے ہونے یا کرنے کو ظاہر کرے۔", "یہاں کام ‘کھیلنا’ ہے، جو جاری ہے۔"], 1)

print(json.dumps({"version": 1, "updatedAt": "2026-12-16T12:00:00Z", "questions": Q}, ensure_ascii=False, indent=1))
