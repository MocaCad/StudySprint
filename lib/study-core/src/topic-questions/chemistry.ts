/**
 * Original Chemistry 5070 topic questions with worked answers. Written for Study Sprint;
 * calculations checked by computation. Relative atomic masses: H 1, C 12, N 14, O 16, Na 23, Mg 24,
 * Cl 35.5, Ca 40, Cu 64. One mole of gas occupies 24 dm³ at room temperature and pressure.
 */
import type { QuestionSet } from "../questions";
import { maker, part } from "./helpers";

export const chemistryTopicSet: QuestionSet = { id: "chemistry-topic-practice", subjectId: "chemistry", title: "Chemistry 5070 topic practice", description: "Six or more questions for every topic: calculations, equations, tests and explanations." };
const q = maker("chemistry-topic-practice", "chemistry");

export const chemistryTopicQuestions = [
  // ───────────── States of matter ─────────────
  q("particulate-nature", "1", "easy", undefined, [
    part("a", "Name the change of state from gas to liquid.", 1, "Condensation", []),
    part("b", "Describe the arrangement and motion of particles in a solid.", 2, "Closely packed in a regular arrangement; they vibrate about fixed positions.", []),
    part("c", "Name the change when a solid turns straight into a gas.", 1, "Sublimation", []),
  ]),
  q("particulate-nature", "2", "medium", "Cotton wool soaked in ammonia is placed at one end of a long glass tube and cotton wool soaked in hydrochloric acid at the other. A white ring of ammonium chloride forms after a few minutes.", [
    part("a", "Name the process by which the gases move along the tube.", 1, "Diffusion", []),
    part("b", "The ring forms nearer the hydrochloric acid end. Explain why.", 2, "Ammonia (Mr 17) is lighter than hydrogen chloride (Mr 36.5), so its particles move faster and travel further in the same time.", []),
  ], { diagram: { kind: "geo", shapes: [{ t: "poly", pts: [[0, 0], [10, 0], [10, 1], [0, 1]] }, { t: "label", at: [0.8, 1.6], text: "NH₃" }, { t: "label", at: [9.2, 1.6], text: "HCl" }, { t: "seg", a: [6.5, 0], b: [6.5, 1], thick: true }, { t: "label", at: [6.5, -0.6], text: "white ring" }] } }),
  q("particulate-nature", "3", "medium", "A substance melts at −10 °C and boils at 80 °C.", [
    part("a", "State its physical state at 25 °C.", 1, "Liquid", []),
    part("b", "State its physical state at 100 °C.", 1, "Gas", []),
    part("c", "Why does the temperature stay constant while it boils?", 2, "The energy taken in is used to overcome the forces between particles rather than to raise their kinetic energy.", []),
  ]),
  q("particulate-nature", "4", "medium", undefined, [
    part("a", "How can a melting point show that a sample is pure?", 2, "A pure substance melts sharply at its exact known melting point.", []),
    part("b", "How do impurities change the melting point and boiling point?", 2, "They lower the melting point (and make it melt over a range) and raise the boiling point.", []),
  ]),
  q("particulate-nature", "5", "medium", "A fixed mass of gas is in a syringe.", [
    part("a", "Explain what happens to the volume when it is heated at constant pressure.", 2, "It increases: the particles move faster and push the plunger out to keep the pressure the same.", []),
    part("b", "Explain what happens to the volume when the pressure is increased at constant temperature.", 2, "It decreases: the particles are pushed closer together.", []),
  ]),
  q("particulate-nature", "6", "easy", undefined, [
    part("a", "Why do gases diffuse faster at higher temperatures?", 1, "The particles have more kinetic energy and move faster.", []),
    part("b", "Why can a gas be compressed but a liquid hardly at all?", 2, "Gas particles are far apart with lots of space between them; liquid particles are already touching.", []),
  ]),

  // ───────────── Atoms, elements and compounds ─────────────
  q("atoms-elements-compounds", "1", "easy", "A sodium atom is written ²³₁₁Na.", [
    part("a", "State the numbers of protons, neutrons and electrons.", 3, "11 protons, 12 neutrons, 11 electrons", []),
    part("b", "Write the electronic configuration of sodium.", 1, "2,8,1", []),
    part("c", "How many electrons does a sodium ion, Na⁺, have?", 1, "10", []),
  ]),
  q("atoms-elements-compounds", "2", "medium", "Chlorine is 75% chlorine-35 and 25% chlorine-37.", [
    part("", "Calculate the relative atomic mass of chlorine.", 2, "35.5", ["(75 × 35 + 25 × 37) ÷ 100 = 3550 ÷ 100."]),
  ]),
  q("atoms-elements-compounds", "3", "medium", "Magnesium reacts with oxygen to form magnesium oxide, an ionic compound.", [
    part("a", "Describe what happens to the electrons when the compound forms.", 2, "Each magnesium atom loses 2 electrons to form Mg²⁺; each oxygen atom gains 2 electrons to form O²⁻.", []),
    part("b", "Explain why magnesium oxide has a high melting point.", 2, "It is a giant ionic lattice with strong electrostatic attraction between oppositely charged ions, needing lots of energy to break.", []),
    part("c", "When does magnesium oxide conduct electricity? Why?", 2, "When molten (or dissolved), because the ions are then free to move.", []),
  ]),
  q("atoms-elements-compounds", "4", "medium", undefined, [
    part("a", "Describe the bonding in methane, CH₄.", 2, "Covalent: the carbon atom shares one pair of electrons with each of the four hydrogen atoms.", []),
    part("b", "Explain why methane has a low boiling point.", 2, "It is a simple molecule; only weak forces between molecules need to be overcome.", []),
  ]),
  q("atoms-elements-compounds", "5", "hard", "Diamond and graphite are both forms of carbon.", [
    part("a", "Explain why diamond is very hard.", 2, "Each carbon atom is covalently bonded to four others in a rigid giant 3D structure.", []),
    part("b", "Explain why graphite conducts electricity and is slippery.", 3, "Each carbon is bonded to three others, leaving one delocalised electron per atom that can move; the layers are held by weak forces so they slide.", []),
  ]),
  q("atoms-elements-compounds", "6", "medium", undefined, [
    part("a", "Describe metallic bonding.", 2, "A lattice of positive metal ions in a sea of delocalised electrons, held by strong attraction between them.", []),
    part("b", "Write the formulae of aluminium oxide and calcium nitrate.", 2, "Al₂O₃ and Ca(NO₃)₂", ["Al³⁺ and O²⁻ balance as 2 : 3; Ca²⁺ needs two NO₃⁻."]),
  ]),

  // ───────────── Stoichiometry ─────────────
  q("stoichiometry", "1", "easy", undefined, [
    part("a", "Find the relative formula mass of calcium carbonate, CaCO₃.", 1, "100", ["40 + 12 + 3 × 16."]),
    part("b", "How many moles are in 25 g of CaCO₃?", 1, "0.25 mol", ["25 ÷ 100."]),
  ]),
  q("stoichiometry", "2", "medium", "CaCO₃ → CaO + CO₂. 50 g of calcium carbonate is heated until it has fully decomposed.", [
    part("a", "Find the mass of calcium oxide formed.", 2, "28 g", ["0.50 mol CaCO₃ gives 0.50 mol CaO; Mr CaO = 56.", "0.50 × 56."]),
    part("b", "Find the volume of carbon dioxide at room temperature and pressure.", 2, "12 dm³", ["0.50 mol × 24 dm³."]),
  ]),
  q("stoichiometry", "3", "medium", undefined, [
    part("a", "0.20 mol of solute is dissolved to make 250 cm³ of solution. Find the concentration in mol/dm³.", 2, "0.80 mol/dm³", ["250 cm³ = 0.250 dm³; 0.20 ÷ 0.250."]),
    part("b", "Find the mass of sodium hydroxide (Mr 40) needed to make 500 cm³ of 0.10 mol/dm³ solution.", 2, "2.0 g", ["0.10 × 0.500 = 0.050 mol; × 40."]),
  ]),
  q("stoichiometry", "4", "hard", "25.0 cm³ of 0.100 mol/dm³ sodium hydroxide is exactly neutralised by 20.0 cm³ of hydrochloric acid. NaOH + HCl → NaCl + H₂O", [
    part("a", "Find the moles of NaOH used.", 1, "0.00250 mol", ["0.100 × 25.0 ÷ 1000."]),
    part("b", "Find the concentration of the hydrochloric acid.", 2, "0.125 mol/dm³", ["1 : 1 ratio, so 0.00250 mol HCl in 0.0200 dm³."]),
  ]),
  q("stoichiometry", "5", "medium", "A hydrocarbon contains 2.4 g of carbon and 0.60 g of hydrogen. Its relative molecular mass is 30.", [
    part("a", "Find its empirical formula.", 2, "CH₃", ["C: 2.4 ÷ 12 = 0.20; H: 0.60 ÷ 1 = 0.60. Ratio 1 : 3."]),
    part("b", "Find its molecular formula.", 1, "C₂H₆", ["CH₃ has Mr 15; 30 ÷ 15 = 2."]),
  ]),
  q("stoichiometry", "6", "medium", undefined, [
    part("a", "A reaction should make 12 g of product but makes 9.0 g. Find the percentage yield.", 1, "75%", ["9.0 ÷ 12 × 100."]),
    part("b", "Find the percentage by mass of nitrogen in ammonium nitrate, NH₄NO₃ (Mr 80).", 2, "35%", ["2 N atoms: 28 ÷ 80 × 100."]),
    part("c", "2H₂ + O₂ → 2H₂O. 4 mol of hydrogen reacts with 3 mol of oxygen. Which is the limiting reactant and how many moles of water form?", 2, "Hydrogen is limiting; 4 mol of water", ["4 mol H₂ needs only 2 mol O₂, so oxygen is in excess."]),
  ]),

  // ───────────── Electrochemistry ─────────────
  q("electricity-chemistry", "1", "easy", "Molten lead(II) bromide is electrolysed with inert electrodes.", [
    part("a", "Name the product at the cathode and at the anode.", 2, "Cathode: lead; anode: bromine", []),
    part("b", "Why must the lead(II) bromide be molten?", 1, "So the ions are free to move to the electrodes.", []),
  ]),
  q("electricity-chemistry", "2", "medium", "Concentrated aqueous sodium chloride is electrolysed.", [
    part("a", "Name the product at each electrode.", 2, "Cathode: hydrogen; anode: chlorine", []),
    part("b", "Name the solution left at the end.", 1, "Sodium hydroxide", []),
    part("c", "Write the half-equation at the anode.", 1, "2Cl⁻ → Cl₂ + 2e⁻", []),
  ]),
  q("electricity-chemistry", "3", "medium", "Impure copper is purified by electrolysis in copper(II) sulfate solution.", [
    part("a", "Which electrode is the impure copper?", 1, "The anode", []),
    part("b", "Write the half-equation at the cathode.", 1, "Cu²⁺ + 2e⁻ → Cu", []),
    part("c", "Is the cathode reaction oxidation or reduction? Explain.", 1, "Reduction, because the copper ions gain electrons.", []),
  ]),
  q("electricity-chemistry", "4", "medium", "A steel spoon is to be electroplated with silver.", [
    part("", "State what to use as the cathode, the anode and the electrolyte.", 3, "Cathode: the spoon; anode: silver; electrolyte: a solution of a silver salt (e.g. silver nitrate)", []),
  ]),
  q("electricity-chemistry", "5", "hard", "Aluminium is extracted by electrolysis of aluminium oxide dissolved in molten cryolite.", [
    part("a", "Why is cryolite used?", 1, "It lowers the melting point, saving energy.", []),
    part("b", "Why do the carbon anodes need replacing?", 2, "Oxygen formed at the anode reacts with the hot carbon, making carbon dioxide, so the anodes burn away.", []),
  ]),
  q("electricity-chemistry", "6", "medium", "A hydrogen–oxygen fuel cell powers a car.", [
    part("a", "Name the only product.", 1, "Water", []),
    part("b", "Give one advantage and one disadvantage compared with a petrol engine.", 2, "Advantage: no carbon dioxide (or no pollutants) at the point of use. Disadvantage: hydrogen is hard to store safely, or is often made using fossil fuels.", []),
  ]),

  // ───────────── Chemical energetics ─────────────
  q("chemical-energetics", "1", "easy", undefined, [
    part("a", "In an exothermic reaction, what happens to the temperature of the surroundings?", 1, "It rises", []),
    part("b", "Give one example of an endothermic process.", 1, "Thermal decomposition (e.g. of calcium carbonate), dissolving ammonium nitrate, or photosynthesis.", []),
  ]),
  q("chemical-energetics", "2", "medium", "The energy level diagram is for a reaction.", [
    part("a", "Is the reaction exothermic or endothermic? Explain.", 2, "Exothermic: the products have less energy than the reactants, so energy is given out.", []),
    part("b", "What does the arrow labelled Eₐ show?", 1, "The activation energy: the minimum energy the particles need to react.", []),
    part("c", "How would a catalyst change the diagram?", 1, "The hump would be lower (smaller activation energy); the reactant and product levels stay the same.", []),
  ], { diagram: { kind: "geo", shapes: [{ t: "seg", a: [0, 0], b: [0, 6], arrow: true }, { t: "label", at: [-0.6, 3], text: "energy" }, { t: "seg", a: [0.5, 3], b: [2.5, 3], thick: true }, { t: "label", at: [1.5, 3.5], text: "reactants" }, { t: "poly", pts: [[2.5, 3], [4, 5.4], [5.5, 1]], open: true }, { t: "seg", a: [5.5, 1], b: [7.5, 1], thick: true }, { t: "label", at: [6.5, 0.5], text: "products" }, { t: "seg", a: [3.2, 3], b: [3.2, 5.3], arrow: true, label: "Eₐ", side: 1 }] } }),
  q("chemical-energetics", "3", "hard", "H₂ + Cl₂ → 2HCl. Bond energies (kJ/mol): H–H 436, Cl–Cl 242, H–Cl 431.", [
    part("a", "Find the energy needed to break the bonds.", 1, "678 kJ", ["436 + 242."]),
    part("b", "Find the energy released when the new bonds form.", 1, "862 kJ", ["2 × 431."]),
    part("c", "Find the enthalpy change, ΔH, and say whether it is exothermic.", 2, "−184 kJ/mol, exothermic", ["678 − 862."]),
  ]),
  q("chemical-energetics", "4", "hard", "CH₄ + 2O₂ → CO₂ + 2H₂O. Bond energies (kJ/mol): C–H 413, O=O 498, C=O 805, O–H 464.", [
    part("", "Calculate ΔH for the combustion of methane.", 4, "−818 kJ/mol", ["Break: 4 × 413 + 2 × 498 = 2648.", "Make: 2 × 805 + 4 × 464 = 3466.", "2648 − 3466."]),
  ]),
  q("chemical-energetics", "5", "medium", undefined, [
    part("a", "Why is bond breaking endothermic?", 1, "Energy must be taken in to overcome the attraction holding the atoms together.", []),
    part("b", "Give two advantages of hydrogen as a fuel.", 2, "Only product is water (no CO₂); it releases a lot of energy per gram.", []),
  ]),
  q("chemical-energetics", "6", "medium", "50 cm³ of acid and 50 cm³ of alkali, both at 20.0 °C, are mixed. The temperature rises to 26.5 °C.", [
    part("a", "Find the temperature change.", 1, "6.5 °C", []),
    part("b", "Find the energy given out. (4.2 J are needed to raise 1 g of solution by 1 °C; 1 cm³ of solution has a mass of 1 g)", 2, "2730 J", ["100 g × 4.2 × 6.5."]),
  ]),

  // ───────────── Chemical reactions ─────────────
  q("chemical-reactions", "1", "easy", "Marble chips react with hydrochloric acid.", [
    part("a", "Why does powdered marble react faster than chips?", 2, "It has a larger surface area, so there are more frequent collisions between acid particles and marble.", []),
    part("b", "Explain, using collision theory, why heating the acid increases the rate.", 2, "Particles move faster, collide more often, and more collisions have energy above the activation energy.", []),
  ]),
  q("chemical-reactions", "2", "medium", "The graph shows the volume of gas made over time.", [
    part("a", "Find the total volume of gas made.", 1, "60 cm³", []),
    part("b", "Find the average rate during the first 20 s.", 2, "1.5 cm³/s", ["30 cm³ in 20 s."]),
    part("c", "Why does the graph become flat?", 1, "One of the reactants has been used up.", []),
  ], { diagram: { kind: "graph", x: [0, 100, 20], y: [0, 70, 10], xLabel: "time / s", yLabel: "volume / cm³", curves: [{ f: (t) => 60 * (1 - Math.pow(0.5, t / 20)) }] } }),
  q("chemical-reactions", "3", "hard", "N₂ + 3H₂ ⇌ 2NH₃. The forward reaction is exothermic.", [
    part("a", "Explain the effect of raising the pressure on the yield of ammonia.", 2, "Yield increases: the equilibrium moves to the side with fewer moles of gas (4 → 2).", []),
    part("b", "Explain the effect of raising the temperature on the yield.", 2, "Yield decreases: the equilibrium moves in the endothermic (backward) direction.", []),
    part("c", "Why is a moderate temperature (about 450 °C) used anyway?", 1, "A lower temperature would make the reaction too slow; 450 °C is a compromise between rate and yield.", []),
  ]),
  q("chemical-reactions", "4", "medium", "2Mg + O₂ → 2MgO", [
    part("a", "Which substance is oxidised? Explain in terms of electrons.", 2, "Magnesium: it loses electrons (Mg → Mg²⁺ + 2e⁻).", []),
    part("b", "Name the oxidising agent.", 1, "Oxygen", []),
  ]),
  q("chemical-reactions", "5", "easy", "Blue hydrated copper(II) sulfate is heated.", [
    part("a", "What colour does it turn?", 1, "White", []),
    part("b", "What happens when water is added back? What does this show?", 2, "It turns blue again (and gets hot); the reaction is reversible, and it can be used to test for water.", []),
  ]),
  q("chemical-reactions", "6", "medium", undefined, [
    part("a", "What is a catalyst?", 1, "A substance that speeds up a reaction without being used up.", []),
    part("b", "How does a catalyst work?", 1, "It provides another reaction pathway with a lower activation energy.", []),
  ]),

  // ───────────── Acids, bases and salts ─────────────
  q("acids-bases-salts", "1", "easy", undefined, [
    part("a", "What is the pH of a neutral solution?", 1, "7", []),
    part("b", "Write the ionic equation for neutralisation.", 1, "H⁺ + OH⁻ → H₂O", []),
    part("c", "Name the salt formed from sulfuric acid and sodium hydroxide.", 1, "Sodium sulfate", []),
  ]),
  q("acids-bases-salts", "2", "medium", undefined, [
    part("", "Explain the difference between a strong acid and a weak acid.", 2, "A strong acid is fully ionised in water; a weak acid is only partly ionised.", []),
  ]),
  q("acids-bases-salts", "3", "hard", "A student makes copper(II) sulfate crystals from copper(II) oxide and dilute sulfuric acid.", [
    part("", "Describe the method.", 4, "Warm the acid; add copper(II) oxide until no more dissolves (excess); filter off the excess solid; heat the filtrate to evaporate some water; leave to cool and crystallise; filter and dry the crystals.", []),
  ]),
  q("acids-bases-salts", "4", "medium", "Barium sulfate is insoluble.", [
    part("a", "Name two solutions that could be mixed to make it.", 2, "Barium chloride (or nitrate) and sodium sulfate (or dilute sulfuric acid).", []),
    part("b", "Name the method and the steps after mixing.", 2, "Precipitation; filter, wash the solid with distilled water, then dry it.", []),
  ]),
  q("acids-bases-salts", "5", "medium", undefined, [
    part("a", "Classify these oxides as acidic, basic or amphoteric: CaO, SO₂, Al₂O₃.", 3, "CaO basic; SO₂ acidic; Al₂O₃ amphoteric", []),
    part("b", "Name a neutral oxide.", 1, "Carbon monoxide (or water)", []),
  ]),
  q("acids-bases-salts", "6", "medium", undefined, [
    part("a", "Describe the test for a carbonate.", 2, "Add dilute acid; it fizzes and the gas turns limewater milky (CO₂).", []),
    part("b", "Describe the test for a sulfate ion.", 2, "Add dilute nitric acid then barium nitrate (or chloride) solution: a white precipitate forms.", []),
    part("c", "Describe the test for a chloride ion.", 2, "Add dilute nitric acid then silver nitrate solution: a white precipitate forms.", []),
  ]),

  // ───────────── Periodic table ─────────────
  q("periodic-table", "1", "easy", "An element has the electronic configuration 2,8,7.", [
    part("a", "State its group and period.", 2, "Group VII, period 3", []),
    part("b", "Name the element.", 1, "Chlorine", []),
  ]),
  q("periodic-table", "2", "medium", "Potassium reacts with water.", [
    part("a", "Write the balanced equation.", 2, "2K + 2H₂O → 2KOH + H₂", []),
    part("b", "Explain why potassium reacts more vigorously than sodium.", 2, "Its outer electron is further from the nucleus (more shells), so it is lost more easily.", []),
  ]),
  q("periodic-table", "3", "medium", "Chlorine water is added to potassium bromide solution.", [
    part("a", "What is seen?", 1, "The solution turns orange (bromine forms).", []),
    part("b", "Write the equation.", 1, "Cl₂ + 2KBr → 2KCl + Br₂", []),
    part("c", "Would iodine react with potassium chloride? Explain.", 1, "No, because iodine is less reactive than chlorine.", []),
  ]),
  q("periodic-table", "4", "easy", undefined, [
    part("a", "Why are the noble gases unreactive?", 1, "They have a full outer shell of electrons.", []),
    part("b", "Give a use of argon and of helium.", 2, "Argon: filling light bulbs (inert atmosphere for welding). Helium: balloons/airships.", []),
  ]),
  q("periodic-table", "5", "medium", undefined, [
    part("", "State three properties of transition elements that are different from Group I metals.", 3, "Any three: high densities; high melting points; form coloured compounds; act as catalysts; have variable oxidation states.", []),
  ]),
  q("periodic-table", "6", "medium", undefined, [
    part("a", "How does the character of the elements change across period 3?", 1, "From metals on the left to non-metals on the right.", []),
    part("b", "What do elements in the same group have in common?", 1, "The same number of outer-shell electrons, so similar chemical properties.", []),
  ]),

  // ───────────── Metals ─────────────
  q("metals", "1", "easy", undefined, [
    part("", "Put these in order of reactivity, most reactive first: copper, magnesium, iron, potassium, zinc.", 2, "potassium, magnesium, zinc, iron, copper", []),
  ]),
  q("metals", "2", "medium", "Magnesium powder is added to blue copper(II) sulfate solution.", [
    part("a", "Describe two observations.", 2, "The blue colour fades; a brown/pink solid (copper) forms; the mixture gets warm.", []),
    part("b", "Write the equation.", 1, "Mg + CuSO₄ → MgSO₄ + Cu", []),
    part("c", "Explain why copper does not react with zinc sulfate solution.", 1, "Copper is less reactive than zinc, so it cannot displace it.", []),
  ]),
  q("metals", "3", "hard", "Iron is extracted in a blast furnace.", [
    part("a", "Write the equation for the reduction of iron(III) oxide by carbon monoxide.", 2, "Fe₂O₃ + 3CO → 2Fe + 3CO₂", []),
    part("b", "Explain the role of limestone.", 2, "It decomposes to calcium oxide, which reacts with acidic impurities (silicon dioxide) to form slag, which is removed.", []),
  ]),
  q("metals", "4", "medium", undefined, [
    part("a", "What two substances are needed for iron to rust?", 2, "Water and oxygen", []),
    part("b", "Explain how galvanising protects iron even when scratched.", 2, "The zinc coating is more reactive, so it corrodes instead of the iron (sacrificial protection).", []),
  ]),
  q("metals", "5", "medium", undefined, [
    part("a", "What is an alloy?", 1, "A mixture of a metal with other elements (usually other metals).", []),
    part("b", "Explain why alloys are harder than pure metals.", 2, "Different-sized atoms disrupt the regular layers, so the layers cannot slide over each other easily.", []),
  ]),
  q("metals", "6", "medium", "Copper(II) carbonate is heated.", [
    part("a", "Write the equation.", 1, "CuCO₃ → CuO + CO₂", []),
    part("b", "Sodium carbonate does not decompose when heated in a Bunsen flame. Why?", 1, "Sodium is much more reactive, so its carbonate is more thermally stable.", []),
  ]),

  // ───────────── Air and water ─────────────
  q("air-water", "1", "easy", undefined, [
    part("", "Give the approximate percentages of nitrogen and oxygen in clean, dry air.", 2, "Nitrogen 78%, oxygen 21%", []),
  ]),
  q("air-water", "2", "medium", undefined, [
    part("a", "How is carbon monoxide formed, and why is it dangerous?", 2, "From incomplete combustion of carbon-containing fuels; it is toxic because it stops blood carrying oxygen.", []),
    part("b", "How do sulfur dioxide and oxides of nitrogen cause acid rain?", 2, "They dissolve in rainwater (and react with oxygen) to form acids.", []),
    part("c", "Write the equation for a catalytic converter removing CO and NO.", 2, "2CO + 2NO → 2CO₂ + N₂", []),
  ]),
  q("air-water", "3", "medium", undefined, [
    part("a", "Name two greenhouse gases.", 2, "Carbon dioxide and methane", []),
    part("b", "Give two ways to reduce carbon dioxide emissions.", 2, "Any two: use renewable energy; burn less fossil fuel; improve energy efficiency; plant trees; use public transport.", []),
  ]),
  q("air-water", "4", "easy", undefined, [
    part("a", "Describe a chemical test for water.", 2, "Anhydrous copper(II) sulfate turns from white to blue (or cobalt(II) chloride paper turns from blue to pink).", []),
    part("b", "How can you show that water is pure?", 1, "It boils at exactly 100 °C (and freezes at 0 °C).", []),
    part("c", "Why is chlorine added to drinking water?", 1, "To kill bacteria.", []),
  ]),
  q("air-water", "5", "medium", undefined, [
    part("a", "Which three elements do NPK fertilisers supply?", 1, "Nitrogen, phosphorus, potassium", []),
    part("b", "Explain how fertilisers washed into rivers cause harm.", 3, "They cause algae to grow quickly (eutrophication); the algae die and are decomposed by bacteria that use up the dissolved oxygen, so fish die.", []),
  ]),
  q("air-water", "6", "medium", undefined, [
    part("", "Name two processes that add carbon dioxide to the air and one that removes it.", 3, "Add: respiration, combustion (also decomposition). Remove: photosynthesis.", []),
  ]),

  // ───────────── Organic chemistry ─────────────
  q("organic", "1", "easy", undefined, [
    part("a", "Write the general formula of the alkanes.", 1, "CₙH₂ₙ₊₂", []),
    part("b", "Give the formula of the alkane with 5 carbon atoms and name it.", 2, "C₅H₁₂, pentane", []),
    part("c", "What is a homologous series?", 2, "A family of compounds with the same general formula and functional group, similar chemical properties, and a trend in physical properties.", []),
  ]),
  q("organic", "2", "easy", undefined, [
    part("", "Describe a test to tell ethane from ethene.", 2, "Add bromine water: ethene turns it from orange to colourless; ethane leaves it orange.", []),
  ]),
  q("organic", "3", "medium", undefined, [
    part("a", "Complete: C₁₀H₂₂ → C₈H₁₈ + ____", 1, "C₂H₄", ["Count the atoms: 10 − 8 = 2 carbons, 22 − 18 = 4 hydrogens."]),
    part("b", "Give two reasons why cracking is carried out.", 2, "To make more of the smaller, more useful molecules such as petrol (demand is higher than supply) and to make alkenes for polymers.", []),
  ]),
  q("organic", "4", "medium", undefined, [
    part("a", "Write the equation for making ethanol by fermentation.", 2, "C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂", []),
    part("b", "Write the equation for making ethanol from ethene.", 1, "C₂H₄ + H₂O → C₂H₅OH (steam, catalyst)", []),
    part("c", "Give one advantage of each method.", 2, "Fermentation uses renewable sugar. Hydration of ethene is fast and gives pure ethanol continuously.", []),
  ]),
  q("organic", "5", "medium", undefined, [
    part("a", "Name the polymer made from ethene and the type of polymerisation.", 2, "Poly(ethene); addition polymerisation", []),
    part("b", "Give one problem caused by disposing of plastics.", 1, "They are non-biodegradable and fill landfill / harm wildlife; burning them gives toxic gases.", []),
  ]),
  q("organic", "6", "hard", undefined, [
    part("a", "Name the ester made from ethanoic acid and ethanol.", 1, "Ethyl ethanoate", []),
    part("b", "Name the two structural isomers with the formula C₄H₁₀.", 2, "Butane and methylpropane", []),
  ]),

  // ───────────── Experimental techniques ─────────────
  q("experimental-techniques", "1", "easy", undefined, [
    part("", "Name the most suitable apparatus to measure exactly 25.0 cm³ of a solution.", 1, "Volumetric pipette", []),
  ]),
  q("experimental-techniques", "2", "easy", undefined, [
    part("", "Describe how to get pure, dry salt from a mixture of salt and sand.", 3, "Add water and stir to dissolve the salt; filter to remove the sand; evaporate (or crystallise) the filtrate to get the salt.", []),
  ]),
  q("experimental-techniques", "3", "medium", "Ethanol (boiling point 78 °C) is separated from water.", [
    part("a", "Name the method.", 1, "Fractional distillation", []),
    part("b", "Where should the thermometer bulb be?", 1, "Level with the side arm leading to the condenser.", []),
  ]),
  q("experimental-techniques", "4", "medium", "In a chromatogram the solvent moved 7.0 cm and a spot moved 4.2 cm.", [
    part("a", "Find the Rf value.", 2, "0.60", ["4.2 ÷ 7.0."]),
    part("b", "How does the chromatogram show a substance is pure?", 1, "It gives only one spot.", []),
    part("c", "What is used to see colourless spots?", 1, "A locating agent (or UV light).", []),
  ], { diagram: { kind: "geo", width: 300, shapes: [{ t: "poly", pts: [[0, 0], [3, 0], [3, 9], [0, 9]] }, { t: "seg", a: [0, 1], b: [3, 1], dashed: true }, { t: "seg", a: [0, 8], b: [3, 8], dashed: true }, { t: "circle", c: [1.5, 5.2], r: 0.3, fill: true }, { t: "label", at: [3.4, 1], text: "start line", anchor: "start" }, { t: "label", at: [3.4, 8], text: "solvent front", anchor: "start" }, { t: "label", at: [7.5, 4.5], text: " " }] } }),
  q("experimental-techniques", "5", "easy", undefined, [
    part("a", "Describe the test for hydrogen.", 1, "A lighted splint gives a squeaky pop.", []),
    part("b", "Describe the test for oxygen.", 1, "It relights a glowing splint.", []),
    part("c", "Describe the test for ammonia.", 1, "It turns damp red litmus paper blue.", []),
    part("d", "Describe the test for chlorine.", 1, "It bleaches damp litmus paper.", []),
  ]),
  q("experimental-techniques", "6", "medium", "Aqueous sodium hydroxide is added to solutions of metal ions.", [
    part("a", "Which ion gives a blue precipitate?", 1, "Cu²⁺", []),
    part("b", "Which ion gives a red-brown precipitate?", 1, "Fe³⁺", []),
    part("c", "Two ions give white precipitates that dissolve in excess. Name them.", 2, "Zn²⁺ and Al³⁺", []),
  ]),

  // ───────────── Practical skills (Paper 4) ─────────────
  q("practical-skills", "1", "easy", "Apparatus and readings.", [
    part("a", "Name the apparatus used to put exactly 25.0 cm³ of sodium hydroxide solution into a conical flask.", 1, "A (volumetric) pipette. Not a burette alone or a measuring cylinder.", []),
    part("b", "A burette reads 1.20 cm³ at the start and 24.65 cm³ at the end. Calculate the volume added.", 1, "23.45 cm³", ["Titre = 24.65 − 1.20, written to two decimal places."]),
    part("c", "Suggest why a gas syringe is better than collecting carbon dioxide over water.", 1, "Carbon dioxide is slightly soluble in water, so some would dissolve and the measured volume would be too low.", []),
  ]),
  q("practical-skills", "2", "medium", "A titration. H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O", [
    part("a", "The titres are: rough 25.40 cm³, then 24.70, 25.10 and 24.60 cm³. Calculate the mean titre.", 2, "24.65 cm³", ["Use only the concordant titres (within 0.10 cm³): 24.70 and 24.60.", "(24.70 + 24.60) ÷ 2."]),
    part("b", "Why is the burette rinsed with the acid, and not with water, before it is filled?", 1, "Water left inside would dilute the acid, so its concentration would be lower and the titre too large.", []),
    part("c", "25.0 cm³ of NaOH is neutralised by 12.50 cm³ of 0.100 mol/dm³ H₂SO₄. Calculate the concentration of the NaOH.", 3, "0.100 mol/dm³", ["Moles H₂SO₄ = 0.100 × 12.50 ÷ 1000 = 0.00125.", "Moles NaOH = 2 × 0.00125 = 0.00250.", "Concentration = 0.00250 ÷ 0.0250."]),
  ]),
  q("practical-skills", "3", "medium", "Rate of reaction experiments.", [
    part("a", "Why does the graph of gas volume against time become horizontal?", 1, "The reaction has stopped because one reactant (e.g. the magnesium or the acid) has been used up.", []),
    part("b", "The same mass of marble is used as a powder instead of lumps. Describe how the graph changes.", 2, "It is steeper at the start and the reaction finishes sooner, but it levels off at the same final volume.", []),
    part("c", "In the mass-loss experiment, why is a cotton wool plug put in the neck of the flask?", 1, "It lets the carbon dioxide escape but stops acid spray escaping, so the mass lost is only gas.", []),
  ]),
  q("practical-skills", "4", "easy", "Temperature change experiments.", [
    part("a", "The initial temperature is 21.0 °C and the highest temperature is 28.5 °C. Give the temperature change and the type of reaction.", 2, "+7.5 °C; exothermic, because the temperature rose.", ["28.5 − 21.0 = +7.5 °C."]),
    part("b", "Why is the reaction done in a polystyrene cup with a lid instead of a glass beaker?", 1, "Polystyrene is an insulator, so less heat is lost to the surroundings, giving a more accurate temperature change.", []),
    part("c", "In a thermometric titration, the temperature falls after 25 cm³ of alkali has been added. Explain why.", 2, "All the acid has been neutralised, so no more heat is produced; the extra alkali added is cooler, so it lowers the temperature of the mixture.", []),
  ]),
  q("practical-skills", "5", "easy", "Tables and graphs.", [
    part("a", "A graph uses only the bottom-left quarter of the grid. Which mark is lost, and how is it fixed?", 2, "The scale mark. Choose a larger scale so the points cover more than half the grid in both directions.", []),
    part("b", "One point on a rates graph is well below the curve. What should be done with it?", 2, "Identify it as anomalous (circle it), ignore it when drawing the line of best fit, and repeat that reading.", []),
    part("c", "Describe how the graph is used to find the volume of gas at 45 s.", 1, "Draw a vertical line from 45 s on the x-axis to the curve, then a horizontal line across to the y-axis, and read the volume.", []),
  ]),
  q("practical-skills", "6", "medium", "Tests for cations.", [
    part("a", "Solution X gives a white precipitate with aqueous sodium hydroxide that dissolves in excess. With aqueous ammonia, the white precipitate does not dissolve in excess. Identify the cation.", 1, "Aluminium ion, Al³⁺.", []),
    part("b", "Describe how aqueous sodium hydroxide distinguishes iron(II) ions from iron(III) ions.", 2, "Iron(II) gives a green precipitate; iron(III) gives a red-brown precipitate. Both are insoluble in excess.", []),
    part("c", "Describe the test for the ammonium ion and give the result.", 2, "Add aqueous sodium hydroxide and warm; ammonia gas is given off, which turns damp red litmus paper blue.", []),
  ]),
  q("practical-skills", "7", "medium", "Tests for anions and gases.", [
    part("a", "Describe a test for sulfate ions and give the positive result.", 3, "Add dilute nitric acid, then aqueous barium nitrate: a white precipitate forms.", []),
    part("b", "Why is dilute nitric acid used, and not dilute hydrochloric acid, before adding silver nitrate?", 1, "Hydrochloric acid contains chloride ions, which would give a white precipitate with silver nitrate even if the sample had none.", []),
    part("c", "Solid Y fizzes with dilute acid and the gas turns limewater milky. Y gives a yellow flame test. Identify Y.", 2, "Sodium carbonate, Na₂CO₃: carbonate from the gas test, sodium from the yellow flame.", []),
  ]),
  q("practical-skills", "8", "easy", "Chromatography and purity.", [
    part("a", "A dye travels 3.6 cm and the solvent front travels 9.0 cm from the baseline. Calculate the Rf value.", 1, "0.40", ["Rf = 3.6 ÷ 9.0 (no units)."]),
    part("b", "Why is the baseline drawn in pencil and not in pen?", 1, "Pencil (graphite) does not dissolve in the solvent, but ink would dissolve and move up the paper, mixing with the spots.", []),
    part("c", "Pure compound Z melts at 80 °C. A sample melts between 76 °C and 79 °C. What does this show?", 1, "The sample is impure: it melts below 80 °C and over a range.", []),
  ]),
  q("practical-skills", "9", "hard", "Preparing salts and collecting gases.", [
    part("a", "Describe how to make pure, dry crystals of copper(II) sulfate from copper(II) oxide and dilute sulfuric acid.", 4, "Add copper(II) oxide to warm sulfuric acid until no more dissolves (it is in excess). Filter to remove the excess copper(II) oxide. Heat the filtrate until it is saturated (crystals form on a cold glass rod), then leave to cool. Filter off the crystals, wash with a little cold water and dry between filter papers.", []),
    part("b", "Which method is used to make barium sulfate, and why?", 2, "Precipitation, because barium sulfate is insoluble in water.", []),
    part("c", "How is ammonia collected, and why is it not collected over water?", 2, "By downward delivery (upward displacement of air), because it is less dense than air; it is very soluble in water, so it would dissolve.", []),
  ]),
  q("practical-skills", "10", "hard", "Errors, safety and planning.", [
    part("a", "Carbon dioxide is collected over water and the volume is lower than expected. Suggest one reason and one improvement.", 2, "Some carbon dioxide dissolves in the water (or escaped before the bung was put in). Use a gas syringe, or put the solid in a small tube and tip it over after sealing the flask.", []),
    part("b", "Why is ethanol heated in a water bath and not directly over a Bunsen flame?", 1, "Ethanol is flammable, so a naked flame could set it alight.", []),
    part("c", "Plan an experiment to find how temperature affects the rate of reaction between magnesium ribbon and dilute hydrochloric acid.", 4, "Use the same volume and concentration of acid each time (e.g. 50 cm³ of 1.0 mol/dm³). Warm the acid to different temperatures in a water bath and measure each with a thermometer. Add the same length or mass of magnesium and time how long it takes to disappear (or measure the gas volume over time). Repeat at each temperature and compare: the shortest time means the fastest rate.", []),
  ]),
];
