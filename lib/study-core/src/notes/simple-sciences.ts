/** "Explained simply" entries for the physics, chemistry and computer science notes. Written for Study Sprint. */
import { chemistryVideos, csVideos, page, physicsVideos, yt, type Entry } from "./video-links";

const hardwareVideos = (topic: string) => [
  page("Craig'n'Dave", "Section 3 Hardware (16 videos)", "https://craigndave.org/video-categories/cambridge-igcse-0984-0478-3-hardware/"),
  yt("Craig n Dave", `Cambridge IGCSE ${topic}`),
  yt("Computer Science Tutor", `IGCSE ${topic}`),
];

export const physicsEntries: Entry[] = [
  ["physics-motion", physicsVideos("speed velocity acceleration motion graphs"), [
    "Speed is how far you go each second. Velocity is the same thing plus a direction, so a car driving round a roundabout at a steady 30 km/h is still changing its velocity.",
    "Acceleration is how quickly the velocity changes: from 5 to 25 m/s in 8 s is 20 m/s gained over 8 s, so 2.5 m/s every second.",
    "Graphs: on a distance–time graph the **slope** is the speed. On a speed–time graph the slope is the acceleration and the **area underneath** is the distance. A flat line means ‘nothing changing’ — stopped on the first graph, steady speed on the second.",
  ]],
  ["physics-mass-weight-density", physicsVideos("mass weight density"), [
    "Mass is how much stuff something is made of. Weight is how hard gravity pulls on that stuff. Take a 60 kg astronaut to the Moon: still 60 kg of her, but the Moon pulls about six times less, so she weighs less.",
    "W = mg. On Earth g is 9.8, so every kilogram weighs 9.8 N.",
    "Density is how tightly the mass is packed: mass ÷ volume. A brick and a sponge the same size have the same volume but very different masses. For odd shapes, drop them in water and see how much the level rises — that rise is the volume.",
  ]],
  ["physics-forces", physicsVideos("resultant force newton's laws terminal velocity hooke's law"), [
    "Add up all the forces like a tug-of-war. If they cancel, nothing changes: still things stay still, moving things keep moving at the same speed. If they don't cancel, the leftover (resultant) force changes the motion: F = ma.",
    "A skydiver: at first gravity wins and she speeds up. Air resistance grows as she gets faster until it matches her weight. Now the forces cancel, so her speed stops increasing — that's **terminal velocity**.",
    "Springs: double the load, double the stretch — until you go past the limit of proportionality. Always use the **extension** (how much longer it got), not the new length.",
  ]],
  ["physics-moments", physicsVideos("moments principle of moments centre of gravity"), [
    "A moment is a turning effect: force × distance from the pivot. That's why door handles are far from the hinges — the same push turns the door more easily.",
    "On a balanced seesaw, the turning effect one way equals the turning effect the other way. A heavy adult sits close to the middle; a light child sits far out.",
    "The centre of gravity is the balance point. Things are hard to knock over when it's low and the base is wide, like a racing car. They topple when the centre of gravity moves outside the base.",
  ]],
  ["physics-momentum", physicsVideos("momentum impulse conservation of momentum"), [
    "Momentum is ‘how hard something is to stop’: mass × velocity. A slow lorry and a fast bullet can both have a lot.",
    "In a crash or explosion, total momentum before = total momentum after. Pick one direction as positive and keep the signs.",
    "Airbags and crumple zones don't reduce how much momentum you lose — they make you lose it over a **longer time**, so the force on you is smaller.",
  ]],
  ["physics-energy", physicsVideos("energy stores work done power efficiency energy resources"), [
    "Energy sits in **stores** (kinetic, gravitational, chemical, elastic, thermal, nuclear) and moves between them. It never disappears — the ‘wasted’ bit usually ends up as a little heat in the surroundings.",
    "Work done = force × distance: pushing with 50 N for 2 m transfers 100 J. Power is how fast you transfer it: the same 100 J in 2 s is 50 W.",
    "Most power stations just boil water: steam spins a turbine, the turbine spins a generator. They differ only in what heats the water — coal, gas or nuclear fuel. Wind, water and tides spin the turbine directly; solar cells skip the turbine completely.",
  ]],
  ["physics-pressure", physicsVideos("pressure in liquids atmospheric pressure"), [
    "Pressure is force spread over an area. Stand on one foot in sand and you sink more than on two: same weight, less area, more pressure. That's why knives are sharp and snowshoes are wide.",
    "Deeper in water there's more water above you pushing down, so the pressure grows with depth (Δp = ρgΔh). Dams are thicker at the bottom for exactly this reason.",
  ]],
  ["physics-thermal", physicsVideos("kinetic particle model gas pressure"), [
    "Everything is made of particles that never stop moving. Solids vibrate in place, liquids slide past each other, gases fly about freely.",
    "Temperature is really a measure of how fast the particles move on average. At −273 °C (absolute zero) they have the least energy possible.",
    "Gas pressure is just particles banging into the walls. Squash the gas into half the space and they hit the walls twice as often, so the pressure doubles: pV stays the same.",
  ]],
  ["physics-thermal-properties", physicsVideos("thermal expansion specific heat capacity latent heat"), [
    "Heat things and they expand, because their particles jiggle more and need more room. Railway tracks have gaps so they don't buckle in summer.",
    "Specific heat capacity is how stubborn a material is about warming up. Water is very stubborn (4200 J to warm 1 kg by 1 °C), which is why the sea stays cool on a hot day.",
    "While ice melts or water boils, the thermometer doesn't move — the energy is busy breaking particles apart, not speeding them up. Evaporation cools you down because the fastest, most energetic particles escape first, leaving the slower ones behind.",
  ]],
  ["physics-thermal-transfer", physicsVideos("conduction convection radiation"), [
    "**Conduction** is heat passing hand to hand through a solid. Metals are brilliant at it because they have free electrons that carry energy quickly.",
    "**Convection** happens in liquids and gases: warm fluid gets less dense and floats up, cool fluid sinks to take its place, and a current goes round.",
    "**Radiation** is infrared waves — it needs nothing to travel through, which is how the Sun warms us across empty space. Dull black surfaces are best at giving it out and soaking it up; shiny surfaces reflect it.",
  ]],
  ["physics-waves", physicsVideos("transverse longitudinal waves wave equation diffraction"), [
    "Waves carry energy without carrying stuff along — a Mexican wave moves round a stadium but every person stays in their seat.",
    "Transverse waves wiggle side to side (light, water ripples). Longitudinal waves squash and stretch in the direction they travel (sound).",
    "Speed = frequency × wavelength. When a wave goes into a new material it changes speed, so its wavelength and direction change — but its frequency never does. Waves spread out most through gaps about the same size as their wavelength (diffraction).",
  ]],
  ["physics-light", physicsVideos("refraction total internal reflection critical angle"), [
    "Light bounces off mirrors at the same angle it arrives. Always measure angles from the **normal**, the dashed line at 90° to the surface.",
    "Going into glass, light slows down and bends towards the normal. Coming out, it speeds up and bends away. n = sin i ÷ sin r tells you how much it bends.",
    "If light inside glass hits the edge at a steep enough angle (bigger than the critical angle), none escapes — it all reflects back in. That's total internal reflection, and it's how optical fibres trap light along a cable.",
  ]],
  ["physics-lenses", physicsVideos("converging lens ray diagrams magnification"), [
    "A converging lens is fatter in the middle and brings light rays together at the focal point. A diverging lens is thinner in the middle and spreads them out.",
    "Ray diagrams need just two rays: one parallel to the axis that bends through F, and one straight through the centre that doesn't bend. Where they meet is the image.",
    "Real images can be caught on a screen (a projector); virtual ones can't (a magnifying glass). Short-sighted eyes need a diverging lens; long-sighted eyes need a converging one.",
  ]],
  ["physics-em-spectrum", physicsVideos("electromagnetic spectrum uses dangers"), [
    "The EM spectrum is one family of waves, all travelling at the speed of light. They differ only in wavelength: radio waves are long, gamma rays are tiny.",
    "Order from long to short: Radio, Microwave, Infrared, Visible, Ultraviolet, X-ray, Gamma. Shorter wavelength = higher frequency = more energy and more dangerous.",
    "Learn one use and one danger for each. UV, X-rays and gamma can damage DNA and cause cancer.",
  ]],
  ["physics-sound", physicsVideos("sound waves echoes ultrasound"), [
    "Sound is a vibration passed from particle to particle, so it can't cross empty space. Ring a bell inside a jar and pump the air out — the sound fades away.",
    "Bigger vibrations sound louder; faster vibrations sound higher. Humans hear about 20 Hz to 20 000 Hz; anything higher is ultrasound.",
    "Echo questions: the sound travels there AND back, so halve the total distance.",
  ]],
  ["physics-magnetism", physicsVideos("magnets magnetic fields induced magnetism"), [
    "Like poles push apart, unlike poles pull together. A magnet can pull on iron because it turns the iron into a temporary magnet (induced magnetism).",
    "Soft iron magnetises and demagnetises easily — perfect for electromagnets you can switch off. Steel keeps its magnetism — perfect for permanent magnets.",
    "Field lines run from N to S. Where they're crowded together, the field is strongest.",
  ]],
  ["physics-electrical-quantities", physicsVideos("charge current potential difference emf"), [
    "Think of a circuit as water in pipes. **Current** is how much charge flows past each second. **Potential difference** is how much energy each bit of charge gives up in a component.",
    "e.m.f. is the energy the battery hands to each coulomb; p.d. is the energy each coulomb spends in a lamp or resistor.",
    "Ammeters measure flow, so they go IN the loop (series). Voltmeters compare two points, so they go ACROSS a component (parallel).",
  ]],
  ["physics-resistance", physicsVideos("resistance I-V graphs ohm's law"), [
    "Resistance is how hard it is for current to get through. V = IR.",
    "A longer wire is a longer, narrower tunnel: more resistance. A thicker wire is a wider tunnel: less resistance.",
    "I–V graphs: a resistor gives a straight line. A lamp's line bends over because the filament gets hot and its resistance rises. A diode only lets current through one way.",
  ]],
  ["physics-electric-circuits", physicsVideos("series parallel circuits potential divider"), [
    "**Series** = one path: same current everywhere, the battery's voltage gets shared out. **Parallel** = several paths: each branch gets the full voltage and the current splits between them.",
    "Adding resistors in parallel makes the total resistance SMALLER — like opening more checkout lanes in a shop.",
    "A potential divider shares the voltage between two resistors in proportion to their resistances. Swap one for a thermistor or LDR and the share changes with temperature or light — that's how sensors switch things on.",
  ]],
  ["physics-practical-electricity", physicsVideos("electrical power kilowatt hour fuses earthing"), [
    "Power = current × voltage. Your bill counts energy in kilowatt-hours: a 2 kW heater on for 3 hours uses 6 kWh.",
    "Live wire (brown) carries the danger, neutral (blue) completes the circuit, earth (green/yellow) is the safety route.",
    "If a fault makes the metal case live, a big current rushes down the earth wire and melts the fuse, cutting the power before anyone touches it. Plastic-cased appliances are double insulated, so they don't need an earth.",
  ]],
  ["physics-electromagnetic-effects", physicsVideos("electromagnetic induction generator lenz's law"), [
    "Move a magnet in and out of a coil of wire and you get a voltage — that's electromagnetic induction. Stop moving and the voltage stops.",
    "More voltage? Move faster, use a stronger magnet, or add more turns.",
    "A generator just spins a coil in a magnetic field, over and over, so the voltage keeps flipping direction: alternating current.",
  ]],
  ["physics-motor-effect", physicsVideos("motor effect fleming's left hand rule dc motor"), [
    "A wire carrying current makes its own magnetic field. Put that wire inside a magnet's field and the two fields push on each other — the wire gets shoved sideways.",
    "Fleming's left-hand rule tells you which way: First finger = Field, seCond finger = Current, thuMb = Motion.",
    "A motor is a coil getting shoved up on one side and down on the other, so it spins. The split-ring commutator flips the current every half turn so it keeps spinning the same way.",
  ]],
  ["physics-transformers", physicsVideos("transformers national grid"), [
    "A transformer changes voltage using two coils on an iron core. More turns on the output coil = higher voltage (step-up); fewer = lower (step-down). Vp/Vs = Np/Ns.",
    "It only works with a.c., because it needs a changing magnetic field.",
    "Power stations step the voltage way up before sending electricity across the country. Higher voltage means a smaller current for the same power, and a smaller current wastes far less energy heating the cables.",
  ]],
  ["physics-nuclear-physics", physicsVideos("atomic structure nucleus isotopes alpha scattering"), [
    "An atom is mostly empty space with a tiny, heavy, positive nucleus in the middle (protons and neutrons) and electrons around it.",
    "We know this because when alpha particles were fired at gold foil, almost all went straight through, but a few bounced right back — they'd hit something tiny and solid.",
    "Isotopes are versions of the same element with different numbers of neutrons. Same chemistry, different mass.",
  ]],
  ["physics-radioactivity", physicsVideos("alpha beta gamma radiation decay equations"), [
    "Unstable nuclei calm down by throwing out radiation, completely at random. **Alpha**: a chunky helium nucleus, stopped by paper. **Beta**: a fast electron, stopped by a few mm of aluminium. **Gamma**: an EM wave, only reduced by thick lead.",
    "The more something ionises, the less far it gets. Alpha is the most ionising but the least penetrating.",
    "Decay equations: alpha takes 4 off the top number and 2 off the bottom. Beta adds 1 to the bottom and leaves the top alone. Make both rows add up.",
  ]],
  ["physics-half-life", physicsVideos("half life uses of radioactivity fission fusion"), [
    "Half-life is the time for half of the radioactive nuclei to decay. After each half-life, halve it: 1200 → 600 → 300 → 150 is three half-lives.",
    "Choose sources by job: smoke alarms use alpha (blocked by smoke); paper thickness uses beta (partly gets through paper); medical tracers use gamma with a short half-life (escapes the body and fades quickly).",
    "Fission: a big nucleus splits and releases neutrons that split more nuclei — a chain reaction that control rods keep in check. Fusion: small nuclei join, which is what powers the Sun.",
  ]],
  ["physics-space-physics", physicsVideos("solar system orbits seasons"), [
    "Earth spins once a day (day and night) and goes round the Sun once a year. Seasons come from Earth's tilt, not from being closer to the Sun.",
    "Gravity holds everything in orbit. Planets further out feel a weaker pull, move more slowly and take much longer to go round.",
    "Orbital speed is just distance ÷ time for one lap: 2πr ÷ T.",
  ]],
  ["physics-stars-universe", physicsVideos("life cycle of stars redshift big bang"), [
    "Stars are born when gravity squeezes clouds of dust and gas until hydrogen starts fusing. A star like the Sun ends as a red giant then a white dwarf; a much bigger star explodes as a supernova and leaves a neutron star or black hole.",
    "Light from distant galaxies is stretched to longer wavelengths (redshift), which means they're moving away. The further away, the faster they move — the Universe is expanding, which points back to a Big Bang.",
  ]],
  ["physics-practical-measurement", physicsVideos("measuring instruments micrometer precision"), [
    "Paper 4 is a paper about experiments that are only described. The marks go to whoever writes readings the way a careful scientist would: the right number of decimal places, the right unit, and any zero error taken off.",
    "Think of every instrument as having its own ‘smallest step’. A ruler steps in millimetres, a micrometer in hundredths of a millimetre, a stop-watch realistically in tenths of a second because your thumb is slow. Write the reading to that step, and no further.",
    "Too small to measure? Measure lots and divide. One sheet of paper is impossible with a ruler; fifty sheets are easy, and the answer is fifty times more precise.",
  ]],
  ["physics-practical-timing", physicsVideos("simple pendulum period experiment"), [
    "Your reaction time is about a fifth of a second. If one swing takes 1.5 s, that's a big slice of error. Time twenty swings and the same reaction-time slip is shared over all twenty, so it hardly matters.",
    "Start and stop timing where the bob is fastest, at the bottom, next to a fixed marker. It's much easier to see exactly when something whizzes past a line than when it hangs at the top of the swing.",
  ]],
  ["physics-practical-density", physicsVideos("density displacement measuring cylinder"), [
    "For a lumpy stone you can't use a ruler, so let the water measure it: the level rises by exactly the stone's volume. Mass from the balance, divided by that volume, is the density.",
    "When two answers differ a little, the 10% rule decides: find the difference as a percentage of their average. Under 10%, they count as the same result.",
  ]],
  ["physics-practical-springs-moments", physicsVideos("hooke's law spring experiment moments metre rule"), [
    "With a spring, what matters is how much longer it got (the extension), not how long it is. Plot extension against load and a good spring gives a straight line through the origin until you overload it.",
    "A balanced metre rule is a see-saw: force times distance on one side equals force times distance on the other. Always measure distances from the pivot.",
  ]],
  ["physics-practical-thermal", physicsVideos("cooling curve experiment insulation"), [
    "Hot tea cools quickly at first and then slowly, because the bigger the difference from the room, the faster heat escapes. That's why every cooling curve is steepest at the start.",
    "To compare a lid with no lid fairly, everything else must match: same starting temperature, same amount of water, same room. Change one thing only.",
  ]],
  ["physics-practical-optics", physicsVideos("refraction glass block pins experiment"), [
    "Pins mark where a ray of light goes. Two pins close together are like drawing a line through two dots a millimetre apart: tiny mistakes send the line way off. Spread them out and the direction is much more trustworthy.",
    "Every angle in optics is measured from the normal, the dashed line at 90° to the surface, never from the surface itself.",
  ]],
  ["physics-practical-electricity-experiments", physicsVideos("resistance of a wire experiment ammeter voltmeter"), [
    "The ammeter counts the current flowing through, so it sits in the line of the circuit (series). The voltmeter compares two points, so it sits across the component (parallel). Then R = V ÷ I.",
    "A longer wire is a longer, narrower corridor for the current, so resistance goes up in proportion. Switch off between readings, or the wire warms up and its resistance changes.",
  ]],
  ["physics-practical-tables-graphs", physicsVideos("gradient of a graph practical skills"), [
    "Most Paper 4 marks are presentation marks: headings with units, a scale that fills the grid, neat crosses, and one thin best-fit line.",
    "For a gradient, draw the biggest triangle you can on the line. A big triangle means your small reading errors are a tiny fraction of the answer.",
  ]],
  ["physics-practical-planning", physicsVideos("random and systematic errors experiment planning"), [
    "Random errors scatter readings both ways, so repeating and averaging helps. Systematic errors push every reading the same way (a bent pointer, a worn ruler), so repeating does nothing; you have to correct them.",
    "A plan is a recipe someone else could follow: what you change, what you measure and with what, what you keep the same, at least five values, a table, a graph, and one sensible safety point.",
  ]],
];

