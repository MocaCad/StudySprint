import { findTopic, subjectById } from "./catalog";

type Difficulty = "easy" | "medium" | "hard";
type Mode = "conceptual" | "problem-solving";

interface PaperSource {
  paperId: string;
  paperLabel: string;
  year: number;
  month: string;
  questionNumber: string;
  markSchemeUrl: string;
}

interface CardSeed {
  id: string;
  subjectId: string;
  topicId: string;
  difficulty: Difficulty;
  mode: Mode;
  prompt: string;
  answer: string;
  /** What a mark scheme would reward: the specific points that earn credit. */
  demand: string;
  desmos?: string;
  /** Only set when the question has been checked against an official Cambridge mark scheme. */
  paper?: PaperSource;
}

export interface CardContent {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  topicId: string;
  topicName: string;
  prompt: string;
  answer: string;
  difficulty: Difficulty;
  questionMode: Mode;
  accent: string;
  sourceVerified: boolean;
  sourceLabel: string;
  sourcePaperId?: string;
  sourcePaperLabel?: string;
  sourceYear?: number;
  sourceMonth?: string;
  sourceQuestionNumber?: string;
  markSchemeUrl?: string;
  markSchemeDemand: string;
  desmosExpression?: string;
}

const PHYSICS_P21_2024 = "https://www.cambridgeinternational.org/Images/570602-june-2024-mark-scheme-paper-21.pdf";

