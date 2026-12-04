import { example, formula, interactive, mistake, points, table, text, tip, type RevisionNote } from "./types";

const n = (subjectId: string, prefix: string) => (topicId: string, ref: string, title: string, summary: string, blocks: RevisionNote["blocks"]): RevisionNote => ({
  id: `${prefix}-${topicId}`, subjectId, topicId, ref, title, summary, blocks,
});
const p = n("physics", "physics");
const c = n("chemistry", "chemistry");
const cs = n("computer-science", "cs");

// ───────────────────────────── Physics 5054 ─────────────────────────────
export const physicsNotes: RevisionNote[] = [
  p("motion", "1", "Motion, forces and energy", "Speed, acceleration, graphs, forces, momentum, moments, energy, work, power and pressure.", [
    formula(["speed = distance ÷ time; a = (v − u) ÷ t", "W = mg (g = 9.8 N/kg on Earth); F = ma", "density ρ = m ÷ V", "momentum p = mv; impulse = FΔt = Δp", "moment = F × perpendicular distance from pivot", "KE = ½mv²; GPE change = mgΔh", "work done = F × d = energy transferred; power P = W ÷ t", "efficiency = useful output ÷ total input (× 100%)", "pressure p = F ÷ A; liquid pressure change Δp = ρgΔh"], { title: "Equations to learn" }),
    points(["Distance–time gradient = speed. Speed–time gradient = acceleration; area under it = distance.", "Scalars have size only (distance, speed, mass, energy); vectors have direction too (displacement, velocity, force, momentum).", "Resultant force zero → constant velocity (Newton's first law). Newton's third law pairs act on DIFFERENT objects and are the same type of force.", "Equilibrium: no resultant force AND no resultant moment (clockwise moments = anticlockwise moments).", "Falling objects reach terminal velocity when air resistance equals weight."]),
    example("A 1200 kg car at 20 m/s brakes to rest in 40 m. Find the average braking force.", ["KE = ½ × 1200 × 20² = 240 000 J.", "Work done by brakes = KE lost: F = 240 000 ÷ 40."], "6000 N"),
    mistake("Using mass instead of weight in moments or pressure. Convert kg to N with W = mg first."),
    interactive("motion-graph", "Build a speed–time graph"),
  ]),
  p("thermal", "2", "Thermal physics", "Particle model, gas pressure, thermal expansion, specific heat capacity, latent heat and energy transfer.", [
    formula(["ΔE = mcΔθ", "E = mL (specific latent heat)", "pV = constant (fixed mass of gas at constant temperature)", "T (K) = θ (°C) + 273"], { title: "Equations" }),
    points(["Gas pressure is caused by particles colliding with the walls. Higher temperature → faster particles → more frequent, harder collisions → higher pressure.", "During melting or boiling, temperature stays constant: the energy breaks bonds between particles rather than raising their kinetic energy.", "Evaporation cools a liquid because the most energetic particles escape from the surface, lowering the average KE of those left.", "Conduction (vibrating particles, plus free electrons in metals), convection (density changes in fluids), radiation (infrared, needs no medium). Dull black surfaces are the best emitters and absorbers."]),
    example("Find the energy needed to heat 0.50 kg of water from 20 °C to 80 °C (c = 4200 J/(kg °C)).", ["Δθ = 60 °C.", "0.50 × 4200 × 60."], "126 000 J"),
  ]),
  p("waves", "3", "Waves, light, sound and the EM spectrum", "Wave properties, reflection, refraction, lenses, EM spectrum and sound.", [
    formula(["v = fλ", "n = sin i ÷ sin r", "sin c = 1 ÷ n (critical angle)"]),
    points(["Transverse waves vibrate at 90° to the direction of travel (light, water); longitudinal waves vibrate parallel to it (sound), with compressions and rarefactions.", "Refraction into a denser medium: the wave slows and bends TOWARDS the normal. Frequency never changes; wavelength does.", "Total internal reflection needs light travelling from a denser medium, with angle of incidence > critical angle (optical fibres).", "EM spectrum (increasing frequency): radio, microwave, infrared, visible, ultraviolet, X-ray, gamma. All travel at 3.0 × 10⁸ m/s in a vacuum.", "Sound needs a medium; human hearing range is about 20 Hz–20 kHz; ultrasound is above 20 kHz. Echo: distance = speed × time ÷ 2."]),
    mistake("For echoes, forgetting to halve the time. The sound travels there AND back."),
    interactive("wave-explorer", "Change amplitude, frequency and speed"),
    interactive("refraction", "Refraction and total internal reflection"),
  ]),
  p("electrical-quantities", "4.2", "Electrical quantities", "Charge, current, p.d., e.m.f., resistance, power and energy.", [
    formula(["Q = It", "V = IR", "P = IV = I²R", "E = IVt = Pt", "resistance of a wire ∝ length, ∝ 1 ÷ cross-sectional area"]),
    points(["Current is the rate of flow of charge (ampere, A).", "e.m.f. is the energy transferred by the source per unit charge; p.d. is the energy transferred per unit charge across a component (volt, V = J/C).", "Ohmic resistor: straight-line I–V graph through the origin. Filament lamp: resistance rises as it heats up.", "Paid-for energy: kWh = kW × hours."]),
    example("A 2.0 kW kettle on 230 V runs for 3 minutes. Find the current and the energy transferred.", ["I = 2000 ÷ 230 = 8.7 A.", "E = 2000 × 180."], "8.7 A; 360 000 J"),
    interactive("circuit-explorer", "Series or parallel? Watch the current"),
  ]),
  p("electric-circuits", "4.3", "Electric circuits and safety", "Series and parallel circuits, potential dividers, sensors, fuses and earthing.", [
    formula(["Series: R = R₁ + R₂", "Parallel: 1/R = 1/R₁ + 1/R₂", "Potential divider: V₁/V₂ = R₁/R₂"]),
    points(["Series: same current everywhere; p.d. is shared. Parallel: same p.d. across each branch; currents add.", "Combined resistance in parallel is LESS than the smallest resistor.", "Thermistor resistance falls as temperature rises; LDR resistance falls as light intensity rises.", "Fuse/circuit breaker in the live wire melts/trips if the current is too high; earthing protects you from a live metal case."]),
    interactive("circuit-explorer", "Series or parallel? Watch the current"),
  ]),
  p("electromagnetic-effects", "4.4–4.5", "Magnetism and electromagnetic effects", "Fields, motor effect, induction, generators and transformers.", [
    formula(["Vp/Vs = Np/Ns", "VpIp = VsIs (100% efficient transformer)"]),
    points(["Induced e.m.f. increases with faster movement, a stronger magnet and more turns.", "Motor effect: Fleming's left-hand rule (thuMb = Motion, First finger = Field, seCond = Current).", "Transformers work only with a.c., because they need a changing magnetic field in the core.", "High-voltage transmission: same power at lower current, and power loss I²R in the cables is much smaller."]),
    example("A transformer has 200 primary turns and 4000 secondary turns, with 12 V input. Find the output.", ["Vs = 12 × 4000 ÷ 200."], "240 V (step-up)"),
  ]),
  p("nuclear-physics", "5", "Nuclear physics", "Atomic structure, radiation types, decay equations, half-life, fission and fusion.", [
    table(["", "Alpha α", "Beta β⁻", "Gamma γ"], [["Nature", "helium nucleus (2p + 2n)", "fast electron from the nucleus", "EM wave"], ["Ionising", "most", "medium", "least"], ["Stopped by", "paper / few cm of air", "few mm of aluminium", "thick lead or concrete (reduced)"], ["Change", "A − 4, Z − 2", "A same, Z + 1", "none"]]),
    points(["Isotopes: same proton number, different neutron numbers.", "Half-life: the time for half the undecayed nuclei (or the activity) to decay. Correct for background radiation first.", "Fission: a large nucleus splits after absorbing a neutron (nuclear power). Fusion: light nuclei join (stars)."]),
    example("Activity falls from 800 Bq to 100 Bq in 36 hours. Find the half-life.", ["800 → 400 → 200 → 100 is 3 half-lives.", "36 ÷ 3."], "12 hours"),
    interactive("half-life", "Watch a sample decay"),
  ]),
  p("space-physics", "6", "Space physics", "Earth, the Solar System, stars and the Universe.", [
    formula(["orbital speed v = 2πr ÷ T"]),
    points(["Day/night: Earth rotates on its axis about once every 24 h. Seasons: Earth's axis is tilted as it orbits.", "Light-year: the distance light travels in one year (≈ 9.5 × 10¹⁵ m).", "Star life cycle: nebula → protostar → main sequence → red giant → white dwarf (small stars), or red supergiant → supernova → neutron star or black hole (large stars).", "Redshift of light from distant galaxies: they are moving away. Greater distance → greater redshift → the Universe is expanding, which supports the Big Bang."]),
  ]),
];