export const chemistryEntries: Entry[] = [
  ["chemistry-particulate-nature", chemistryVideos("states of matter heating curves diffusion"), [
    "Everything is made of tiny particles that are always moving. Heat them and they move more, until they break free of each other: solid → liquid → gas.",
    "On a heating curve the flat parts are where the substance is melting or boiling: the energy goes into pulling particles apart, so the temperature doesn't rise.",
    "Diffusion is particles spreading from crowded to empty places, like perfume filling a room. Lighter particles spread faster — ammonia beats hydrogen chloride down a tube.",
  ]],
  ["chemistry-atoms-elements-compounds", chemistryVideos("atomic structure isotopes electron configuration"), [
    "An element is one kind of atom. A compound is different atoms chemically stuck together. A mixture is just things jumbled together without bonding.",
    "Atoms have a nucleus (protons and neutrons) with electrons in shells around it, filling 2, then 8, then 8. The outer shell decides how the atom reacts.",
    "Isotopes are the same element with different numbers of neutrons. Chlorine's Aᵣ is 35.5 because it's a 3:1 mix of chlorine-35 and chlorine-37.",
  ]],
  ["chemistry-ionic-bonding", chemistryVideos("ionic bonding dot and cross giant ionic lattice"), [
    "Ionic bonding is a metal GIVING electrons to a non-metal. Both end up with full outer shells, but now they're charged — and opposite charges stick together.",
    "Billions of ions stack into a giant lattice, held by strong attractions in every direction. That's why salt needs huge heat to melt.",
    "Solid salt can't conduct because its ions are locked in place. Melt it or dissolve it and the ions can move, so it conducts.",
  ]],
  ["chemistry-covalent-bonding", chemistryVideos("covalent bonding giant covalent metallic bonding"), [
    "Covalent bonding is non-metals SHARING electrons. A shared pair is a single bond; two pairs a double bond; three a triple bond.",
    "Small molecules like water or CO₂ have strong bonds inside each molecule but weak forces between molecules — so they melt and boil easily.",
    "Giant covalent structures are one huge network of bonds: diamond is super hard. Graphite is layers that slide, with spare electrons that conduct. Metals are positive ions in a sea of electrons, which is why they conduct and bend.",
  ]],
  ["chemistry-stoichiometry", chemistryVideos("writing formulae balancing equations relative formula mass"), [
    "Formulae come from balancing charges: Mg²⁺ and Cl⁻ need two chlorides to cancel the 2+, so MgCl₂.",
    "Balancing equations is just counting atoms on both sides. Change the big numbers in front, never the small ones inside a formula.",
    "Mr is adding up the atomic masses. Watch brackets: (NO₃)₂ means everything inside counts twice.",
  ]],
  ["chemistry-moles", chemistryVideos("moles reacting masses limiting reactant gas volume"), [
    "A **mole** is a chemist's ‘dozen’ — a fixed huge number of particles. Moles = mass ÷ Mr.",
    "Every calculation follows three steps: turn what you're given into moles, use the equation's ratio, turn the answer back into grams or dm³.",
    "The limiting reactant is the one that runs out first, like running out of buns when you still have burgers. It decides how much product you get.",
  ]],
  ["chemistry-solutions-yield", chemistryVideos("concentration titration calculations percentage yield empirical formula"), [
    "Concentration is how many moles are dissolved in each dm³. Always turn cm³ into dm³ first by dividing by 1000.",
    "Titration answers follow the same three steps: moles of the one you know, ratio, then divide by the volume of the other.",
    "Empirical formula: divide each percentage by Aᵣ, then divide by the smallest answer to get the simplest ratio. Percentage yield = what you got ÷ what you should have got × 100.",
  ]],
  ["chemistry-electricity-chemistry", chemistryVideos("electrolysis molten compounds half equations"), [
    "Electrolysis uses electricity to split up an ionic compound. It must be melted or dissolved so the ions can move.",
    "Positive ions swim to the negative electrode (cathode) and pick up electrons. Negative ions swim to the positive electrode (anode) and drop electrons. ‘PANIC’: Positive Anode, Negative Is Cathode.",
    "Molten compounds are easy: metal at the cathode, non-metal at the anode.",
  ]],
  ["chemistry-electrolysis-solutions", chemistryVideos("electrolysis of aqueous solutions electroplating fuel cells"), [
    "In water there are extra H⁺ and OH⁻ ions competing. At the cathode, you only get the metal if it's less reactive than hydrogen (like copper); otherwise you get hydrogen.",
    "At the anode, a concentrated chloride gives chlorine; otherwise you get oxygen.",
    "Electroplating: hang the object as the cathode in a solution of the plating metal's ions, and metal builds up on it. A fuel cell does the opposite trick — it turns hydrogen and oxygen into water and electricity.",
  ]],
  ["chemistry-chemical-energetics", chemistryVideos("exothermic endothermic bond energy calculations"), [
    "**Exothermic** reactions give heat out (the surroundings warm up, e.g. burning). **Endothermic** reactions take heat in (the surroundings cool, e.g. ice packs).",
    "Breaking bonds costs energy; making bonds pays energy back. If making pays back more than breaking cost, there's energy left over: exothermic.",
    "Bond energy sums: energy in (bonds broken) − energy out (bonds made). Negative answer = exothermic.",
  ]],
  ["chemistry-chemical-reactions", chemistryVideos("rates of reaction collision theory catalysts"), [
    "Reactions happen when particles collide hard enough. Anything that makes collisions more frequent, or harder, speeds things up.",
    "More concentrated or more surface area = more collisions. Hotter = faster particles, so more collisions AND more of them hard enough. A catalyst lowers the energy needed, so more collisions succeed.",
    "On a graph, the steepest part is the start. When the line goes flat, one reactant has run out.",
  ]],
  ["chemistry-equilibrium", chemistryVideos("reversible reactions equilibrium haber process contact process"), [
    "Some reactions go both ways at once. In a sealed container they settle into **equilibrium**: forwards and backwards at the same speed, so nothing seems to change.",
    "Change the conditions and the equilibrium shifts to fight the change. Heat it up and it shifts the way that absorbs heat. Squeeze it and it shifts to the side with fewer gas molecules.",
    "Haber and Contact processes use 450 °C because lower temperatures give more product but far too slowly — it's a compromise.",
  ]],
  ["chemistry-redox", chemistryVideos("redox oxidation reduction oxidising agent"), [
    "Oxidation and reduction always happen together. **OIL RIG**: Oxidation Is Loss of electrons, Reduction Is Gain.",
    "Oxidation numbers track electrons: if a particle's number goes up, it was oxidised; if it goes down, it was reduced.",
    "The oxidising agent does the oxidising — so it gets reduced itself. Purple potassium manganate(VII) turning colourless is the classic sign of an oxidising agent at work.",
  ]],
  ["chemistry-acids-bases-salts", chemistryVideos("acids bases indicators strong weak acids oxides"), [
    "Acids release H⁺ ions (pH below 7); alkalis release OH⁻ ions (pH above 7). When they meet, H⁺ and OH⁻ make water: neutralisation.",
    "Strong acids split up completely in water; weak acids only partly. That's about strength, not how much acid is in the bottle.",
    "Metal oxides are basic, non-metal oxides are acidic, and aluminium and zinc oxides are amphoteric — they react with both.",
  ]],
  ["chemistry-salts", chemistryVideos("preparing salts solubility rules"), [
    "Name the salt from its acid: hydrochloric → chloride, sulfuric → sulfate, nitric → nitrate.",
    "Pick the method by asking two questions. Is the salt insoluble? Precipitate it and filter. Is it a sodium, potassium or ammonium salt? Titrate. Otherwise add an excess of an insoluble solid to acid, filter, crystallise.",
    "Solubility shortcut: sodium, potassium, ammonium and nitrate salts always dissolve.",
  ]],
  ["chemistry-periodic-table", chemistryVideos("periodic table groups periods trends"), [
    "Columns are **groups**: same number of outer electrons, so similar reactions. Rows are **periods**: same number of shells.",
    "Metals on the left, non-metals on the right. The group number tells you the outer electrons and so the charge of the ion.",
  ]],
  ["chemistry-group-properties", chemistryVideos("group 1 alkali metals group 7 halogens transition metals"), [
    "Group I metals get MORE reactive going down: lithium fizzes, sodium zooms around, potassium bursts into a lilac flame.",
    "Group VII halogens get LESS reactive going down. A more reactive halogen pushes a less reactive one out of its compound (displacement).",
    "Transition metals are the tough, dense ones with coloured compounds and handy catalytic powers. Noble gases have full shells, so they hardly react at all.",
  ]],
  ["chemistry-metals", chemistryVideos("properties of metals alloys"), [
    "Metals conduct, bend without snapping and usually have high melting points.",
    "Alloys mix in atoms of a different size. They jam the layers so they can't slide as easily, making the alloy harder — like putting pebbles between sheets of glass.",
    "Match the use to the property: aluminium for planes (light), copper for wires (conducts and stretches into wire), stainless steel for cutlery (doesn't rust).",
  ]],
  ["chemistry-reactivity-series", chemistryVideos("reactivity series displacement reactions"), [
    "The reactivity series is a league table. A metal higher up kicks a lower one out of its compound: magnesium dropped in copper sulfate gets coated in copper.",
    "Very reactive metals react with cold water; middle ones only with steam; copper and below don't react with water or acid at all.",
    "Aluminium cheats: it's quite reactive, but a thin oxide layer protects it, so it looks unreactive.",
  ]],
  ["chemistry-extraction-corrosion", chemistryVideos("blast furnace extraction of metals rusting"), [
    "Rust needs BOTH water and oxygen. Block them with paint, oil or plastic. Or coat iron in zinc, which corrodes first and sacrifices itself to protect the iron.",
    "How you extract a metal depends on where it sits compared with carbon. Below carbon: heat with carbon to steal the oxygen. Above carbon: electrolysis.",
    "In the blast furnace, carbon monoxide steals oxygen from iron oxide, leaving iron. Limestone mops up sandy impurities as slag.",
  ]],
  ["chemistry-air-water", chemistryVideos("tests for water water treatment fertilisers"), [
    "Tests for water: white copper sulfate turns blue; blue cobalt chloride turns pink. Pure water boils at exactly 100 °C.",
    "Tap water is cleaned in stages: let solids settle, filter, use carbon to remove smells, then add chlorine to kill germs.",
    "Fertilisers feed plants nitrogen, phosphorus and potassium (NPK). Too much runs into rivers and starves the water of oxygen.",
  ]],
  ["chemistry-air-quality", chemistryVideos("air pollution greenhouse effect catalytic converters"), [
    "Air is about 78% nitrogen and 21% oxygen. Most pollutants come from burning fuels.",
    "Keep the problems straight: CO₂ and methane → climate change. SO₂ and nitrogen oxides → acid rain. CO → poisonous.",
    "Greenhouse gases act like a blanket, trapping heat that would otherwise escape to space. Catalytic converters turn CO and NO into harmless CO₂ and N₂.",
  ]],
  ["chemistry-organic", chemistryVideos("homologous series functional groups naming organic compounds"), [
    "Organic chemistry is carbon chains. Count the carbons: meth 1, eth 2, prop 3, but 4.",
    "The ending tells you the family: -ane (alkane), -ene (alkene, has C=C), -ol (alcohol), -oic acid (carboxylic acid).",
    "Isomers are the same atoms arranged differently, like the same LEGO bricks built into a different shape.",
  ]],
  ["chemistry-fuels-alkanes", chemistryVideos("fractional distillation crude oil alkanes"), [
    "Crude oil is a mixture of hydrocarbons. Heat it, and in a tall column the small molecules rise to the top before condensing, while big ones condense near the bottom.",
    "Top fractions (gas, petrol) are runny and catch fire easily. Bottom ones (bitumen) are thick and sticky.",
    "Alkanes are boring — they mostly just burn. With chlorine and UV light, one hydrogen gets swapped for a chlorine (substitution).",
  ]],
  ["chemistry-alkenes", chemistryVideos("cracking alkenes bromine water addition reactions"), [
    "Cracking snaps long, less useful molecules into short, useful ones — and makes alkenes for plastics.",
    "Alkenes have a C=C double bond that can open up and grab other atoms (addition). That's why they turn orange bromine water colourless — the quick test for an alkene.",
    "Add hydrogen → alkane. Add steam → alcohol. Add bromine → dibromo compound.",
  ]],
  ["chemistry-alcohols-acids", chemistryVideos("ethanol fermentation hydration carboxylic acids esters"), [
    "Ethanol is made two ways. Fermentation: yeast and sugar — renewable but slow. Hydration: ethene and steam — fast and pure but uses crude oil.",
    "Oxidise ethanol and you get ethanoic acid (vinegar). It's a weak acid but still fizzes with carbonates.",
    "Acid + alcohol (with a sulfuric acid catalyst) → ester + water. Esters smell fruity, which is why they're used in flavourings.",
  ]],
  ["chemistry-polymers", chemistryVideos("addition condensation polymerisation nylon PET"), [
    "Polymers are long chains made by joining lots of small monomers, like paperclips in a chain.",
    "Addition polymers come from alkenes opening their double bonds — nothing else is made. Condensation polymers (nylon, PET) join two kinds of monomer and spit out water at each link.",
    "Most plastics don't rot, so they pile up in landfill and oceans. PET can be broken back into monomers and remade.",
  ]],
  ["chemistry-experimental-techniques", chemistryVideos("separation techniques chromatography titration"), [
    "Choose the separation by what you want: an insoluble solid → filter; a dissolved solid → crystallise; the liquid from a solution → distil; liquids with different boiling points → fractional distillation; dyes → chromatography.",
    "In chromatography, draw the start line in pencil (ink would run). Rf = how far the spot moved ÷ how far the solvent moved.",
    "Pure substances melt and boil at one exact temperature. Impurities make them melt lower and over a range.",
  ]],
  ["chemistry-identifying-ions", chemistryVideos("tests for ions flame tests tests for gases"), [
    "Learn the tests in families. Metal ions: add sodium hydroxide and look at the colour of the precipitate — copper is blue, iron(II) green, iron(III) red-brown.",
    "Then the ‘does it dissolve in excess?’ question separates the white ones: aluminium and zinc dissolve in excess NaOH, calcium doesn't; only zinc also dissolves in excess ammonia.",
    "Halides with silver nitrate: chloride white, bromide cream, iodide yellow. Gases: hydrogen pops, oxygen relights a glowing splint, CO₂ turns limewater milky.",
  ]],
  ["chemistry-practical-apparatus", chemistryVideos("laboratory apparatus burette pipette"), [
    "Chemistry glassware comes in two kinds: rough (beakers, measuring cylinders) and exact (pipettes, burettes, volumetric flasks). Exam questions ask which one, and why: the exact ones are more precise.",
    "A burette is read from the top down and always to two decimal places ending in 0 or 5, like 23.45 cm³. Write it any other way and the mark goes.",
  ]],
  ["chemistry-practical-titration", chemistryVideos("titration method concordant results"), [
    "A titration is careful pouring: add acid from a burette to a fixed amount of alkali until the indicator just changes colour. That exact volume lets you calculate an unknown concentration.",
    "Do a quick rough run first, then careful runs until two agree to within 0.10 cm³. Average only those two.",
  ]],
  ["chemistry-practical-rates", chemistryVideos("rate of reaction gas syringe experiment"), [
    "Collect the gas and watch how fast it comes. Fast at the start when there's plenty to react, slower as things get used up, and flat once one reactant runs out.",
    "Anything that makes particles bump into each other more often per second (more concentrated, hotter, more surface area) makes the curve steeper.",
  ]],
  ["chemistry-practical-energy", chemistryVideos("temperature change exothermic endothermic experiment"), [
    "If the thermometer goes up, the reaction is giving heat out (exothermic). If it goes down, the reaction is soaking heat in (endothermic).",
    "Heat leaking away makes your temperature change look smaller than it really is, so use a polystyrene cup with a lid and stir.",
  ]],
  ["chemistry-practical-graphs", chemistryVideos("drawing graphs practical results"), [
    "The graph marks are almost free: label both axes with units, choose a scale that fills more than half the grid, plot neat crosses, and draw one smooth line through the middle of them.",
    "If one point sits well away from the rest, circle it and ignore it for the line; it's anomalous.",
  ]],
  ["chemistry-practical-cation-tests", chemistryVideos("testing for cations sodium hydroxide ammonia"), [
    "Add sodium hydroxide a drop at a time: the colour of the solid that appears names most metal ions straight away (light blue copper, green iron(II), red-brown iron(III)).",
    "White solids need one more step. Add more NaOH: if it dissolves, it's aluminium or zinc. Then ammonia splits those two: zinc's dissolves, aluminium's stays.",
  ]],
  ["chemistry-practical-anion-gas-tests", chemistryVideos("testing for anions and gases"), [
    "For negative ions, add dilute nitric acid first to clear away carbonate, then silver nitrate (white, cream or yellow for chloride, bromide, iodide) or barium nitrate (white for sulfate).",
    "Each gas has one signature test: hydrogen squeaky pop, oxygen relights a glowing splint, carbon dioxide turns limewater milky, ammonia turns damp red litmus blue, chlorine bleaches it.",
  ]],
  ["chemistry-practical-separation", chemistryVideos("filtration crystallisation distillation chromatography"), [
    "Pick the method by asking what you want to keep: an insoluble solid (filter), a dissolved solid (crystallise), the liquid (distil), or coloured dyes (chromatography).",
    "Pure substances melt and boil at one sharp temperature. Impurities make them melt lower and over a range.",
  ]],
  ["chemistry-practical-salts-gases", chemistryVideos("preparing soluble and insoluble salts"), [
    "Two questions choose the recipe: is the salt soluble, and is the other starting material soluble? Insoluble salt: mix two solutions and filter. Soluble salt from a solid: add excess solid to acid, filter, crystallise. Two solutions: titrate.",
    "Collect a gas by asking whether it dissolves in water and whether it is heavier or lighter than air.",
  ]],
  ["chemistry-practical-planning", chemistryVideos("experimental errors accuracy precision"), [
    "Accurate means close to the true answer; precise means your repeats agree with each other. You can be precise but wrong if every reading has the same error.",
    "Every improvement must name the exact problem and the exact fix, such as ‘use a gas syringe because carbon dioxide dissolves in water’, never ‘be more careful’.",
  ]],
];