const seeds: CardSeed[] = [
  // ───────────────────────────── Physics 5054 ─────────────────────────────
  { id: "physics-q1a", subjectId: "physics", topicId: "motion", difficulty: "easy", mode: "conceptual",
    prompt: "Using the distance–time graph from the June 2024 paper, identify where the ball accelerates and where it has constant speed.",
    answer: "Acceleration occurs where the gradient changes; constant speed occurs where the graph has a constant gradient. The official mark scheme places P in the accelerating regions and Q in the final constant-speed region.",
    demand: "Identify an accelerating region and a constant-speed region from the gradient of the distance–time graph.",
    paper: { paperId: "physics-2024-june-21", paperLabel: "Physics 5054/21 · May/June 2024", year: 2024, month: "June", questionNumber: "1(a)(i)", markSchemeUrl: PHYSICS_P21_2024 } },
  { id: "p-motion-1", subjectId: "physics", topicId: "motion", difficulty: "easy", mode: "conceptual",
    prompt: "State the difference between speed and velocity.",
    answer: "Speed is a scalar: distance travelled per unit time. Velocity is a vector: speed in a stated direction (rate of change of displacement).",
    demand: "Scalar vs vector, and velocity includes direction." },
  { id: "p-motion-2", subjectId: "physics", topicId: "motion", difficulty: "medium", mode: "problem-solving",
    prompt: "A car accelerates uniformly from 4.0 m/s to 16 m/s in 6.0 s. Calculate (a) its acceleration and (b) the distance it travels in this time.",
    answer: "(a) a = (v − u) / t = (16 − 4.0) / 6.0 = 2.0 m/s². (b) Distance = average speed × time = ((4.0 + 16) / 2) × 6.0 = 60 m (the area under the speed–time graph).",
    demand: "Correct equation, substitution and unit for each part; distance from average speed or area under graph." },
  { id: "p-motion-3", subjectId: "physics", topicId: "motion", difficulty: "hard", mode: "problem-solving",
    prompt: "A 1200 kg car travelling at 20 m/s brakes uniformly to rest in 40 m. Calculate the kinetic energy lost and the average braking force.",
    answer: "KE = ½mv² = ½ × 1200 × 20² = 240 000 J. Work done by brakes = KE lost, so F = W / d = 240 000 / 40 = 6000 N.",
    demand: "KE = ½mv² with correct squaring; link work done = force × distance to the KE lost; units J and N." },

  { id: "physics-q2a", subjectId: "physics", topicId: "thermal", difficulty: "medium", mode: "conceptual",
    prompt: "Explain, using particle ideas, why increasing the temperature of steam increases the pressure on a piston.",
    answer: "The particles move faster and have greater kinetic energy, causing more frequent impacts and/or larger momentum changes at the piston.",
    demand: "Link higher temperature to faster particles and then to more frequent/larger impacts on the piston.",
    paper: { paperId: "physics-2024-june-21", paperLabel: "Physics 5054/21 · May/June 2024", year: 2024, month: "June", questionNumber: "2(a)(ii)", markSchemeUrl: PHYSICS_P21_2024 } },
  { id: "p-thermal-1", subjectId: "physics", topicId: "thermal", difficulty: "medium", mode: "problem-solving",
    prompt: "Calculate the energy needed to raise the temperature of 0.50 kg of water from 20 °C to 80 °C. Specific heat capacity of water = 4200 J/(kg °C).",
    answer: "ΔE = mcΔθ = 0.50 × 4200 × (80 − 20) = 126 000 J (1.3 × 10⁵ J).",
    demand: "Use ΔE = mcΔθ with the temperature change (60 °C), not a final temperature; unit J." },
  { id: "p-thermal-2", subjectId: "physics", topicId: "thermal", difficulty: "easy", mode: "conceptual",
    prompt: "Explain why evaporation cools the liquid that remains.",
    answer: "The more energetic molecules escape from the surface. The average kinetic energy of the molecules left behind decreases, so the temperature of the remaining liquid falls.",
    demand: "Most energetic molecules leave; average kinetic energy of remaining molecules falls → lower temperature." },
  { id: "p-thermal-3", subjectId: "physics", topicId: "thermal", difficulty: "medium", mode: "conceptual",
    prompt: "Explain why metals are better thermal conductors than non-metals.",
    answer: "Metals contain free (delocalised) electrons. At the hot end they gain kinetic energy and move quickly through the metal, transferring energy to cooler regions. Non-metals rely only on slower lattice vibrations passed between neighbouring particles.",
    demand: "Free/delocalised electrons gain energy and move through the metal; contrast with lattice vibrations only." },

  { id: "p-waves-1", subjectId: "physics", topicId: "waves", difficulty: "easy", mode: "problem-solving",
    prompt: "A sound wave has a frequency of 680 Hz and travels at 340 m/s. Calculate its wavelength.",
    answer: "v = fλ, so λ = v / f = 340 / 680 = 0.50 m.",
    demand: "Rearrange v = fλ correctly; unit m." },
  { id: "p-waves-2", subjectId: "physics", topicId: "waves", difficulty: "medium", mode: "conceptual",
    prompt: "A ray of light passes at an angle from air into glass. Describe what happens to its speed, direction, frequency and wavelength.",
    answer: "Its speed decreases and it bends towards the normal (refraction). The frequency stays the same, so the wavelength decreases.",
    demand: "Slows down; bends towards the normal; frequency unchanged; wavelength decreases." },
  { id: "p-waves-3", subjectId: "physics", topicId: "waves", difficulty: "hard", mode: "problem-solving",
    prompt: "The refractive index of a glass is 1.5. Calculate the critical angle and state the two conditions for total internal reflection.",
    answer: "sin c = 1 / n = 1 / 1.5 = 0.667, so c ≈ 42°. Light must travel from the denser medium (glass) towards the less dense medium (air), and the angle of incidence must be greater than the critical angle.",
    demand: "sin c = 1/n with correct inverse sine; both conditions stated." },

  { id: "p-eq-1", subjectId: "physics", topicId: "electrical-quantities", difficulty: "easy", mode: "conceptual",
    prompt: "Define electric current and state its unit.",
    answer: "Current is the rate of flow of charge, I = Q / t. Its unit is the ampere (A).",
    demand: "‘Rate of flow of charge’ (not just ‘flow of charge’); ampere." },
  { id: "p-eq-2", subjectId: "physics", topicId: "electrical-quantities", difficulty: "medium", mode: "problem-solving",
    prompt: "A charge of 180 C passes a point in a circuit in 1.5 minutes. Calculate the current.",
    answer: "t = 1.5 × 60 = 90 s. I = Q / t = 180 / 90 = 2.0 A.",
    demand: "Convert minutes to seconds before using I = Q / t." },
  { id: "p-eq-3", subjectId: "physics", topicId: "electrical-quantities", difficulty: "medium", mode: "problem-solving",
    prompt: "A 2.0 kW kettle is connected to a 230 V supply for 3.0 minutes. Calculate the current and the energy transferred.",
    answer: "I = P / V = 2000 / 230 = 8.7 A. E = Pt = 2000 × 180 = 360 000 J (3.6 × 10⁵ J).",
    demand: "Convert kW to W and minutes to s; P = IV and E = Pt." },

  { id: "p-ec-1", subjectId: "physics", topicId: "electric-circuits", difficulty: "medium", mode: "problem-solving",
    prompt: "Resistors of 4.0 Ω and 12 Ω are connected in parallel. Calculate their combined resistance.",
    answer: "1/R = 1/4.0 + 1/12 = 3/12 + 1/12 = 4/12, so R = 3.0 Ω (less than the smallest resistor, as expected).",
    demand: "Reciprocal formula for parallel; remember to invert at the end." },
  { id: "p-ec-2", subjectId: "physics", topicId: "electric-circuits", difficulty: "medium", mode: "problem-solving",
    prompt: "A 6.0 V battery is connected to 2.0 Ω and 4.0 Ω resistors in series. Calculate the current and the p.d. across the 4.0 Ω resistor.",
    answer: "Total R = 6.0 Ω, so I = V / R = 6.0 / 6.0 = 1.0 A. p.d. across 4.0 Ω = IR = 1.0 × 4.0 = 4.0 V.",
    demand: "Add series resistances; same current through both; V = IR." },
  { id: "p-ec-3", subjectId: "physics", topicId: "electric-circuits", difficulty: "hard", mode: "conceptual",
    prompt: "A light-dependent resistor (LDR) and a fixed resistor form a potential divider. Explain how the p.d. across the fixed resistor changes when the light gets brighter.",
    answer: "The LDR's resistance decreases as light intensity increases. It therefore takes a smaller share of the supply p.d., so the p.d. across the fixed resistor increases.",
    demand: "LDR resistance falls with more light; p.d. shared in ratio of resistances; fixed-resistor p.d. rises." },

  { id: "p-em-1", subjectId: "physics", topicId: "electromagnetic-effects", difficulty: "easy", mode: "conceptual",
    prompt: "State three ways of increasing the e.m.f. induced when a magnet is pushed into a coil.",
    answer: "Move the magnet faster, use a stronger magnet, or use a coil with more turns.",
    demand: "Any three: faster relative motion, stronger magnet, more turns." },
  { id: "p-em-2", subjectId: "physics", topicId: "electromagnetic-effects", difficulty: "medium", mode: "problem-solving",
    prompt: "A transformer has 200 turns on the primary and 4000 turns on the secondary. The primary voltage is 12 V. Calculate the secondary voltage and name the type of transformer.",
    answer: "Vs / Vp = Ns / Np, so Vs = 12 × 4000 / 200 = 240 V. It is a step-up transformer.",
    demand: "Turns-ratio equation; step-up because Ns > Np." },
  { id: "p-em-3", subjectId: "physics", topicId: "electromagnetic-effects", difficulty: "hard", mode: "conceptual",
    prompt: "Explain why electrical energy is transmitted across the grid at a very high voltage.",
    answer: "For the same power (P = IV), a higher voltage means a smaller current. Power lost as heat in the cables is P = I²R, so a smaller current greatly reduces energy losses (and allows thinner, cheaper cables).",
    demand: "High V → low I for the same power; loss = I²R; therefore less energy wasted." },

  { id: "p-nuc-1", subjectId: "physics", topicId: "nuclear-physics", difficulty: "easy", mode: "conceptual",
    prompt: "Compare alpha, beta and gamma radiation in terms of their nature and how penetrating they are.",
    answer: "Alpha: helium nucleus (2 protons + 2 neutrons), most ionising, stopped by paper. Beta: fast electron from the nucleus, stopped by a few mm of aluminium. Gamma: electromagnetic wave, least ionising, only reduced by thick lead or concrete.",
    demand: "Correct nature of each; correct penetration order and absorbers." },
  { id: "p-nuc-2", subjectId: "physics", topicId: "nuclear-physics", difficulty: "medium", mode: "problem-solving",
    prompt: "The activity of a sample falls from 800 Bq to 100 Bq in 36 hours. Calculate its half-life.",
    answer: "800 → 400 → 200 → 100 is three half-lives. Half-life = 36 / 3 = 12 hours.",
    demand: "Count halvings; divide total time by number of half-lives." },
  { id: "p-nuc-3", subjectId: "physics", topicId: "nuclear-physics", difficulty: "medium", mode: "conceptual",
    prompt: "When a nucleus emits a β⁻ particle, what happens to its nucleon number and its proton number? Explain.",
    answer: "Nucleon number stays the same; proton number increases by 1. A neutron changes into a proton and an electron, and the electron is emitted.",
    demand: "Nucleon number unchanged; proton number +1; neutron → proton + electron." },

  { id: "p-space-1", subjectId: "physics", topicId: "space-physics", difficulty: "easy", mode: "conceptual",
    prompt: "Explain why the Sun appears to rise and set each day, and why we have seasons.",
    answer: "Day and night: the Earth rotates on its axis about once every 24 hours. Seasons: the Earth's axis is tilted, so as it orbits the Sun each hemisphere in turn is tilted towards the Sun and receives more intense sunlight.",
    demand: "Rotation on axis for day/night; tilted axis during orbit for seasons (not distance from the Sun)." },
  { id: "p-space-2", subjectId: "physics", topicId: "space-physics", difficulty: "medium", mode: "conceptual",
    prompt: "State what is meant by a light-year and explain why it is used.",
    answer: "A light-year is the distance travelled by light in a vacuum in one year (about 9.5 × 10¹⁵ m). It is used because distances in space are so large that metres or kilometres would give inconveniently large numbers.",
    demand: "It is a distance, not a time; light in one year." },
  { id: "p-space-3", subjectId: "physics", topicId: "space-physics", difficulty: "hard", mode: "conceptual",
    prompt: "Light from distant galaxies is redshifted. Explain what this shows and how it supports the Big Bang theory.",
    answer: "The observed wavelengths are longer than those emitted, so the galaxies are moving away from us. More distant galaxies show greater redshift, so they recede faster: the Universe is expanding, which suggests it began from a single point (the Big Bang).",
    demand: "Wavelength increased → receding; redshift increases with distance → expansion → Big Bang." },

  // ───────────────────────────── Chemistry 5070 ─────────────────────────────
  { id: "c-som-1", subjectId: "chemistry", topicId: "particulate-nature", difficulty: "easy", mode: "conceptual",
    prompt: "Describe the arrangement and motion of the particles in a liquid.",
    answer: "Particles are close together in an irregular arrangement. They move randomly and slide past one another.",
    demand: "Close together; irregular/random arrangement; move past each other." },
  { id: "c-som-2", subjectId: "chemistry", topicId: "particulate-nature", difficulty: "medium", mode: "conceptual",
    prompt: "Ammonia gas (Mr = 17) and hydrogen chloride gas (Mr = 36.5) are released at opposite ends of a tube. Explain where the white ring of ammonium chloride forms.",
    answer: "Nearer the hydrogen chloride end. Ammonia has a lower relative molecular mass, so its molecules move faster and diffuse further in the same time.",
    demand: "Lower Mr → faster diffusion → ring closer to the HCl end." },

  { id: "c-aec-1", subjectId: "chemistry", topicId: "atoms-elements-compounds", difficulty: "easy", mode: "conceptual",
    prompt: "State the number of protons, neutrons and electrons in an atom of chlorine-37 (proton number 17). What are isotopes?",
    answer: "17 protons, 20 neutrons, 17 electrons. Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons.",
    demand: "Neutrons = nucleon number − proton number; correct isotope definition." },
  { id: "c-aec-2", subjectId: "chemistry", topicId: "atoms-elements-compounds", difficulty: "medium", mode: "conceptual",
    prompt: "Explain why sodium chloride has a high melting point.",
    answer: "It has a giant ionic lattice with strong electrostatic attraction between oppositely charged ions (Na⁺ and Cl⁻). A lot of energy is needed to overcome these forces.",
    demand: "Giant lattice; strong electrostatic attraction between oppositely charged ions; much energy to overcome." },
  { id: "c-aec-3", subjectId: "chemistry", topicId: "atoms-elements-compounds", difficulty: "hard", mode: "conceptual",
    prompt: "Explain why graphite conducts electricity but diamond does not.",
    answer: "In graphite each carbon is covalently bonded to three others, leaving one delocalised electron per atom that can move through the structure and carry charge. In diamond every outer electron is used in four covalent bonds, so there are no mobile electrons.",
    demand: "Graphite: 3 bonds, delocalised electrons free to move. Diamond: 4 bonds, no free electrons." },

  { id: "c-st-1", subjectId: "chemistry", topicId: "stoichiometry", difficulty: "medium", mode: "problem-solving",
    prompt: "Calculate the mass of carbon dioxide produced when 25 g of calcium carbonate is heated. CaCO₃ → CaO + CO₂ (Ar: Ca = 40, C = 12, O = 16)",
    answer: "Mr CaCO₃ = 100, so moles = 25 / 100 = 0.25 mol. Mole ratio 1 : 1, so 0.25 mol CO₂ × 44 = 11 g.",
    demand: "Moles from mass ÷ Mr; use the 1 : 1 ratio; mass = moles × Mr of CO₂." },
  { id: "c-st-2", subjectId: "chemistry", topicId: "stoichiometry", difficulty: "hard", mode: "problem-solving",
    prompt: "Calculate the volume of hydrogen at r.t.p. produced when 4.8 g of magnesium reacts with excess hydrochloric acid. (Ar: Mg = 24; molar gas volume = 24 dm³ at r.t.p.)",
    answer: "Mg + 2HCl → MgCl₂ + H₂. Moles Mg = 4.8 / 24 = 0.20 mol → 0.20 mol H₂. Volume = 0.20 × 24 = 4.8 dm³.",
    demand: "Balanced equation; mole ratio Mg : H₂ = 1 : 1; volume = moles × 24 dm³." },
  { id: "c-st-3", subjectId: "chemistry", topicId: "stoichiometry", difficulty: "medium", mode: "problem-solving",
    prompt: "4.0 g of sodium hydroxide (Mr = 40) is dissolved to make 250 cm³ of solution. Calculate its concentration in mol/dm³.",
    answer: "Moles = 4.0 / 40 = 0.10 mol. Volume = 0.250 dm³. Concentration = 0.10 / 0.250 = 0.40 mol/dm³.",
    demand: "Convert cm³ to dm³; concentration = moles ÷ volume." },

  { id: "c-el-1", subjectId: "chemistry", topicId: "electricity-chemistry", difficulty: "medium", mode: "conceptual",
    prompt: "Concentrated aqueous sodium chloride is electrolysed using inert electrodes. Name the product at each electrode and what remains in solution.",
    answer: "Cathode (−): hydrogen. Anode (+): chlorine. Sodium hydroxide remains in solution.",
    demand: "H₂ at cathode (H⁺ discharged, not Na⁺); Cl₂ at anode (concentrated chloride); NaOH left." },
  { id: "c-el-2", subjectId: "chemistry", topicId: "electricity-chemistry", difficulty: "hard", mode: "conceptual",
    prompt: "Molten lead(II) bromide is electrolysed. Write the half-equation at the cathode and explain why the compound must be molten.",
    answer: "Pb²⁺ + 2e⁻ → Pb. In the solid the ions are held in a fixed lattice; when molten they are free to move to the electrodes and carry the current.",
    demand: "Correctly balanced half-equation; ions must be mobile to conduct." },

  { id: "c-en-1", subjectId: "chemistry", topicId: "chemical-energetics", difficulty: "easy", mode: "conceptual",
    prompt: "Distinguish between exothermic and endothermic reactions, including the sign of ΔH.",
    answer: "Exothermic reactions transfer thermal energy to the surroundings, so the temperature rises and ΔH is negative. Endothermic reactions take in thermal energy from the surroundings, so the temperature falls and ΔH is positive.",
    demand: "Direction of energy transfer; temperature change; sign of ΔH." },
  { id: "c-en-2", subjectId: "chemistry", topicId: "chemical-energetics", difficulty: "hard", mode: "conceptual",
    prompt: "In terms of bond breaking and bond making, explain why a combustion reaction is exothermic.",
    answer: "Breaking bonds in the reactants absorbs energy (endothermic); making bonds in the products releases energy (exothermic). More energy is released forming the new bonds than is absorbed breaking the old ones, so overall energy is released.",
    demand: "Breaking = endothermic, making = exothermic; compare the two amounts." },

  { id: "c-cr-1", subjectId: "chemistry", topicId: "chemical-reactions", difficulty: "medium", mode: "conceptual",
    prompt: "Use collision theory to explain why increasing the temperature increases the rate of a reaction.",
    answer: "Particles gain kinetic energy and move faster, so they collide more frequently, and a greater proportion of collisions have energy equal to or greater than the activation energy. There are more successful collisions per unit time.",
    demand: "More kinetic energy; more frequent collisions; more collisions ≥ Ea; more successful collisions per second." },
  { id: "c-cr-2", subjectId: "chemistry", topicId: "chemical-reactions", difficulty: "medium", mode: "conceptual",
    prompt: "Explain how a catalyst increases the rate of a reaction.",
    answer: "It provides an alternative reaction pathway with a lower activation energy, so more collisions are successful. The catalyst is not used up.",
    demand: "Alternative pathway; lower activation energy; not consumed." },
  { id: "c-cr-3", subjectId: "chemistry", topicId: "chemical-reactions", difficulty: "hard", mode: "conceptual",
    prompt: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH negative. State and explain the effect of increasing the pressure on the yield of ammonia.",
    answer: "The yield increases. The position of equilibrium shifts to the right, the side with fewer moles of gas (2 compared with 4), which reduces the pressure.",
    demand: "Yield increases; equilibrium shifts to the side with fewer gas molecules; count the moles." },

  { id: "c-abs-1", subjectId: "chemistry", topicId: "acids-bases-salts", difficulty: "medium", mode: "conceptual",
    prompt: "Describe how to prepare pure, dry crystals of copper(II) sulfate from copper(II) oxide.",
    answer: "Warm dilute sulfuric acid and add copper(II) oxide until it is in excess (no more dissolves). Filter off the excess oxide. Heat the filtrate to evaporate some water until crystallisation point, then leave to cool. Filter off the crystals and dry them between filter papers.",
    demand: "Excess insoluble base; filter; evaporate to crystallisation point (not to dryness); cool; filter and dry." },
  { id: "c-abs-2", subjectId: "chemistry", topicId: "acids-bases-salts", difficulty: "easy", mode: "conceptual",
    prompt: "Define an acid in terms of proton transfer, and explain the difference between a strong and a weak acid.",
    answer: "An acid is a proton (H⁺) donor. A strong acid is completely ionised in water; a weak acid is only partially ionised.",
    demand: "Proton donor; complete vs partial ionisation (not concentration)." },

  { id: "c-pt-1", subjectId: "chemistry", topicId: "periodic-table", difficulty: "medium", mode: "conceptual",
    prompt: "Describe and explain the trend in reactivity of the Group I metals down the group.",
    answer: "Reactivity increases down the group. The outer electron is further from the nucleus and more shielded, so it is less strongly attracted and lost more easily.",
    demand: "Increases; outer electron further away / more shielding; lost more easily." },
  { id: "c-pt-2", subjectId: "chemistry", topicId: "periodic-table", difficulty: "medium", mode: "conceptual",
    prompt: "Chlorine water is added to aqueous potassium bromide. State what you would observe, write the equation and explain.",
    answer: "The solution turns orange/brown. Cl₂ + 2KBr → 2KCl + Br₂. Chlorine is more reactive than bromine, so it displaces bromine from its compound.",
    demand: "Colour change; balanced equation; chlorine more reactive → displacement." },

  { id: "c-met-1", subjectId: "chemistry", topicId: "metals", difficulty: "medium", mode: "conceptual",
    prompt: "Explain why aluminium is extracted by electrolysis but iron is extracted by heating with carbon.",
    answer: "Aluminium is more reactive than carbon, so carbon cannot remove oxygen from aluminium oxide. Iron is less reactive than carbon, so carbon (as carbon monoxide) can reduce iron oxide.",
    demand: "Position relative to carbon in the reactivity series; reduction of the oxide." },
  { id: "c-met-2", subjectId: "chemistry", topicId: "metals", difficulty: "medium", mode: "conceptual",
    prompt: "Explain why alloys are harder than the pure metals they are made from.",
    answer: "Atoms of a different size disrupt the regular arrangement of layers, so the layers cannot slide over each other as easily.",
    demand: "Different-sized atoms; distort layers; layers cannot slide easily." },
  { id: "c-met-3", subjectId: "chemistry", topicId: "metals", difficulty: "easy", mode: "conceptual",
    prompt: "State the two substances needed for iron to rust, and give two methods of preventing rusting.",
    answer: "Water and oxygen. Prevention: painting, greasing/oiling, plastic coating, galvanising (zinc coating) or sacrificial protection.",
    demand: "Both water and oxygen; two valid barrier or sacrificial methods." },

  { id: "c-env-1", subjectId: "chemistry", topicId: "air-water", difficulty: "medium", mode: "conceptual",
    prompt: "Name two greenhouse gases and explain how they contribute to climate change.",
    answer: "Carbon dioxide and methane. They absorb infrared (thermal) radiation emitted from the Earth's surface and re-emit it, reducing energy loss to space, so the average temperature of the atmosphere increases.",
    demand: "Two correct gases; absorb/trap infrared radiation; leads to increased average temperature." },
  { id: "c-env-2", subjectId: "chemistry", topicId: "air-water", difficulty: "easy", mode: "conceptual",
    prompt: "Give a chemical test for water and a physical test for its purity.",
    answer: "Chemical: anhydrous copper(II) sulfate turns from white to blue (or anhydrous cobalt(II) chloride turns blue to pink). Physical: pure water boils at exactly 100 °C (and melts at 0 °C).",
    demand: "Correct reagent with correct colour change; boiling/melting point for purity." },

  { id: "chemistry-q2a", subjectId: "chemistry", topicId: "organic", difficulty: "hard", mode: "problem-solving",
    prompt: "For the June 2024 chemistry paper, write the balanced equation for calcium carbide reacting with water to form calcium hydroxide and ethyne.",
    answer: "CaC₂ + 2H₂O → Ca(OH)₂ + C₂H₂.",
    demand: "Use the correct calcium hydroxide formula and balance the complete equation.",
    paper: { paperId: "chemistry-2024-june-21", paperLabel: "Chemistry 5070/21 · May/June 2024", year: 2024, month: "June", questionNumber: "2(a)", markSchemeUrl: "https://www.cambridgeinternational.org/Images/570377-june-2024-mark-scheme-paper-21.pdf" } },
  { id: "c-org-1", subjectId: "chemistry", topicId: "organic", difficulty: "medium", mode: "conceptual",
    prompt: "Describe a test to distinguish an alkene from an alkane.",
    answer: "Add bromine water. With an alkene it turns from orange to colourless; with an alkane it stays orange.",
    demand: "Reagent, both observations, and which compound gives which." },
  { id: "c-org-2", subjectId: "chemistry", topicId: "organic", difficulty: "hard", mode: "conceptual",
    prompt: "Ethanol can be made by fermentation of glucose or by the catalytic addition of steam to ethene. Give one advantage of each method.",
    answer: "Fermentation uses a renewable raw material (sugar from plants) and needs only a low temperature. Hydration of ethene is a fast, continuous process that gives a purer product with a higher yield.",
    demand: "One valid, comparative advantage for each process." },

  { id: "p-p4-1", subjectId: "physics", topicId: "practical-skills", difficulty: "easy", mode: "conceptual",
    prompt: "Why is the time for 20 oscillations measured instead of the time for one?",
    answer: "One oscillation is too short to time accurately; timing 20 and dividing by 20 reduces the effect of reaction time on the period.",
    demand: "Reaction time named, and dividing by 20." },
  { id: "p-p4-2", subjectId: "physics", topicId: "practical-skills", difficulty: "easy", mode: "conceptual",
    prompt: "A force meter reads 0.2 N with nothing hanging on it. What kind of error is this, and how is it dealt with?",
    answer: "A zero error, which is systematic: subtract 0.2 N from every reading. Repeating does not remove it.",
    demand: "Zero / systematic error, and subtract it from each reading." },
  { id: "p-p4-3", subjectId: "physics", topicId: "practical-skills", difficulty: "medium", mode: "conceptual",
    prompt: "State the 10% rule for deciding whether two results agree.",
    answer: "Find the difference ÷ the mean × 100. If it is less than 10%, the results agree within the limits of experimental accuracy.",
    demand: "Difference compared with the mean, and the 10% limit." },
  { id: "p-p4-4", subjectId: "physics", topicId: "practical-skills", difficulty: "medium", mode: "conceptual",
    prompt: "How is a gradient found from a straight-line graph so that it scores full marks?",
    answer: "Draw a large triangle using more than half the line, read Δy and Δx from the line (not the table), write them down, and give Δy ÷ Δx with its unit.",
    demand: "Large triangle, values from the line, and a unit." },
  { id: "p-p4-5", subjectId: "physics", topicId: "practical-skills", difficulty: "easy", mode: "conceptual",
    prompt: "In a refraction experiment, why are the optics pins placed at least 5 cm apart, and which part of each pin is lined up?",
    answer: "A small error in placing a pin then gives a smaller error in the ray's direction. The bases of the pins are lined up, because the pins may not be vertical.",
    demand: "Smaller direction error; line up the bases." },
  { id: "p-p4-6", subjectId: "physics", topicId: "practical-skills", difficulty: "medium", mode: "conceptual",
    prompt: "Name the four things a results table and graph are marked on, besides the readings themselves.",
    answer: "Table: headings with quantity / unit and the same decimal places down a column. Graph: labelled axes with units, a scale filling more than half the grid, points plotted to half a square, and a thin best-fit line.",
    demand: "Units in headings, consistent decimal places, axes, scale, plotting, line." },
  { id: "c-p4-1", subjectId: "chemistry", topicId: "practical-skills", difficulty: "easy", mode: "conceptual",
    prompt: "How is a burette reading written, and which titres are used for the mean?",
    answer: "To two decimal places ending in 0 or 5 (e.g. 24.50 cm³). The mean uses only concordant titres, within 0.10 cm³ of each other; never the rough titre.",
    demand: "2 d.p. ending in 0 or 5; concordant within 0.10 cm³; rough excluded." },
  { id: "c-p4-2", subjectId: "chemistry", topicId: "practical-skills", difficulty: "easy", mode: "conceptual",
    prompt: "What colour is methyl orange in acid, in alkali, and at the end point?",
    answer: "Red in acid, yellow in alkali, orange at the end point.",
    demand: "All three colours in the right places." },
  { id: "c-p4-3", subjectId: "chemistry", topicId: "practical-skills", difficulty: "medium", mode: "conceptual",
    prompt: "How do aqueous sodium hydroxide and aqueous ammonia tell Al³⁺ from Zn²⁺?",
    answer: "Both give a white precipitate that dissolves in excess NaOH. With excess aqueous ammonia the zinc precipitate dissolves, but the aluminium precipitate does not.",
    demand: "Same with NaOH; ammonia in excess separates them, Zn²⁺ dissolves." },
  { id: "c-p4-4", subjectId: "chemistry", topicId: "practical-skills", difficulty: "medium", mode: "conceptual",
    prompt: "Why is the sample acidified with dilute nitric acid, not hydrochloric or sulfuric acid, before the halide and sulfate tests?",
    answer: "The acid removes carbonate ions, which would also give a precipitate. Hydrochloric acid adds chloride ions and sulfuric acid adds sulfate ions, which would give a false positive.",
    demand: "Removes carbonate; HCl/H₂SO₄ add the ion being tested for." },
  { id: "c-p4-5", subjectId: "chemistry", topicId: "practical-skills", difficulty: "medium", mode: "conceptual",
    prompt: "Choose the method to make (a) copper(II) sulfate from copper(II) oxide, (b) sodium chloride from sodium hydroxide, (c) barium sulfate.",
    answer: "(a) Excess solid + acid, filter, crystallise. (b) Titration, then repeat without indicator and crystallise. (c) Precipitation: mix two solutions, filter, wash and dry the residue.",
    demand: "Insoluble base → excess solid; two solutions → titration; insoluble salt → precipitation." },
  { id: "c-p4-6", subjectId: "chemistry", topicId: "practical-skills", difficulty: "easy", mode: "conceptual",
    prompt: "In a rates question, the graph of gas volume against time levels off. Why, and what does a steeper curve mean?",
    answer: "It levels off because one reactant (the limiting reactant) has been used up. A steeper curve means a faster rate; with the same limiting amount it levels off at the same volume.",
    demand: "Reactant used up; steeper = faster; same final volume." },

  { id: "c-exp-1", subjectId: "chemistry", topicId: "experimental-techniques", difficulty: "medium", mode: "conceptual",
    prompt: "How does paper chromatography show whether a substance is pure? How is the Rf value calculated?",
    answer: "A pure substance gives a single spot. Rf = distance moved by the spot ÷ distance moved by the solvent front (both measured from the baseline).",
    demand: "Single spot for pure; correct Rf ratio from the baseline." },
  { id: "c-exp-2", subjectId: "chemistry", topicId: "experimental-techniques", difficulty: "medium", mode: "conceptual",
    prompt: "Describe the test for ammonium ions.",
    answer: "Add aqueous sodium hydroxide and warm. Ammonia gas is given off, which turns damp red litmus paper blue.",
    demand: "NaOH and warm; ammonia produced; damp red litmus → blue." },

  // ───────────────────────────── Mathematics 4024 ─────────────────────────────
  { id: "m-num-1", subjectId: "maths", topicId: "number", difficulty: "easy", mode: "problem-solving",
    prompt: "Write 0.000 304 7 in standard form, correct to 2 significant figures.",
    answer: "⟦3.0 × 10⁻⁴⟧.",
    demand: "Correct rounding to 2 s.f. (keep the trailing zero) and negative power of 10." },
  { id: "m-num-2", subjectId: "maths", topicId: "number", difficulty: "medium", mode: "problem-solving",
    prompt: "After a 15% increase, the price of a jacket is $69. Find the original price.",
    answer: "Original ⟦× 1.15 = 69⟧, so original = ⟦69 ÷ 1.15 = $60⟧.",
    demand: "Reverse percentage: divide by 1.15 (not subtract 15% of 69)." },
  { id: "m-num-3", subjectId: "maths", topicId: "number", difficulty: "medium", mode: "problem-solving",
    prompt: "Find the highest common factor (HCF) and lowest common multiple (LCM) of 84 and 90.",
    answer: "⟦84 = 2² × 3 × 7⟧ and ⟦90 = 2 × 3² × 5⟧. ⟦HCF = 2 × 3 = 6⟧. ⟦LCM = 2² × 3² × 5 × 7 = 1260⟧.",
    demand: "Prime factorisation; lowest powers for HCF, highest powers for LCM." },

  { id: "m-set-1", subjectId: "maths", topicId: "set-language", difficulty: "medium", mode: "problem-solving",
    prompt: "In a class of 30 students, 18 study French, 15 study Spanish and 5 study neither. How many study both?",
    answer: "⟦30 − 5 = 25⟧ study at least one. ⟦18 + 15 − x = 25⟧, so ⟦x = 8⟧.",
    demand: "Subtract ‘neither’ first; use n(A ∪ B) = n(A) + n(B) − n(A ∩ B)." },
  { id: "m-set-2", subjectId: "maths", topicId: "set-language", difficulty: "easy", mode: "problem-solving",
    prompt: "A = {1, 2, 3, 4, 6} and B = {2, 4, 5, 6}. List A ∩ B and A ∪ B, and find ⟦n(A ∪ B)⟧.",
    answer: "A ∩ B = {2, 4, 6}. A ∪ B = {1, 2, 3, 4, 5, 6}. ⟦n(A ∪ B) = 6⟧.",
    demand: "Intersection = in both; union = in either; n() counts elements." },

  { id: "maths-q8ii", subjectId: "maths", topicId: "algebra", difficulty: "hard", mode: "problem-solving",
    prompt: "For the June 2024 Mathematics D paper, use the graph of ⟦y = 2^(x−2)⟧ to solve ⟦2^(x−2) = 100/x + 3⟧.",
    answer: "Use the given exponential curve and draw the suitable comparison line; the x-coordinate of the intersection gives the required solution.",
    demand: "Plot the exponential relationship and use the appropriate comparison line to obtain the solution from the graph.",
    desmos: "y=2^(x-2)",
    paper: { paperId: "maths-2024-june-21", paperLabel: "Mathematics D 4024/21 · May/June 2024", year: 2024, month: "June", questionNumber: "8(a)(ii)–(b)", markSchemeUrl: "https://www.cambridgeinternational.org/Images/526138-june-2024-mark-scheme-paper-21.pdf" } },
  { id: "m-alg-1", subjectId: "maths", topicId: "algebra", difficulty: "medium", mode: "problem-solving",
    prompt: "Solve the simultaneous equations ⟦3x + 2y = 12⟧ and ⟦x − y = −1⟧.",
    answer: "From the second, ⟦x = y − 1⟧. Substitute: ⟦3(y − 1) + 2y = 12 → 5y = 15 → y = 3⟧, ⟦x = 2⟧. Check: ⟦3(2) + 2(3) = 12⟧ ✓.",
    demand: "Correct elimination or substitution; both values; check in the original equation.",
    desmos: "3x+2y=12" },
  { id: "m-alg-2", subjectId: "maths", topicId: "algebra", difficulty: "hard", mode: "problem-solving",
    prompt: "Solve ⟦2x² − 5x − 3 = 0⟧.",
    answer: "⟦(2x + 1)(x − 3) = 0⟧, so ⟦x = 3⟧ or ⟦x = −½⟧.",
    demand: "Correct factorisation (or quadratic formula); both roots.",
    desmos: "y=2x^2-5x-3" },
  { id: "m-alg-3", subjectId: "maths", topicId: "algebra", difficulty: "medium", mode: "problem-solving",
    prompt: "Make r the subject of ⟦V = (4/3)πr³⟧.",
    answer: "⟦3V = 4πr³ → r³ = 3V / (4π) → r = ∛(3V / (4π))⟧.",
    demand: "Clear fractions, isolate r³, then take the cube root." },

  { id: "m-cg-1", subjectId: "maths", topicId: "coordinate-geometry", difficulty: "medium", mode: "problem-solving",
    prompt: "Find the equation of the straight line through (2, 5) and (6, 13).",
    answer: "Gradient = ⟦(13 − 5) / (6 − 2) = 2⟧. Using (2, 5): ⟦5 = 2(2) + c → c = 1⟧. ⟦y = 2x + 1⟧.",
    demand: "Gradient = change in y ÷ change in x; substitute a point to find c.",
    desmos: "y=2x+1" },
  { id: "m-cg-2", subjectId: "maths", topicId: "coordinate-geometry", difficulty: "hard", mode: "problem-solving",
    prompt: "Find the equation of the line perpendicular to ⟦y = 2x + 1⟧ that passes through (4, 3).",
    answer: "Perpendicular gradient = ⟦−1/2⟧. ⟦3 = −½(4) + c → c = 5⟧. ⟦y = −½x + 5⟧.",
    demand: "Negative reciprocal gradient; substitute the point.",
    desmos: "y=-0.5x+5" },
  { id: "m-cg-3", subjectId: "maths", topicId: "coordinate-geometry", difficulty: "easy", mode: "problem-solving",
    prompt: "A is (1, 2) and B is (7, 10). Find the midpoint of AB and the length of AB.",
    answer: "Midpoint = ⟦((1 + 7)/2, (2 + 10)/2) = (4, 6)⟧. Length = ⟦√(6² + 8²) = √100 = 10⟧.",
    demand: "Average the coordinates; Pythagoras on the differences." },

  { id: "m-geo-1", subjectId: "maths", topicId: "geometry", difficulty: "easy", mode: "problem-solving",
    prompt: "Find the size of one interior angle of a regular hexagon.",
    answer: "Exterior angle = ⟦360° ÷ 6 = 60°⟧. Interior angle = 180° − 60° = 120°.",
    demand: "Exterior angles sum to 360°; interior + exterior = 180°." },
  { id: "m-geo-2", subjectId: "maths", topicId: "geometry", difficulty: "hard", mode: "problem-solving",
    prompt: "AB is a diameter of a circle and C is a point on the circumference. Angle ⟦CAB = 34°⟧. Find angle ABC, giving a reason for each step.",
    answer: "Angle ACB = 90° (angle in a semicircle). Angle ABC = 180° − 90° − 34° = 56° (angles in a triangle sum to 180°).",
    demand: "Name the circle theorem; state the triangle angle sum." },

  { id: "m-men-1", subjectId: "maths", topicId: "mensuration", difficulty: "medium", mode: "problem-solving",
    prompt: "A closed cylinder has radius 3 cm and height 10 cm. Find its volume and total surface area, in terms of π.",
    answer: "⟦V = πr²h = π × 9 × 10 = 90π⟧ cm³ (≈ 283 cm³). Surface area = ⟦2πr² + 2πrh = 18π + 60π = 78π⟧ cm² (≈ 245 cm²).",
    demand: "Both circular ends plus the curved surface; correct units." },
  { id: "m-men-2", subjectId: "maths", topicId: "mensuration", difficulty: "hard", mode: "problem-solving",
    prompt: "A sector has radius 9 cm and angle 80°. Find its arc length and area.",
    answer: "Arc = ⟦(80/360) × 2π × 9 = 4π ≈ 12.6⟧ cm. Area = ⟦(80/360) × π × 9² = 18π ≈ 56.5⟧ cm².",
    demand: "Fraction of the circle × circumference or area." },

  { id: "m-trig-1", subjectId: "maths", topicId: "trigonometry", difficulty: "medium", mode: "problem-solving",
    prompt: "In a right-angled triangle the hypotenuse is 13 cm and one angle is 35°. Find the side opposite the 35° angle.",
    answer: "opp = ⟦13 × sin 35° = 7.46⟧ cm (3 s.f.).",
    demand: "Choose sine (opposite, hypotenuse); calculator in degrees; 3 s.f." },
  { id: "m-trig-2", subjectId: "maths", topicId: "trigonometry", difficulty: "hard", mode: "problem-solving",
    prompt: "A triangle has sides 7 cm and 9 cm with an included angle of 50°. Find the length of the third side.",
    answer: "⟦c² = 7² + 9² − 2 × 7 × 9 × cos 50° = 130 − 80.99 = 49.01⟧, so c ≈ 7.00 cm.",
    demand: "Cosine rule with the included angle; square root at the end." },
  { id: "m-trig-3", subjectId: "maths", topicId: "trigonometry", difficulty: "medium", mode: "problem-solving",
    prompt: "Find the area of a triangle with sides 7 cm and 9 cm and an included angle of 50°.",
    answer: "Area = ⟦½ab sin C = ½ × 7 × 9 × sin 50° ≈ 24.1⟧ cm².",
    demand: "½ab sin C with the included angle." },

  { id: "m-vec-1", subjectId: "maths", topicId: "vectors-transformations", difficulty: "medium", mode: "problem-solving",
    prompt: "⟦a = (3, −2)⟧ and ⟦b = (−1, 4)⟧ as column vectors. Find ⟦2a − b⟧ and ⟦|2a − b|⟧.",
    answer: "⟦2a − b = (6 − (−1), −4 − 4) = (7, −8)⟧. ⟦|2a − b| = √(49 + 64) = √113 ≈ 10.6⟧.",
    demand: "Scalar multiplication then subtraction component-wise; magnitude by Pythagoras." },
  { id: "m-vec-2", subjectId: "maths", topicId: "vectors-transformations", difficulty: "hard", mode: "conceptual",
    prompt: "Triangle P has vertices (1, 1), (3, 1), (1, 2). Triangle Q has vertices ⟦(−1, 1)⟧, ⟦(−1, 3)⟧, ⟦(−2, 1)⟧. Describe fully the single transformation that maps P onto Q.",
    answer: "Rotation, 90° anticlockwise, about the origin (0, 0). Each point (x, y) maps to ⟦(−y, x)⟧.",
    demand: "‘Rotation’ + angle + direction + centre — all three details for full marks." },

  { id: "m-prob-1", subjectId: "maths", topicId: "probability", difficulty: "medium", mode: "problem-solving",
    prompt: "A bag holds 5 red and 3 blue counters. Two are taken without replacement. Find the probability that both are red.",
    answer: "⟦5/8 × 4/7 = 20/56 = 5/14⟧.",
    demand: "Second probability changes (without replacement); multiply along the branch." },
  { id: "m-prob-2", subjectId: "maths", topicId: "probability", difficulty: "hard", mode: "problem-solving",
    prompt: "Using the same bag (5 red, 3 blue, two taken without replacement), find the probability of getting one counter of each colour.",
    answer: "⟦P(RB) + P(BR) = 5/8 × 3/7 + 3/8 × 5/7 = 15/56 + 15/56 = 30/56 = 15/28⟧.",
    demand: "Both orders; multiply along branches then add." },

  { id: "m-stat-1", subjectId: "maths", topicId: "statistics", difficulty: "easy", mode: "problem-solving",
    prompt: "For the data 4, 7, 7, 8, 10, 12, 15, find the mean, median, mode and range.",
    answer: "Mean = ⟦63 ÷ 7 = 9⟧. Median = 8. Mode = 7. Range = ⟦15 − 4 = 11⟧.",
    demand: "All four measures correct." },
  { id: "m-stat-2", subjectId: "maths", topicId: "statistics", difficulty: "hard", mode: "problem-solving",
    prompt: "Times (t minutes): ⟦0 < t ≤ 10⟧ has frequency 4, ⟦10 < t ≤ 20⟧ has frequency 10, ⟦20 < t ≤ 30⟧ has frequency 6. Calculate an estimate of the mean and explain why it is only an estimate.",
    answer: "Midpoints 5, 15, 25. ⟦Σfx = 20 + 150 + 150 = 320⟧; ⟦Σf = 20⟧. Mean ≈ ⟦320 ÷ 20 = 16 minutes⟧. It is an estimate because the exact values within each class are unknown, so midpoints are used.",
    demand: "Use midpoints; Σfx ÷ Σf; reason refers to grouped data." },

  // ───────────────────────────── Computer Science 2210 ─────────────────────────────
  { id: "cs-dr-1", subjectId: "computer-science", topicId: "data-representation", difficulty: "easy", mode: "problem-solving",
    prompt: "Convert the denary number 202 into 8-bit binary and into hexadecimal.",
    answer: "⟦202 = 128 + 64 + 8 + 2 = 11001010⟧. Split into nibbles 1100 1010 = C A, so hexadecimal CA.",
    demand: "Correct 8-bit pattern; nibble-by-nibble hex conversion." },
  { id: "cs-dr-2", subjectId: "computer-science", topicId: "data-representation", difficulty: "medium", mode: "problem-solving",
    prompt: "An image is ⟦1024 × 768⟧ pixels with a colour depth of 8 bits. Calculate its file size in KiB.",
    answer: "⟦1024 × 768 × 8⟧ bits = 6 291 456 bits = 786 432 bytes. ⟦786 432 ÷ 1024 = 768⟧ KiB.",
    demand: "Pixels × colour depth; divide by 8 for bytes then by 1024 for KiB." },
  { id: "cs-dr-3", subjectId: "computer-science", topicId: "data-representation", difficulty: "medium", mode: "conceptual",
    prompt: "Explain the difference between lossy and lossless compression, giving a suitable use for each.",
    answer: "Lossy compression permanently removes data (e.g. detail the human eye/ear is unlikely to notice), so the original cannot be restored — suitable for photos (JPEG) or music streaming. Lossless compression reduces size without losing data (e.g. run-length encoding), so the original can be reconstructed exactly — needed for text or program files.",
    demand: "Lossy: data permanently removed; lossless: original fully restored; appropriate example for each." },

  { id: "cs-dt-1", subjectId: "computer-science", topicId: "data-transmission", difficulty: "medium", mode: "conceptual",
    prompt: "Describe how an even parity check detects an error in a transmitted byte, and state one limitation.",
    answer: "Sender and receiver agree on even parity; a parity bit is set so the total number of 1s is even. The receiver counts the 1s: an odd count shows an error. Limitation: if two bits are flipped the count stays even, so the error is not detected (and it cannot locate the error).",
    demand: "Agreed parity; count 1s at the receiver; limitation with an even number of bit errors." },
  { id: "cs-dt-2", subjectId: "computer-science", topicId: "data-transmission", difficulty: "medium", mode: "conceptual",
    prompt: "Compare serial and parallel data transmission.",
    answer: "Serial sends one bit at a time along a single wire: cheaper, and reliable over long distances with no skew. Parallel sends several bits at once over multiple wires: faster over short distances, but bits can arrive out of sync (skew) over long distances.",
    demand: "Bits one at a time vs simultaneously; distance and skew trade-off." },

  { id: "cs-hw-1", subjectId: "computer-science", topicId: "hardware", difficulty: "medium", mode: "conceptual",
    prompt: "Describe the role of the program counter (PC) and the memory address register (MAR) in the fetch stage of the fetch–decode–execute cycle.",
    answer: "The PC holds the address of the next instruction. This address is copied to the MAR and the PC is incremented. The instruction at the address in the MAR is fetched from memory via the data bus into the MDR, then copied to the CIR.",
    demand: "PC → MAR; PC incremented; instruction fetched into MDR then CIR." },
  { id: "cs-hw-2", subjectId: "computer-science", topicId: "hardware", difficulty: "easy", mode: "conceptual",
    prompt: "Give two differences between RAM and ROM.",
    answer: "RAM is volatile (contents lost when power is off); ROM is non-volatile. RAM can be read from and written to; ROM is read-only. RAM stores the data and programs currently in use; ROM stores the start-up (bootstrap) instructions.",
    demand: "Two clear contrasts, each stating both sides." },

  { id: "cs-sw-1", subjectId: "computer-science", topicId: "software", difficulty: "medium", mode: "conceptual",
    prompt: "Compare a compiler and an interpreter.",
    answer: "A compiler translates the whole program into machine code before it runs, producing an executable file and reporting all errors at the end. An interpreter translates and executes one line at a time, stops at the first error, and produces no executable file — useful while debugging.",
    demand: "Whole program vs line by line; executable produced or not; how errors are reported." },
  { id: "cs-sw-2", subjectId: "computer-science", topicId: "software", difficulty: "easy", mode: "conceptual",
    prompt: "State three functions of an operating system.",
    answer: "Any three: managing memory, managing files, managing peripherals and drivers, managing multitasking, handling interrupts, providing a user interface, managing security/user accounts.",
    demand: "Three distinct, correctly named functions." },

  { id: "cs-int-1", subjectId: "computer-science", topicId: "internet", difficulty: "easy", mode: "conceptual",
    prompt: "Explain the difference between the internet and the World Wide Web.",
    answer: "The internet is the global infrastructure of interconnected computer networks. The World Wide Web is a collection of websites and web pages accessed over the internet using HTTP/HTTPS and a browser.",
    demand: "Internet = network infrastructure; WWW = web pages/resources that use it." },
  { id: "cs-int-2", subjectId: "computer-science", topicId: "internet", difficulty: "hard", mode: "conceptual",
    prompt: "Describe what phishing is and give two ways a user can reduce the risk.",
    answer: "Phishing is sending legitimate-looking emails or messages that trick the user into clicking a link or revealing personal data such as passwords. Reduce the risk by not clicking links from unknown senders, checking the sender address and URL carefully, using spam filters, and never giving personal details by email.",
    demand: "Fake message designed to obtain personal data; two practical prevention methods." },

  { id: "cs-et-1", subjectId: "computer-science", topicId: "emerging-tech", difficulty: "medium", mode: "conceptual",
    prompt: "Identify the three main components of an automated system and explain their roles using a greenhouse temperature controller as an example.",
    answer: "A sensor (temperature sensor) measures the temperature and sends data to the microprocessor. The microprocessor compares it with a stored set value. If it is too high, it signals an actuator (e.g. a motor to open a window or switch on a fan); the cycle repeats continuously.",
    demand: "Sensor, microprocessor, actuator — each with its role in context; continuous loop." },
  { id: "cs-et-2", subjectId: "computer-science", topicId: "emerging-tech", difficulty: "medium", mode: "conceptual",
    prompt: "State two characteristics of artificial intelligence and explain how machine learning differs from a fixed program.",
    answer: "AI systems use a collection of data and rules and have the ability to reason (and can learn and adapt). In machine learning the program can modify its own processes or rules using new data, rather than following only the instructions it was originally given.",
    demand: "Data + rules; ability to reason; ML adapts its own processes using data." },

  { id: "cs-alg-1", subjectId: "computer-science", topicId: "algorithms", difficulty: "medium", mode: "conceptual",
    prompt: "Explain why a binary search is usually faster than a linear search, and state the condition it requires.",
    answer: "The list must be sorted. Binary search checks the middle item and discards half of the remaining list each time, so it needs far fewer comparisons than a linear search, which checks items one by one from the start.",
    demand: "Sorted data; repeated halving of the search space vs checking every item." },
  { id: "cs-alg-2", subjectId: "computer-science", topicId: "algorithms", difficulty: "medium", mode: "conceptual",
    prompt: "Explain the difference between validation and verification, giving one example of each.",
    answer: "Validation is an automatic check that data is reasonable and meets set rules (e.g. a range check that age is between 11 and 18). Verification checks that data has been entered or copied accurately (e.g. double entry of a password, or a visual check).",
    demand: "Validation = sensible/acceptable; verification = matches the original; one example each." },

  { id: "cs-prog-1", subjectId: "computer-science", topicId: "programming", difficulty: "medium", mode: "problem-solving",
    prompt: "Write pseudocode to input 10 numbers and output the largest.",
    answer: "INPUT Number\nLargest ← Number\nFOR Count ← 2 TO 10\n    INPUT Number\n    IF Number > Largest\n      THEN\n        Largest ← Number\n    ENDIF\nNEXT Count\nOUTPUT Largest",
    demand: "Initialise from the first input (not 0); loop the remaining 9; comparison and update; output after the loop." },
  { id: "cs-prog-2", subjectId: "computer-science", topicId: "programming", difficulty: "easy", mode: "conceptual",
    prompt: "Explain the difference between a local variable and a global variable.",
    answer: "A local variable is declared inside a procedure or function and can only be used there. A global variable is declared in the main program and can be accessed from anywhere in the program.",
    demand: "Scope: where it is declared and where it can be used." },

  { id: "cs-db-1", subjectId: "computer-science", topicId: "databases", difficulty: "easy", mode: "conceptual",
    prompt: "What is a primary key and why does a table need one?",
    answer: "A primary key is a field that contains a unique value for every record. It is needed so each record can be uniquely identified.",
    demand: "Field; unique for each record; identifies a record." },
  { id: "cs-db-2", subjectId: "computer-science", topicId: "databases", difficulty: "hard", mode: "problem-solving",
    prompt: "Write an SQL query to display the Name and Age of all students older than 15 in the table STUDENT, sorted alphabetically by Name.",
    answer: "SELECT Name, Age\nFROM STUDENT\nWHERE Age > 15\nORDER BY Name;",
    demand: "Correct SELECT fields, FROM table, WHERE condition (> not ≥), ORDER BY." },

  { id: "cs-bl-1", subjectId: "computer-science", topicId: "boolean-logic", difficulty: "easy", mode: "problem-solving",
    prompt: "Give the output ⟦X = NOT⟧ (A AND B) for every combination of inputs A and B.",
    answer: "A=0,⟦B=0 → 1⟧; A=0,⟦B=1 → 1⟧; A=1,⟦B=0 → 1⟧; A=1,⟦B=1 → 0⟧. (This is a NAND gate.)",
    demand: "All four rows correct." },
  { id: "cs-bl-2", subjectId: "computer-science", topicId: "boolean-logic", difficulty: "hard", mode: "problem-solving",
    prompt: "An alarm X sounds when the door is open (A = 1) and either the system is armed ⟦(B = 1)⟧ or a window is open ⟦(C = 1)⟧. Write the logic expression.",
    answer: "X = A AND (B OR C).",
    demand: "Brackets around (B OR C) so the AND applies to the whole condition." },
];