// ───────────────────────────── Chemistry 5070 ─────────────────────────────
export const chemistryNotes: RevisionNote[] = [
  c("particulate-nature", "1", "States of matter", "Particle arrangements, changes of state and diffusion.", [
    table(["", "Solid", "Liquid", "Gas"], [["Arrangement", "regular, close", "irregular, close", "random, far apart"], ["Motion", "vibrate in place", "slide past each other", "fast, random"]]),
    points(["Diffusion is faster at higher temperature and for particles with lower Mr (NH₃, Mr 17, diffuses faster than HCl, Mr 36.5).", "Melting point and boiling point show purity: pure substances melt/boil at one sharp temperature."]),
  ]),
  c("atoms-elements-compounds", "2", "Atoms, elements and compounds", "Atomic structure, isotopes, ionic, covalent and metallic bonding, giant structures.", [
    points(["Neutrons = nucleon number − proton number. Isotopes have the same protons, different neutrons.", "Ionic bonding: electron transfer from metal to non-metal → giant lattice of oppositely charged ions → high melting point; conducts when molten or dissolved (ions free to move).", "Covalent bonding: shared pairs of electrons. Simple molecules have weak intermolecular forces → low melting points, don't conduct.", "Diamond: each C bonded to 4 → very hard, no free electrons. Graphite: each C bonded to 3 → layers slide; delocalised electrons conduct.", "Metallic bonding: positive ions in a sea of delocalised electrons → conduct, malleable."]),
    mistake("Saying ionic solids conduct. They only conduct when molten or in solution."),
  ]),
  c("stoichiometry", "3", "Stoichiometry", "Formulae, equations, moles, masses, gas volumes and concentration.", [
    formula(["moles = mass ÷ Mr", "moles of gas = volume (dm³) ÷ 24 at r.t.p.", "concentration (mol/dm³) = moles ÷ volume (dm³)", "% yield = actual ÷ theoretical × 100"]),
    example("Find the mass of CO₂ from heating 25 g of CaCO₃ (CaCO₃ → CaO + CO₂).", ["Mr CaCO₃ = 100 → 0.25 mol.", "1 : 1 ratio → 0.25 mol CO₂ × 44."], "11 g"),
    mistake("Using cm³ in a concentration calculation. Divide by 1000 to get dm³ first."),
  ]),
  c("electricity-chemistry", "4", "Electrochemistry", "Electrolysis products, half-equations, electroplating and fuel cells.", [
    points(["Cathode (−): metal or hydrogen forms. If the metal is more reactive than hydrogen, hydrogen forms in aqueous solutions.", "Anode (+): with concentrated chloride → chlorine; otherwise → oxygen (with inert electrodes).", "Concentrated NaCl(aq): H₂ at cathode, Cl₂ at anode, NaOH left in solution.", "Molten PbBr₂: Pb²⁺ + 2e⁻ → Pb at cathode; 2Br⁻ → Br₂ + 2e⁻ at anode.", "Hydrogen–oxygen fuel cell: 2H₂ + O₂ → 2H₂O; the only product is water."]),
    tip("Remember PANCake: Positive Anode, Negative Cathode. Oxidation happens at the anode."),
  ]),
  c("chemical-energetics", "5", "Chemical energetics", "Exothermic and endothermic reactions, energy diagrams, bond energies.", [
    points(["Exothermic: energy released, temperature rises, ΔH negative. Endothermic: energy absorbed, temperature falls, ΔH positive.", "Bond breaking is endothermic; bond making is exothermic.", "ΔH = energy to break bonds − energy released making bonds."]),
  ]),
  c("chemical-reactions", "6", "Chemical reactions", "Rates, collision theory, catalysts, reversible reactions, equilibrium and redox.", [
    points(["Rate increases with temperature, concentration, pressure (gases), surface area and catalysts.", "Collision theory: more frequent collisions and/or more collisions with energy ≥ activation energy.", "A catalyst provides an alternative pathway with a lower activation energy and is not used up.", "Equilibrium shifts to oppose a change: higher pressure → side with fewer gas moles; higher temperature → endothermic direction.", "Oxidation is loss of electrons (gain of oxygen); reduction is gain of electrons. OIL RIG."]),
  ]),
  c("acids-bases-salts", "7", "Acids, bases and salts", "pH, neutralisation, salt preparation and solubility rules.", [
    points(["Acid: proton (H⁺) donor. Strong acids are fully ionised; weak acids are partially ionised.", "acid + base → salt + water; acid + carbonate → salt + water + CO₂; acid + metal → salt + hydrogen.", "Insoluble base or carbonate: add in excess, filter, then crystallise the filtrate.", "Soluble salt of Na, K or NH₄: titration.", "Insoluble salt: precipitation, then filter, wash and dry."]),
  ]),
  c("periodic-table", "8", "The Periodic Table", "Group I, Group VII, transition elements, noble gases and trends.", [
    points(["Group I: reactivity increases down the group (outer electron further from the nucleus and lost more easily).", "Group VII: reactivity decreases down the group; a more reactive halogen displaces a less reactive one (Cl₂ + 2KBr → 2KCl + Br₂, the solution turns orange).", "Transition elements: high density and melting point, coloured compounds, catalysts, variable oxidation states.", "Noble gases: full outer shell, unreactive."]),
  ]),
  c("metals", "9", "Metals", "Properties, alloys, reactivity series, extraction and corrosion.", [
    points(["Alloys are harder because different-sized atoms disrupt the layers, so they can't slide.", "Reactivity series: K, Na, Ca, Mg, Al, (C), Zn, Fe, (H), Cu, Ag, Au.", "Metals above carbon are extracted by electrolysis (Al); below carbon by reduction with carbon (Fe in the blast furnace).", "Rusting needs water AND oxygen. Prevent it with barriers (paint, oil, plastic) or sacrificial protection/galvanising (zinc)."]),
  ]),
  c("air-water", "10", "Chemistry of the environment", "Water tests and treatment, air composition, pollutants, climate change.", [
    points(["Test for water: anhydrous copper(II) sulfate turns white → blue; cobalt(II) chloride paper turns blue → pink.", "Clean air: about 78% nitrogen, 21% oxygen, plus noble gases and CO₂.", "Pollutants: CO (incomplete combustion), SO₂ and NOₓ (acid rain), particulates. Catalytic converters change CO and NOₓ into CO₂ and N₂.", "Greenhouse gases (CO₂, CH₄) absorb and re-emit infrared radiation → global warming."]),
  ]),
  c("organic", "11", "Organic chemistry", "Homologous series, alkanes, alkenes, alcohols, carboxylic acids and polymers.", [
    table(["Series", "General formula", "Key reaction"], [["Alkanes", "CₙH₂ₙ₊₂", "substitution with Cl₂ in UV light; combustion"], ["Alkenes", "CₙH₂ₙ", "addition: decolourise bromine water (orange → colourless)"], ["Alcohols", "CₙH₂ₙ₊₁OH", "combustion; oxidation to carboxylic acids"], ["Carboxylic acids", "CₙH₂ₙ₊₁COOH", "react like weak acids; + alcohol → ester"]]),
    points(["Cracking breaks long alkanes into shorter alkanes and alkenes.", "Ethanol by fermentation (renewable, slow, batch) or by hydration of ethene (fast, continuous, pure, from non-renewable oil).", "Addition polymers (poly(ethene)) from alkenes; condensation polymers (nylon, PET) also release a small molecule."]),
  ]),
  c("experimental-techniques", "12", "Experimental techniques and chemical analysis", "Apparatus, separation, chromatography and tests for ions and gases.", [
    formula(["Rf = distance moved by spot ÷ distance moved by solvent front"]),
    table(["Gas", "Test", "Result"], [["H₂", "lighted splint", "squeaky pop"], ["O₂", "glowing splint", "relights"], ["CO₂", "limewater", "turns milky"], ["NH₃", "damp red litmus", "turns blue"], ["Cl₂", "damp litmus", "bleached"]]),
    points(["Separation: filtration (insoluble solid), crystallisation (soluble solid), simple distillation (solvent), fractional distillation (miscible liquids), chromatography (dyes).", "Ions: Cu²⁺ gives a blue precipitate with NaOH, Fe²⁺ green, Fe³⁺ red-brown; Cl⁻ gives a white precipitate with acidified AgNO₃; SO₄²⁻ gives a white precipitate with acidified Ba²⁺."]),
  ]),
];