export const computerScienceEntries: Entry[] = [
  ["cs-data-representation", csVideos("binary hexadecimal two's complement", "01"), [
    "Computers only understand on/off, so everything is binary. Each place is worth double the one to its right: 128, 64, 32, 16, 8, 4, 2, 1.",
    "Hex is a shorthand for binary: each hex digit stands for exactly 4 bits. It's easier for humans to read, which is why colour codes and MAC addresses use it.",
    "Shifting left doubles, shifting right halves. Two's complement makes the leftmost bit worth −128, which lets 8 bits store −128 to 127.",
  ]],
  ["cs-text-sound-images", csVideos("character sets sound sampling images resolution", "01"), [
    "Text: every character has a number code. ASCII has room for 128 (or 256); Unicode has room for every language on Earth — but uses more bits per character.",
    "Sound: the computer measures the wave many times a second (sample rate) and stores each measurement with a number of bits (resolution). More of either = better sound, bigger file.",
    "Images: a grid of pixels, each storing a colour. More pixels or more bits per colour = sharper picture, bigger file.",
  ]],
  ["cs-storage-compression", csVideos("file size calculations compression lossy lossless", "01"), [
    "Units go up in 1024s: 1024 bytes = 1 KiB, 1024 KiB = 1 MiB, and so on.",
    "File size is just multiplying: pixels × bits per pixel for an image; samples per second × bits per sample × seconds for sound. Divide by 8 to get bytes.",
    "Lossy compression throws data away for good (fine for photos and music). Lossless keeps everything (essential for text and programs). RLE turns AAAA into 4A.",
  ]],
  ["cs-data-transmission", csVideos("packet switching serial parallel duplex USB", "02"), [
    "Data is chopped into packets, like a long letter sent as numbered postcards. Each postcard can take a different road; at the end they're put back in order.",
    "Serial sends one bit at a time down one wire — reliable over distance. Parallel sends several at once — fast, but the bits can drift out of step over long cables.",
    "Simplex = one-way street. Half-duplex = two-way, but one at a time. Full-duplex = two-way at the same time.",
  ]],
  ["cs-error-detection", csVideos("parity check checksum echo check ARQ check digit", "02"), [
    "Interference can flip bits, so we add checks. A parity bit makes the number of 1s always even (or always odd); if it arrives wrong, something changed.",
    "A checksum is a number worked out from the data and sent along. The receiver works it out again — if it doesn't match, ask for the data again.",
    "ARQ is ‘reply when you get it’: if no acknowledgement arrives before the timer runs out, the sender resends. Check digits catch typing mistakes in things like ISBNs.",
  ]],
  ["cs-encryption", csVideos("symmetric asymmetric encryption", "02"), [
    "Encryption doesn't stop someone grabbing your data — it makes what they grab meaningless.",
    "Symmetric: one key locks and unlocks. Problem: you have to send that key safely to the other person.",
    "Asymmetric: anyone can lock with your public key, but only your private key unlocks. Like a postbox — anyone can post, only you have the key to open it.",
  ]],
  ["cs-hardware", hardwareVideos("fetch decode execute von neumann"), [
    "The CPU is a chef following a recipe card by card: **fetch** the next instruction from memory, **decode** what it means, **execute** it, and repeat — billions of times a second.",
    "The registers are its little notepads: the PC remembers which instruction is next, the MAR holds where to look, the MDR holds what was found.",
    "Faster CPU: more cores (more chefs), bigger cache (ingredients kept on the counter), higher clock speed (working faster).",
  ]],
  ["cs-input-output", hardwareVideos("input output devices sensors"), [
    "Input devices get data in (keyboard, scanner, microphone, sensors); output devices get results out (screens, printers, speakers, actuators).",
    "Sensors measure the real world — temperature, light, pressure, moisture — and send readings to a microprocessor to decide what to do.",
    "Exam trick: always say which sensor, what it measures, and what happens next.",
  ]],
  ["cs-storage", hardwareVideos("RAM ROM secondary storage virtual memory cloud"), [
    "RAM is your desk: what you're working on right now, cleared when the power goes off. ROM is a printed instruction card that never changes — it holds the start-up instructions.",
    "Secondary storage keeps things long term. Hard disks are cheap and big but have moving parts; SSDs are fast and tough; optical discs are cheap but small.",
    "Virtual memory borrows some storage space as pretend RAM when the real RAM fills up — it works, but slowly. Cloud storage keeps your files on someone else's servers over the internet.",
  ]],
  ["cs-network-hardware", hardwareVideos("NIC MAC address IP address router"), [
    "A MAC address is like a device's fingerprint — set at the factory and never changes. An IP address is like a postal address — given by the network and can change when you move.",
    "IPv4 addresses are four numbers like 192.168.1.15; there weren't enough, so IPv6 uses much longer hex addresses.",
    "A router is the post office: it reads the address on each packet and sends it the right way.",
  ]],
  ["cs-software", csVideos("operating system functions interrupts", "04"), [
    "System software looks after the computer; application software does jobs for you. The operating system is the manager — memory, files, users, security, devices.",
    "An interrupt is a tap on the CPU's shoulder: ‘the printer's out of paper’ or ‘a key was pressed’. The CPU saves what it was doing, deals with it, then carries on exactly where it left off.",
  ]],
  ["cs-languages-translators", csVideos("high level low level compiler interpreter assembler IDE", "04"), [
    "High-level languages read almost like English and work on any computer. Low-level languages talk directly to the hardware — fast and powerful but hard to write.",
    "A compiler translates the whole program in one go and gives you a file to run. An interpreter translates line by line and stops at the first error — great while you're still writing.",
    "An IDE is the programmer's workshop: editor, translator, error messages and auto-complete in one place.",
  ]],
  ["cs-internet", csVideos("internet world wide web DNS cookies HTTPS", "05"), [
    "The internet is the roads; the World Wide Web is the shops you visit using them.",
    "Typing a URL: your browser asks a DNS server ‘what's the IP address for this name?’, then asks that web server for the page, then draws the HTML on screen.",
    "HTTPS means the conversation is encrypted. Cookies are small notes a website leaves in your browser — session cookies vanish when you close it; persistent ones stay.",
  ]],
  ["cs-digital-currency", csVideos("digital currency blockchain", "05"), [
    "Digital currency is money that only exists as data.",
    "Blockchain is a shared notebook copied onto lots of computers. Each page (block) includes a fingerprint (hash) of the page before it, so changing an old page breaks every page after it — cheating is obvious.",
  ]],
  ["cs-cyber-security", csVideos("cyber security threats phishing pharming DDoS malware", "05"), [
    "Phishing tricks YOU with a fake email. Pharming tricks your COMPUTER into taking you to a fake site even when you type the right address.",
    "A DDoS attack is thousands of hijacked computers all knocking at a server's door at once, so real visitors can't get in.",
    "Defences: strong passwords and two-step login, firewalls to filter traffic, anti-malware to find nasty software, encryption (SSL) to protect data in transit, and updates to patch holes.",
  ]],
  ["cs-emerging-tech", csVideos("automated systems sensors actuators microprocessor", "06"), [
    "Every automated system is the same loop: a **sensor** measures, a **microprocessor** compares with what it should be, an **actuator** does something about it, and repeat.",
    "Greenhouse too hot? Sensor reads 28 °C, microprocessor sees it's above 25 °C, motor opens the window. Keep checking.",
  ]],
  ["cs-robotics-ai", csVideos("robotics artificial intelligence expert systems machine learning", "06"), [
    "A robot needs three things: a physical body, sensors and actuators to sense and move, and a program telling it what to do.",
    "AI is a computer acting smart: it has data and rules, it can reason, and it can learn. An expert system copies a human expert using a knowledge base, rules and an inference engine.",
    "Machine learning is a program that gets better on its own as it sees more data — like a spam filter learning from every email you mark.",
  ]],
  ["cs-algorithms", csVideos("program development life cycle decomposition flowcharts", "07"), [
    "An algorithm is a recipe: clear steps in order. Before cooking, you analyse (what's needed?), design (plan it), code (write it), then test.",
    "Decomposition breaks a big problem into small ones; abstraction ignores the details that don't matter.",
    "Flowcharts draw the recipe: ovals for start/stop, rectangles for doing, parallelograms for input/output, diamonds for yes/no decisions.",
  ]],
  ["cs-standard-algorithms", csVideos("linear search bubble sort totalling counting", "07"), [
    "Linear search: look at each item in turn until you find it or run out. Simple, works on unsorted lists.",
    "Bubble sort: walk through the list swapping any neighbours in the wrong order; repeat until a full pass makes no swaps. The biggest values ‘bubble’ to the end.",
    "Totalling: start at 0 and keep adding. Counting: start at 0 and add 1 each time something matches. For max and min, start with the first item and replace it whenever you find something bigger or smaller.",
  ]],
  ["cs-validation-testing", csVideos("validation verification test data trace tables", "07"), [
    "Validation asks ‘is this sensible?’ (an age of 250 isn't). Verification asks ‘was it copied correctly?’ (type your password twice).",
    "Test with four kinds of data: normal, abnormal (should be rejected), extreme (the very edges that are allowed), and boundary (just inside and just outside each edge).",
    "Trace tables are pretending to be the computer: one column per variable, go line by line and write down every new value.",
  ]],
  ["cs-programming", csVideos("variables data types selection iteration pseudocode", "08"), [
    "Every program is built from three ideas: **sequence** (do things in order), **selection** (IF/CASE — choose), **iteration** (loops — repeat).",
    "FOR loops repeat a set number of times. WHILE checks first, so it might never run. REPEAT…UNTIL checks last, so it always runs at least once — perfect for ‘keep asking until the input is valid’.",
    "MOD gives the remainder; DIV gives the whole-number answer. 17 MOD 5 = 2 and 17 DIV 5 = 3.",
  ]],
  ["cs-subroutines", csVideos("procedures functions parameters local global variables", "08"), [
    "A procedure is a mini-program you can call by name to do a job. A function is the same, but it hands back an answer you can use.",
    "Parameters are the ingredients you pass in. Local variables live and die inside the subroutine; global ones can be seen everywhere.",
    "SUBSTRING(\"Computer\", 1, 3) means ‘start at letter 1, take 3 letters’ → \"Com\".",
  ]],
  ["cs-arrays-files", csVideos("arrays 2D arrays file handling", "08"), [
    "An array is a row of numbered boxes with one name. Names[3] is the third box.",
    "A 2D array is a grid — rows and columns. Use one loop inside another to visit every box.",
    "Variables vanish when a program closes; files don't. Open the file, read or write, then close it.",
  ]],
  ["cs-databases", csVideos("databases SQL primary key", "09"), [
    "A database table is a spreadsheet with rules: each row is a **record**, each column a **field**. The **primary key** is the field that's different for every record, like a student ID.",
    "SQL reads like English: SELECT the columns you want FROM the table WHERE the rows match ORDER BY how to sort. SUM adds up a column; COUNT counts rows.",
  ]],
  ["cs-boolean-logic", csVideos("logic gates truth tables logic circuits", "10"), [
    "Logic gates are tiny decision-makers. **AND**: both inputs on. **OR**: at least one on. **NOT**: flips it. **NAND/NOR**: the opposite of AND/OR. **XOR**: exactly one on.",
    "Truth tables list every possible input — 3 inputs means 8 rows. Count 000 to 111 in binary so you don't miss one.",
    "Turning words into logic: ‘and’ → AND, ‘or’ → OR, ‘not’ → NOT. Use brackets to show what goes together.",
  ]],
  ["cs-exam-technique", csVideos("exam technique", "1–10"), [
    "Two papers, equal weight: Paper 1 is how computers work, Paper 2 is algorithms, programming, databases and logic. No calculators in either.",
    "The command word is an instruction: ‘state’ wants a word or phrase, ‘describe’ wants the steps, ‘explain’ wants a reason joined with ‘because’. Count the marks and give that many separate points.",
  ]],
];