export const cards: CardContent[] = seeds.map((seed) => {
  const subject = subjectById.get(seed.subjectId);
  const topic = findTopic(seed.subjectId, seed.topicId);
  if (!subject || !topic) throw new Error(`Card ${seed.id} references an unknown subject/topic`);
  const base: CardContent = {
    id: seed.id,
    subjectId: subject.id,
    subjectName: subject.name,
    subjectCode: subject.code,
    topicId: topic.id,
    topicName: topic.name,
    prompt: seed.prompt,
    answer: seed.answer,
    difficulty: seed.difficulty,
    questionMode: seed.mode,
    accent: subject.accent,
    markSchemeDemand: seed.demand,
    ...(seed.desmos ? { desmosExpression: seed.desmos } : {}),
    sourceVerified: Boolean(seed.paper),
    sourceLabel: seed.paper ? seed.paper.paperLabel : `Study Sprint practice · ${subject.code} syllabus`,
  };
  if (!seed.paper) return base;
  return {
    ...base,
    sourcePaperId: seed.paper.paperId,
    sourcePaperLabel: seed.paper.paperLabel,
    sourceYear: seed.paper.year,
    sourceMonth: seed.paper.month,
    sourceQuestionNumber: seed.paper.questionNumber,
    markSchemeUrl: seed.paper.markSchemeUrl,
  };
});

export const cardById = new Map(cards.map((card) => [card.id, card]));

const ids = new Set<string>();
for (const card of cards) {
  if (ids.has(card.id)) throw new Error(`Duplicate card id ${card.id}`);
  ids.add(card.id);
}