// ───────────────────────────── Computer Science 2210 ─────────────────────────────
export const computerScienceNotes: RevisionNote[] = [
  cs("data-representation", "1", "Data representation", "Binary, hexadecimal, two's complement, shifts, text, sound, images, file size and compression.", [
    points(["Convert denary → binary using place values 128, 64, 32, 16, 8, 4, 2, 1. Hex groups 4 bits: 1100 1010 = CA.", "Binary shifts: left shift multiplies by 2 per place; right shift divides by 2.", "Two's complement: the leftmost bit is −128 in 8 bits.", "Image size (bits) = width × height × colour depth. Sound size = sample rate × resolution × seconds.", "Lossy compression permanently removes data (JPEG, MP3); lossless keeps all data (run-length encoding)."]),
    formula(["1 KiB = 1024 bytes; 1 byte = 8 bits"]),
    example("Image 1024 × 768 pixels, 8-bit colour. Find the size in KiB.", ["1024 × 768 × 8 bits ÷ 8 = 786 432 bytes.", "÷ 1024."], "768 KiB"),
  ]),
  cs("data-transmission", "2", "Data transmission", "Packets, serial/parallel, simplex/duplex, USB, error detection and encryption.", [
    points(["Packet: header (destination, source, packet number), payload, trailer. Packets can take different routes and are reordered.", "Serial: one bit at a time, reliable over long distances. Parallel: several bits at once, fast but skew over distance.", "Simplex = one direction; half-duplex = both directions but not at once; full-duplex = both at once.", "Error checks: parity bit/parity block, checksum, echo check, check digit; ARQ re-sends when there is no acknowledgement.", "Symmetric encryption uses one key; asymmetric uses a public key to encrypt and a private key to decrypt."]),
  ]),
  cs("hardware", "3", "Hardware", "CPU, fetch–decode–execute, cores/cache/clock, input/output, storage and networks.", [
    points(["Von Neumann architecture: PC, MAR, MDR, CIR, ACC, ALU, CU, with address, data and control buses.", "Fetch: PC → MAR, PC incremented, instruction fetched into MDR, then copied to CIR.", "Performance: more cores, more cache, higher clock speed.", "RAM is volatile read/write; ROM is non-volatile read-only (bootstrap).", "Storage: magnetic (HDD), solid-state (flash), optical (laser). Virtual memory uses secondary storage as extra RAM.", "MAC address identifies the device's NIC; IP address identifies it on a network; a router sends packets between networks."]),
  ]),
  cs("software", "4", "Software", "System vs application software, operating systems, interrupts, languages and translators.", [
    points(["OS functions: managing memory, files, peripherals and multitasking; security; user interface; handling interrupts.", "High-level languages are portable and easier to read; low-level (assembly/machine code) gives direct hardware control.", "Compiler: translates the whole program into an executable and reports errors at the end. Interpreter: translates line by line, stops at the first error, no executable. Assembler: assembly → machine code.", "IDE features: editor, error diagnostics, run-time environment, translator, auto-completion."]),
  ]),
  cs("internet", "5", "The internet and its uses", "Internet vs WWW, URLs, HTTP(S), browsers, cookies, digital currency, cyber security.", [
    points(["Internet = the network infrastructure; WWW = web pages accessed over it.", "URL: protocol + domain name + file name. DNS translates domain names into IP addresses.", "Cookies: session cookies are deleted when the browser closes; persistent cookies are stored on the device.", "Threats: brute force, data interception, DDoS, hacking, malware, phishing, pharming, social engineering.", "Protection: firewalls, proxy servers, SSL/TLS, anti-malware, strong passwords, two-step verification, access levels."]),
  ]),
  cs("emerging-tech", "6", "Automated and emerging technologies", "Sensors, microprocessors, actuators, robotics and AI.", [
    points(["Automated system: a sensor sends data to a microprocessor, which compares it with a stored value and signals an actuator; the loop repeats.", "Robots: mechanical structure, actuators, sensors and a controller; used in factories, homes, medicine and more.", "AI: collection of data and rules, the ability to reason, and the ability to learn/adapt. Expert systems use a knowledge base, rule base, inference engine and interface. Machine learning adapts its own processes using data."]),
  ]),
  cs("algorithms", "7", "Algorithm design and problem-solving", "Program development life cycle, decomposition, searching, sorting, validation, testing and trace tables.", [
    points(["Life cycle: analysis, design, coding, testing.", "Linear search checks each item in turn; bubble sort swaps adjacent items repeatedly.", "Validation (data is reasonable): range, length, type, presence, format, check digit. Verification (data copied correctly): double entry, visual check.", "Test data: normal, abnormal, extreme and boundary.", "Trace tables record each variable's value as the algorithm runs."]),
  ]),
  cs("programming", "8", "Programming", "Variables, constants, data types, selection, iteration, procedures/functions, arrays and files.", [
    points(["Data types: INTEGER, REAL, CHAR, STRING, BOOLEAN.", "Selection: IF … THEN … ELSE … ENDIF and CASE … OF. Iteration: FOR (count-controlled), WHILE (pre-condition), REPEAT … UNTIL (post-condition).", "Totalling and counting: initialise to 0 before the loop.", "Local variables exist only inside their procedure/function; global variables can be used anywhere.", "Functions RETURN a value; procedures do not."]),
    example("Write pseudocode to output the largest of 10 input numbers.", ["INPUT Number; Largest ← Number", "FOR Count ← 2 TO 10: INPUT Number; IF Number > Largest THEN Largest ← Number ENDIF", "NEXT Count; OUTPUT Largest"], "Initialise from the first input, not 0, so negative numbers still work."),
  ]),
  cs("databases", "9", "Databases", "Single-table databases, fields, records, primary keys and SQL.", [
    points(["Field = a column (one item of data); record = a row (one entity).", "Primary key: a field with a unique value for every record.", "SQL: SELECT fields FROM table WHERE condition ORDER BY field (ASC/DESC); also SUM and COUNT."]),
    example("Show Name and Age of students older than 15, sorted by Name.", ["SELECT Name, Age", "FROM STUDENT", "WHERE Age > 15", "ORDER BY Name;"], "Use > for ‘older than’, not >=."),
  ]),
  cs("boolean-logic", "10", "Boolean logic", "Logic gates, truth tables, logic expressions and circuits.", [
    table(["Gate", "Output is 1 when…"], [["AND", "both inputs are 1"], ["OR", "at least one input is 1"], ["NOT", "the input is 0"], ["NAND", "NOT AND: not both 1"], ["NOR", "NOT OR: both 0"], ["XOR", "the inputs are different"]]),
    tip("For three inputs, the truth table has 8 rows. List them in binary order 000 to 111 so you don't miss any."),
  ]),
];
