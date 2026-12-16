/**
 * Original Physics 5054 topic questions with worked answers and diagrams. Written for Study Sprint;
 * numbers checked by computation. Take g = 9.8 N/kg unless the question says otherwise.
 */
import type { QuestionSet } from "../questions";
import { maker, part } from "./helpers";

export const physicsTopicSet: QuestionSet = { id: "physics-topic-practice", subjectId: "physics", title: "Physics 5054 topic practice", description: "Calculations and explanations for every topic, with circuit, force and graph diagrams." };
const q = maker("physics-topic-practice", "physics");

export const physicsTopicQuestions = [
  // ───────────── Motion, forces and energy ─────────────
  q("motion", "1", "easy", "The speed–time graph shows a cyclist's journey.", [
    part("a", "Find the acceleration during the first 10 s.", 2, "2 m/s²", ["Gradient = change in speed ÷ time = 20 ÷ 10."]),
    part("b", "Find the total distance travelled.", 3, "600 m", ["Area: ½ × 10 × 20 + 20 × 20 + ½ × 10 × 20 = 100 + 400 + 100."]),
    part("c", "Find the average speed for the whole journey.", 1, "15 m/s", ["600 ÷ 40."]),
  ], { diagram: { kind: "graph", x: [0, 45, 5], y: [0, 25, 5], xLabel: "time / s", yLabel: "speed / m/s", curves: [{ points: [[0, 0], [10, 20], [30, 20], [40, 0]] }] } }),
  q("motion", "2", "medium", "The diagram shows the horizontal forces on a 5.0 kg box on a floor.", [
    part("a", "Find the resultant force on the box.", 2, "12 N to the right", ["20 − 8."]),
    part("b", "Find the acceleration of the box.", 2, "2.4 m/s²", ["a = F ÷ m = 12 ÷ 5.0."]),
    part("c", "Find the weight of the box. (g = 9.8 N/kg)", 1, "49 N", ["W = mg = 5.0 × 9.8."]),
  ], { diagram: { kind: "geo", shapes: [{ t: "poly", pts: [[0, 0], [3, 0], [3, 2], [0, 2]], fill: true }, { t: "seg", a: [3, 1], b: [6, 1], arrow: true, label: "20 N", side: 1 }, { t: "seg", a: [0, 1], b: [-1.5, 1], arrow: true, label: "8 N", side: -1 }, { t: "seg", a: [-2.5, 0], b: [5.5, 0] }, { t: "label", at: [1.5, 1], text: "5.0 kg" }] } }),
  q("motion", "3", "medium", "A uniform plank is balanced at its centre. A 400 N weight sits 1.5 m to the left of the pivot. A child sits 2.0 m to the right of the pivot and the plank balances.", [
    part("a", "State the principle of moments.", 1, "For a body in equilibrium, the sum of clockwise moments about a point equals the sum of anticlockwise moments about that point.", []),
    part("b", "Find the weight of the child.", 2, "300 N", ["400 × 1.5 = W × 2.0 → W = 600 ÷ 2.0."]),
  ], { diagram: { kind: "geo", shapes: [{ t: "seg", a: [-4, 0], b: [4, 0], thick: true }, { t: "poly", pts: [[-0.4, -0.8], [0.4, -0.8], [0, 0]], fill: true }, { t: "seg", a: [-3, 0], b: [-3, -1.6], arrow: true, label: "400 N", side: -1 }, { t: "seg", a: [4, 0], b: [4, -1.6], arrow: true, label: "W", side: 1 }, { t: "seg", a: [-3, 0.5], b: [0, 0.5], dashed: true, label: "1.5 m", side: 1 }, { t: "seg", a: [0, 0.5], b: [4, 0.5], dashed: true, label: "2.0 m", side: 1 }] } }),
  q("motion", "4", "medium", "A car of mass 1200 kg travels at 15 m/s. It hits a barrier and stops in 0.50 s.", [
    part("a", "Find the momentum of the car before the collision.", 2, "18 000 kg m/s", ["p = mv = 1200 × 15."]),
    part("b", "Find the average force on the car during the collision.", 2, "36 000 N", ["Force = change in momentum ÷ time = 18 000 ÷ 0.50."]),
    part("c", "Explain how a crumple zone reduces the force on the passengers.", 2, "It increases the time taken to stop, so the same change in momentum happens over a longer time and the force is smaller.", []),
  ]),
  q("motion", "5", "easy", "A 2.0 kg ball is dropped from a height of 5.0 m. Ignore air resistance. (g = 9.8 N/kg)", [
    part("a", "Find the gravitational potential energy lost by the ball.", 2, "98 J", ["Ep = mgh = 2.0 × 9.8 × 5.0."]),
    part("b", "Find the speed of the ball just before it hits the ground.", 2, "9.9 m/s", ["½mv² = 98 → v² = 98 → v = 9.90."]),
    part("c", "A motor gives out 500 J of useful energy from 800 J of input. Find its efficiency.", 2, "62.5%", ["500 ÷ 800 × 100."]),
  ]),
  q("motion", "6", "medium", undefined, [
    part("a", "A box exerts a force of 600 N on an area of 0.030 m². Find the pressure.", 2, "20 000 Pa", ["p = F ÷ A."]),
    part("b", "Find the extra pressure at a depth of 4.0 m in water. (density of water 1000 kg/m³, g = 9.8 N/kg)", 2, "39 200 Pa", ["Δp = ρgΔh = 1000 × 9.8 × 4.0."]),
  ]),
  q("motion", "7", "medium", "A spring obeys Hooke's law. A 6.0 N load stretches it by 3.0 cm.", [
    part("a", "Find the spring constant in N/cm.", 1, "2.0 N/cm", ["k = F ÷ x."]),
    part("b", "Find the extension for a 10 N load (still below the limit of proportionality).", 1, "5.0 cm", ["10 ÷ 2.0."]),
    part("c", "Describe the load–extension graph up to the limit of proportionality.", 1, "A straight line through the origin.", []),
  ], { diagram: { kind: "graph", x: [0, 6, 1], y: [0, 12, 2], xLabel: "extension / cm", yLabel: "load / N", curves: [{ points: [[0, 0], [4, 8], [5.5, 9.6]] }] } }),
  q("motion", "8", "easy", "A crane lifts an 800 N load through a height of 15 m in 20 s.", [
    part("a", "Find the work done on the load.", 2, "12 000 J", ["W = Fd = 800 × 15."]),
    part("b", "Find the useful power output of the crane.", 2, "600 W", ["P = W ÷ t = 12 000 ÷ 20."]),
  ]),

  // ───────────── Thermal physics ─────────────
  q("thermal", "1", "medium", "0.50 kg of water is heated from 20 °C to 80 °C. The specific heat capacity of water is 4200 J/(kg °C).", [
    part("a", "Find the energy needed.", 2, "126 000 J", ["ΔE = mcΔθ = 0.50 × 4200 × 60."]),
    part("b", "A 2000 W heater supplies the energy. How long does it take, assuming no energy is lost?", 2, "63 s", ["t = E ÷ P = 126 000 ÷ 2000."]),
  ]),
  q("thermal", "2", "medium", "The graph shows the temperature of a substance as it is heated steadily.", [
    part("a", "Which section, AB, BC or CD, shows the substance melting?", 1, "BC", ["The temperature stays constant while it changes state."]),
    part("b", "Explain why the temperature does not rise during this section.", 2, "The energy supplied is used to break the forces (bonds) between particles, not to increase their kinetic energy.", []),
    part("c", "Find the energy needed to melt 0.20 kg of ice. (specific latent heat of fusion = 3.34 × 10⁵ J/kg)", 2, "66 800 J", ["E = mL = 0.20 × 3.34 × 10⁵."]),
  ], { diagram: { kind: "graph", x: [0, 12, 2], y: [-20, 60, 20], xLabel: "time / min", yLabel: "temperature / °C", curves: [{ points: [[0, -20], [2, 0], [6, 0], [10, 50]] }], points: [{ at: [0, -20], label: "A" }, { at: [2, 0], label: "B" }, { at: [6, 0], label: "C" }, { at: [10, 50], label: "D" }] } }),
  q("thermal", "3", "medium", "A gas is kept in a sealed container.", [
    part("a", "Explain, in terms of particles, why the pressure rises when the gas is heated.", 3, "The particles move faster, so they hit the walls more often and with more force; more force per unit area means higher pressure.", []),
    part("b", "At constant temperature a gas at 100 kPa has a volume of 40 cm³. It is compressed to 25 cm³. Find the new pressure.", 2, "160 kPa", ["pV = constant: 100 × 40 = p × 25."]),
  ]),
  q("thermal", "4", "easy", undefined, [
    part("a", "Convert 27 °C into kelvin.", 1, "300 K", ["Add 273."]),
    part("b", "What is absolute zero in °C?", 1, "−273 °C", []),
    part("c", "Explain why a matt black can cools faster than a shiny silver can of the same size at the same temperature.", 2, "Matt black surfaces are better emitters of infrared radiation than shiny ones.", []),
  ]),
  q("thermal", "5", "medium", undefined, [
    part("a", "Explain why evaporation cools the liquid left behind.", 2, "The most energetic (fastest) particles escape from the surface, so the average kinetic energy of the particles left behind falls.", []),
    part("b", "State two ways to make a puddle evaporate faster.", 2, "Any two: raise the temperature; increase the surface area; blow air across it (wind).", []),
  ]),
  q("thermal", "6", "easy", undefined, [
    part("a", "Name the process by which thermal energy travels through a metal spoon.", 1, "Conduction", []),
    part("b", "Explain why the heater in a room is placed near the floor.", 2, "Air near the heater warms, expands, becomes less dense and rises; cooler, denser air sinks to replace it, setting up a convection current that heats the whole room.", []),
    part("c", "Name the only way thermal energy can travel through a vacuum.", 1, "Infrared radiation", []),
  ]),

  // ───────────── Waves ─────────────
  q("waves", "1", "easy", "The graph shows a wave at one instant. Its frequency is 50 Hz.", [
    part("a", "Write down the amplitude.", 1, "3 cm", []),
    part("b", "Write down the wavelength.", 1, "8 cm", ["One full cycle takes 8 cm."]),
    part("c", "Find the speed of the wave in m/s.", 2, "4 m/s", ["v = fλ = 50 × 0.08."]),
  ], { diagram: { kind: "graph", x: [0, 16, 2], y: [-4, 4, 1], xLabel: "distance / cm", yLabel: "displacement / cm", curves: [{ f: (x) => 3 * Math.sin((2 * Math.PI * x) / 8) }] } }),
  q("waves", "2", "medium", "Light passes from air into glass. The angle of incidence is 40° and the angle of refraction is 25°.", [
    part("a", "Find the refractive index of the glass.", 2, "1.52", ["n = sin i ÷ sin r = 0.6428 ÷ 0.4226."]),
    part("b", "Find the speed of light in the glass. (speed in air = 3.0 × 10⁸ m/s)", 2, "1.97 × 10⁸ m/s", ["3.0 × 10⁸ ÷ 1.52."]),
    part("c", "Does the ray bend towards or away from the normal? Why?", 1, "Towards the normal, because light slows down in the glass.", []),
  ], { diagram: { kind: "geo", shapes: [{ t: "poly", pts: [[-3, 0], [3, 0], [3, -3], [-3, -3]], fill: true }, { t: "seg", a: [0, 3], b: [0, -3], dashed: true }, { t: "seg", a: [-1.93, 2.3], b: [0, 0], arrow: true }, { t: "seg", a: [0, 0], b: [1.27, -2.72], arrow: true }, { t: "angle", at: [0, 0], from: [0, 3], to: [-1.93, 2.3], label: "40°", r: 26 }, { t: "angle", at: [0, 0], from: [0, -3], to: [1.27, -2.72], label: "25°", r: 26 }, { t: "label", at: [-2.3, -0.5], text: "glass" }, { t: "label", at: [-2.4, 0.5], text: "air" }] } }),
  q("waves", "3", "medium", "The glass in a fibre has a refractive index of 1.5.", [
    part("a", "Find the critical angle.", 2, "41.8°", ["sin c = 1/n = 1/1.5 → c = 41.81°."]),
    part("b", "Light inside the glass hits the surface at 45°. What happens? Explain.", 2, "Total internal reflection, because 45° is bigger than the critical angle.", []),
    part("c", "Give one use of total internal reflection.", 1, "Optical fibres (communications or endoscopes), or reflecting prisms in periscopes/binoculars.", []),
  ]),
  q("waves", "4", "easy", "A ray of light hits a plane mirror. The angle between the ray and the mirror is 55°.", [
    part("a", "Find the angle of incidence.", 1, "35°", ["The angle of incidence is measured from the normal: 90 − 55."]),
    part("b", "Find the angle of reflection.", 1, "35°", ["Angle of reflection = angle of incidence."]),
    part("c", "Describe the image in a plane mirror.", 2, "Virtual, upright, the same size as the object, and as far behind the mirror as the object is in front (laterally inverted).", []),
  ]),
  q("waves", "5", "medium", "A student stands 204 m from a cliff and claps. She hears the echo 1.2 s later.", [
    part("a", "Find the speed of sound.", 2, "340 m/s", ["The sound travels there and back: 2 × 204 = 408 m.", "408 ÷ 1.2."]),
    part("b", "State the range of frequencies a healthy human ear can hear.", 1, "20 Hz to 20 000 Hz", []),
    part("c", "What is ultrasound? Give one use.", 2, "Sound above 20 kHz; used for prenatal scans, sonar/echo-sounding or cleaning.", []),
  ]),
  q("waves", "6", "medium", undefined, [
    part("a", "List these in order of increasing wavelength: X-rays, radio waves, visible light, microwaves.", 1, "X-rays, visible light, microwaves, radio waves", []),
    part("b", "Find the wavelength of a radio wave of frequency 100 MHz. (c = 3.0 × 10⁸ m/s)", 2, "3.0 m", ["λ = c ÷ f = 3.0 × 10⁸ ÷ 1.0 × 10⁸."]),
    part("c", "Name the part of the spectrum used in a TV remote control.", 1, "Infrared", []),
  ]),
  q("waves", "7", "hard", "An object is placed 30 cm from a converging lens of focal length 10 cm.", [
    part("a", "Describe the image formed.", 3, "Real, inverted and diminished (smaller), between F and 2F on the other side of the lens.", ["The object is beyond 2F (20 cm)."]),
    part("b", "Where must the object be placed for the lens to act as a magnifying glass?", 1, "Closer to the lens than the focal point (less than 10 cm away).", []),
  ], { diagram: { kind: "geo", shapes: [{ t: "seg", a: [-9, 0], b: [7, 0], dashed: true }, { t: "seg", a: [0, -3], b: [0, 3], thick: true }, { t: "seg", a: [-6, 0], b: [-6, 2], arrow: true, label: "object", side: 1 }, { t: "point", at: [-2, 0], label: "F", dir: "s" }, { t: "point", at: [2, 0], label: "F", dir: "s" }, { t: "point", at: [-4, 0], label: "2F", dir: "s" }, { t: "point", at: [4, 0], label: "2F", dir: "s" }] } }),

  // ───────────── Electrical quantities ─────────────
  q("electrical-quantities", "1", "easy", undefined, [
    part("a", "A current of 0.50 A flows for 2.0 minutes. Find the charge that passes.", 2, "60 C", ["Q = It = 0.50 × 120."]),
    part("b", "24 J of energy is transferred when 2.0 C of charge passes through a lamp. Find the p.d. across the lamp.", 2, "12 V", ["V = W ÷ Q."]),
  ]),
  q("electrical-quantities", "2", "medium", "The graph shows the current–voltage characteristics of a resistor (straight line) and a filament lamp (curve).", [
    part("a", "Which component is ohmic? Explain.", 2, "The resistor: its current is directly proportional to the p.d. (a straight line through the origin), so its resistance is constant.", []),
    part("b", "Find the resistance of the resistor.", 2, "5 Ω", ["At 4 V the current is 0.8 A: R = V ÷ I = 4 ÷ 0.8."]),
    part("c", "Explain why the lamp's graph curves.", 2, "As the current increases the filament gets hotter and its resistance increases, so the current rises less for each extra volt.", []),
  ], { diagram: { kind: "graph", x: [0, 6, 1], y: [0, 1.2, 0.2], xLabel: "p.d. / V", yLabel: "current / A", curves: [{ f: (v) => v / 5, label: "resistor" }, { f: (v) => 0.42 * Math.sqrt(v), label: "lamp", dashed: true }] } }),
  q("electrical-quantities", "3", "medium", "A wire has a resistance of 2.0 Ω.", [
    part("a", "Find the resistance of a wire of the same material and thickness but twice the length.", 1, "4.0 Ω", ["R ∝ length."]),
    part("b", "Find the resistance of a wire of the same material and length but twice the diameter.", 2, "0.50 Ω", ["Doubling the diameter makes the area 4 times bigger; R ∝ 1/area, so 2.0 ÷ 4."]),
  ]),
  q("electrical-quantities", "4", "medium", "A kettle is rated 2.3 kW, 230 V.", [
    part("a", "Find the current in the kettle.", 2, "10 A", ["I = P ÷ V = 2300 ÷ 230."]),
    part("b", "Find the energy it transfers in 3.0 minutes in joules.", 2, "414 000 J", ["E = Pt = 2300 × 180."]),
    part("c", "It is used for 6 minutes a day for 30 days. Electricity costs 20 cents per kWh. Find the cost.", 3, "138 cents ($1.38)", ["Time = 30 × 0.1 h = 3 h.", "Energy = 2.3 × 3 = 6.9 kWh.", "6.9 × 20."]),
  ]),
  q("electrical-quantities", "5", "easy", "A polythene rod is rubbed with a cloth and becomes negatively charged.", [
    part("a", "Explain how the rod becomes charged.", 2, "Electrons are transferred from the cloth to the rod by friction.", []),
    part("b", "What charge does the cloth have?", 1, "Positive (equal in size)", []),
    part("c", "The rod is held near another negatively charged rod hung on a thread. What happens?", 1, "The hanging rod is repelled (like charges repel).", []),
  ]),
  q("electrical-quantities", "6", "easy", undefined, [
    part("a", "State the difference between e.m.f. and p.d.", 2, "e.m.f. is the energy given to each unit of charge by the source (cell); p.d. is the energy transferred by each unit of charge as it passes through a component.", []),
    part("b", "State the unit of resistance and give its symbol.", 1, "ohm, Ω", []),
  ]),

  // ───────────── Electric circuits ─────────────
  q("electric-circuits", "1", "easy", "In the circuit, a 9.0 V battery is connected to resistors of 2.0 Ω and 4.0 Ω in series.", [
    part("a", "Find the total resistance.", 1, "6.0 Ω", ["Series: add."]),
    part("b", "Find the current.", 2, "1.5 A", ["I = 9.0 ÷ 6.0."]),
    part("c", "Find the p.d. across the 4.0 Ω resistor.", 1, "6.0 V", ["V = IR = 1.5 × 4.0."]),
  ], { diagram: { kind: "circuit", series: [{ t: "battery", label: "9.0 V" }, { t: "ammeter" }, { t: "resistor", label: "2.0 Ω" }, { t: "resistor", label: "4.0 Ω" }] } }),
  q("electric-circuits", "2", "medium", "A 12 V supply is connected to a 6.0 Ω resistor and a 3.0 Ω resistor in parallel.", [
    part("a", "Find the combined resistance.", 2, "2.0 Ω", ["1/R = 1/6 + 1/3 = 1/2."]),
    part("b", "Find the current from the supply.", 1, "6.0 A", ["12 ÷ 2.0."]),
    part("c", "Find the current in the 6.0 Ω resistor.", 1, "2.0 A", ["Each branch gets the full 12 V: 12 ÷ 6.0."]),
  ], { diagram: { kind: "circuit", series: [{ t: "cell", label: "12 V" }, { t: "ammeter" }], parallel: [[{ t: "resistor", label: "6.0 Ω" }], [{ t: "resistor", label: "3.0 Ω" }]] } }),
  q("electric-circuits", "3", "hard", "A 4.0 Ω resistor is in series with a parallel pair of 6.0 Ω and 12 Ω resistors. The supply is 12 V.", [
    part("a", "Find the resistance of the parallel pair.", 2, "4.0 Ω", ["(6 × 12) ÷ (6 + 12) = 72 ÷ 18."]),
    part("b", "Find the current from the supply.", 2, "1.5 A", ["Total 8.0 Ω: 12 ÷ 8.0."]),
    part("c", "Find the current in the 6.0 Ω resistor.", 2, "1.0 A", ["p.d. across the pair = 1.5 × 4.0 = 6.0 V.", "6.0 ÷ 6.0."]),
  ], { diagram: { kind: "circuit", series: [{ t: "battery", label: "12 V" }, { t: "resistor", label: "4.0 Ω" }], parallel: [[{ t: "resistor", label: "6.0 Ω" }], [{ t: "resistor", label: "12 Ω" }]] } }),
  q("electric-circuits", "4", "medium", "A potential divider has a 1.0 kΩ resistor and a light-dependent resistor (LDR) in series across a 6.0 V supply.", [
    part("a", "In the dark the LDR has resistance 2.0 kΩ. Find the p.d. across the LDR.", 2, "4.0 V", ["Shared in the ratio of resistances: 6.0 × 2 ÷ 3."]),
    part("b", "What happens to the p.d. across the LDR when light shines on it? Explain.", 2, "It falls, because the LDR's resistance decreases in light, so it takes a smaller share of the supply p.d.", []),
  ], { diagram: { kind: "circuit", series: [{ t: "cell", label: "6.0 V" }, { t: "resistor", label: "1.0 kΩ" }, { t: "ldr" }] } }),
  q("electric-circuits", "5", "easy", "Two identical lamps are connected in series to a 6.0 V battery.", [
    part("a", "What is the p.d. across each lamp?", 1, "3.0 V", ["Series: the p.d. is shared equally between identical lamps."]),
    part("b", "How should a voltmeter be connected to measure the p.d. across one lamp?", 1, "In parallel with that lamp.", []),
    part("c", "One lamp breaks. What happens to the other? Why?", 2, "It goes out, because the series circuit is broken and no current flows.", []),
  ], { diagram: { kind: "circuit", series: [{ t: "battery", label: "6.0 V" }, { t: "lamp" }, { t: "lamp" }, { t: "switch" }] } }),
  q("electric-circuits", "6", "medium", "A 2.3 kW, 230 V heater is fitted with a fuse.", [
    part("a", "Choose the best fuse from 3 A, 5 A and 13 A. Explain.", 2, "13 A, because the normal current is 10 A; it must be just above the normal current.", ["I = 2300 ÷ 230 = 10 A."]),
    part("b", "Explain how the earth wire and fuse protect the user if the live wire touches the metal case.", 3, "A large current flows from live to earth through the low-resistance earth wire; this melts the fuse, which breaks the circuit, so the case is not left live.", []),
  ]),

  // ───────────── Electromagnetic effects ─────────────
  q("electromagnetic-effects", "1", "medium", "A transformer has 500 turns on the primary coil and 25 turns on the secondary. The primary voltage is 230 V.", [
    part("a", "Find the output voltage.", 2, "11.5 V", ["Vs/Vp = Ns/Np → Vs = 230 × 25 ÷ 500."]),
    part("b", "Is this a step-up or step-down transformer?", 1, "Step-down", []),
    part("c", "The output current is 2.0 A. Assuming 100% efficiency, find the input current.", 2, "0.10 A", ["VpIp = VsIs → Ip = 11.5 × 2.0 ÷ 230."]),
  ], { diagram: { kind: "geo", shapes: [{ t: "poly", pts: [[0, 0], [6, 0], [6, 5], [0, 5]], thick: true }, { t: "poly", pts: [[1.2, 1.2], [4.8, 1.2], [4.8, 3.8], [1.2, 3.8]] }, { t: "label", at: [-1.4, 2.5], text: "500 turns" }, { t: "label", at: [7.3, 2.5], text: "25 turns" }, { t: "label", at: [3, 5.8], text: "iron core" }] } }),
  q("electromagnetic-effects", "2", "medium", "A magnet is pushed into a coil connected to a sensitive ammeter.", [
    part("a", "Explain why a current is induced.", 2, "The coil cuts the changing magnetic field (the magnetic flux through it changes), which induces an e.m.f. and so a current in the closed circuit.", []),
    part("b", "State two ways to increase the induced current.", 2, "Any two: move the magnet faster; use a stronger magnet; use more turns on the coil.", []),
    part("c", "What happens when the magnet is pulled out?", 1, "The current flows the opposite way.", []),
  ]),
  q("electromagnetic-effects", "3", "hard", "A wire carries a current into the page. It lies in a magnetic field pointing from left to right across the page.", [
    part("", "Use Fleming's left-hand rule to find the direction of the force on the wire.", 2, "Downwards (towards the bottom of the page)", ["First finger: field, left to right. Second finger: current, into the page. Thumb: motion, which points down the page."]),
  ], { diagram: { kind: "geo", shapes: [{ t: "label", at: [-4, 0], text: "N", size: 18 }, { t: "label", at: [4, 0], text: "S", size: 18 }, { t: "seg", a: [-3, 1.2], b: [3, 1.2], arrow: true }, { t: "seg", a: [-3, -1.2], b: [3, -1.2], arrow: true }, { t: "circle", c: [0, 0], r: 0.5 }, { t: "seg", a: [-0.35, -0.35], b: [0.35, 0.35] }, { t: "seg", a: [-0.35, 0.35], b: [0.35, -0.35] }, { t: "label", at: [0, -2.2], text: "current into page (⊗)" }] } }),
  q("electromagnetic-effects", "4", "hard", "A power station sends 1.0 MW through cables of total resistance 10 Ω.", [
    part("a", "Find the current and the power lost in the cables if it is sent at 20 kV.", 3, "50 A; 25 000 W", ["I = P ÷ V = 1 000 000 ÷ 20 000.", "Loss = I²R = 50² × 10."]),
    part("b", "Find the power lost if it is sent at 400 kV instead.", 2, "62.5 W", ["I = 2.5 A; 2.5² × 10."]),
    part("c", "Explain why electricity is transmitted at high voltage.", 1, "A higher voltage means a smaller current for the same power, and power loss (I²R) in the cables is much less.", []),
  ]),
  q("electromagnetic-effects", "5", "easy", undefined, [
    part("a", "State three ways to make an electromagnet stronger.", 3, "More turns on the coil; a bigger current; an iron core.", []),
    part("b", "Why is the core made of soft iron, not steel?", 1, "Soft iron loses its magnetism as soon as the current is switched off.", []),
  ]),
  q("electromagnetic-effects", "6", "medium", "A simple a.c. generator has a coil spinning in a magnetic field.", [
    part("a", "The coil spins faster. State two changes to the output.", 2, "The peak e.m.f. increases and the frequency increases.", []),
    part("b", "What is the job of the slip rings?", 1, "They keep a continuous connection between the spinning coil and the external circuit (allowing a.c. out).", []),
  ]),

  // ───────────── Nuclear physics ─────────────
  q("nuclear-physics", "1", "easy", "A carbon nucleus is written ¹⁴₆C.", [
    part("a", "State the numbers of protons, neutrons and electrons in a neutral atom.", 3, "6 protons, 8 neutrons, 6 electrons", ["Neutrons = 14 − 6."]),
    part("b", "What is an isotope?", 1, "Atoms of the same element (same proton number) with different numbers of neutrons.", []),
  ]),
  q("nuclear-physics", "2", "medium", undefined, [
    part("a", "Radium-226 (proton number 88) decays by alpha emission to radon. Write the nuclear equation.", 2, "²²⁶₈₈Ra → ²²²₈₆Rn + ⁴₂He", ["Mass number falls by 4, proton number by 2."]),
    part("b", "Carbon-14 (proton number 6) decays by beta emission. Write the nuclear equation.", 2, "¹⁴₆C → ¹⁴₇N + ⁰₋₁e", ["A neutron turns into a proton and an electron: mass number stays 14, proton number rises by 1."]),
  ]),
  q("nuclear-physics", "3", "medium", "The graph shows the count rate from a radioactive sample (background already subtracted).", [
    part("a", "Use the graph to find the half-life.", 2, "4 minutes", ["800 → 400 counts/min takes 4 minutes."]),
    part("b", "Find the count rate after 12 minutes.", 1, "100 counts/min", ["3 half-lives: 800 → 400 → 200 → 100."]),
  ], { diagram: { kind: "graph", x: [0, 16, 2], y: [0, 800, 100], xLabel: "time / min", yLabel: "count rate / counts per min", curves: [{ f: (t) => 800 * Math.pow(0.5, t / 4) }] } }),
  q("nuclear-physics", "4", "medium", "A sample's corrected count rate falls from 640 to 40 counts/min in 24 hours.", [
    part("a", "How many half-lives is this?", 1, "4", ["640 → 320 → 160 → 80 → 40."]),
    part("b", "Find the half-life.", 1, "6 hours", ["24 ÷ 4."]),
    part("c", "A reading of 680 counts/min included background of 40 counts/min. What was the corrected count rate?", 1, "640 counts/min", ["Subtract the background."]),
  ]),
  q("nuclear-physics", "5", "easy", undefined, [
    part("a", "Which radiation is stopped by a sheet of paper?", 1, "Alpha", []),
    part("b", "Which radiation is the most strongly ionising?", 1, "Alpha", []),
    part("c", "Which radiation is used to check the thickness of paper in a factory? Explain.", 2, "Beta, because it partly passes through paper, so changes in thickness change the count rate.", []),
    part("d", "Which radiation is used to sterilise medical equipment?", 1, "Gamma", []),
  ]),
  q("nuclear-physics", "6", "easy", undefined, [
    part("a", "Name two sources of background radiation.", 2, "Any two: radon gas from rocks; cosmic rays; food and drink; medical X-rays; nuclear power and weapons tests.", []),
    part("b", "Give two precautions when handling radioactive sources in a school laboratory.", 2, "Any two: use tongs; keep the source far from the body; store in a lead-lined box; minimise exposure time; never point it at people.", []),
    part("c", "State the difference between nuclear fission and nuclear fusion.", 2, "Fission: a large nucleus (e.g. uranium-235) splits into smaller ones after absorbing a neutron. Fusion: small nuclei (e.g. hydrogen) join to form a larger one, as in the Sun.", []),
  ]),

  // ───────────── Space physics ─────────────
  q("space-physics", "1", "medium", "The Earth orbits the Sun at a radius of 1.5 × 10¹¹ m. One year is 3.16 × 10⁷ s.", [
    part("", "Find the Earth's orbital speed.", 3, "3.0 × 10⁴ m/s (about 30 km/s)", ["v = 2πr ÷ T = 2π × 1.5 × 10¹¹ ÷ 3.16 × 10⁷ = 2.98 × 10⁴."]),
  ]),
  q("space-physics", "2", "medium", "The speed of light is 3.0 × 10⁸ m/s.", [
    part("a", "Light from the Sun takes 500 s to reach Earth. Find the distance from the Sun to the Earth.", 2, "1.5 × 10¹¹ m", ["d = vt."]),
    part("b", "A light-year is the distance light travels in one year (3.16 × 10⁷ s). Find it in metres.", 2, "9.5 × 10¹⁵ m", ["3.0 × 10⁸ × 3.16 × 10⁷ = 9.48 × 10¹⁵."]),
  ]),
  q("space-physics", "3", "easy", undefined, [
    part("", "Put these stages in the life of a Sun-sized star in order: white dwarf, main sequence star, nebula, red giant, protostar, planetary nebula.", 3, "nebula → protostar → main sequence star → red giant → planetary nebula → white dwarf", []),
  ]),
  q("space-physics", "4", "medium", undefined, [
    part("a", "What is redshift?", 1, "An increase in the observed wavelength of light from a galaxy moving away from us.", []),
    part("b", "Distant galaxies show bigger redshift. What does this tell us?", 2, "More distant galaxies are moving away faster, so the Universe is expanding (evidence for the Big Bang).", []),
    part("c", "Name one other piece of evidence for the Big Bang.", 1, "Cosmic microwave background radiation (CMBR).", []),
  ]),
  q("space-physics", "5", "hard", "The Hubble constant H₀ = 2.2 × 10⁻¹⁸ per second.", [
    part("a", "A galaxy is 4.0 × 10²⁴ m away. Find its speed of recession.", 2, "8.8 × 10⁶ m/s", ["v = H₀d."]),
    part("b", "Estimate the age of the Universe in seconds using 1/H₀.", 1, "4.5 × 10¹⁷ s", ["1 ÷ 2.2 × 10⁻¹⁸ = 4.55 × 10¹⁷."]),
  ]),
  q("space-physics", "6", "easy", undefined, [
    part("a", "A 60 kg astronaut is on Mars, where g = 3.7 N/kg. Find her weight there.", 2, "222 N", ["W = mg = 60 × 3.7."]),
    part("b", "What causes day and night on Earth?", 1, "The Earth spinning on its axis once every 24 hours.", []),
    part("c", "What causes the seasons?", 1, "The tilt of the Earth's axis, so each hemisphere leans towards the Sun for part of the year.", []),
  ]),

  // ───────────── Practical skills (Paper 4) ─────────────
  q("practical-skills", "1", "easy", "Readings from instruments.", [
    part("a", "A micrometer sleeve shows 3.5 mm and the thimble shows 41. With the jaws closed it read +0.02 mm. Find the diameter.", 2, "3.89 mm", ["Reading = 3.5 + 0.41 = 3.91 mm.", "Subtract the zero error: 3.91 − 0.02."]),
    part("b", "Why is the thickness of 50 sheets of paper measured instead of one?", 1, "One sheet is too thin to measure precisely with a ruler; measuring 50 and dividing by 50 reduces the effect of the reading error.", []),
    part("c", "A force meter reads 0.2 N with nothing hanging on it. With a mass on it, it reads 3.6 N. Find the weight of the mass.", 1, "3.4 N", ["Subtract the zero error: 3.6 − 0.2."]),
  ]),
  q("practical-skills", "2", "easy", "A pendulum experiment.", [
    part("a", "A pendulum takes 28.6 s for 20 oscillations. Calculate the period.", 1, "1.43 s", ["T = 28.6 ÷ 20."]),
    part("b", "Why is the fiducial marker placed at the lowest point of the swing?", 1, "The bob moves fastest there, so it is easiest to judge exactly when it passes, making the timing more accurate.", []),
    part("c", "State one variable kept constant when investigating how l affects T, and how it is kept constant.", 1, "The amplitude (release from the same small angle each time), or the mass of the bob (use the same bob).", []),
  ]),
  q("practical-skills", "3", "medium", "Density by displacement.", [
    part("a", "A stone of mass 81.0 g raises the water level in a measuring cylinder from 40 cm³ to 70 cm³. Calculate its density.", 2, "2.7 g/cm³", ["Volume = 70 − 40 = 30 cm³.", "Density = 81.0 ÷ 30."]),
    part("b", "Two students get 1.18 g/cm³ and 1.25 g/cm³ for the same liquid. Do they agree within the limits of experimental accuracy? Show the calculation.", 2, "Yes: the difference, 0.07 g/cm³, is about 6% of the mean (1.2 g/cm³), which is less than 10%.", ["Difference = 1.25 − 1.18 = 0.07.", "0.07 ÷ 1.215 × 100 ≈ 5.8%, under 10%."]),
    part("c", "Suggest why the stone is lowered on a thread rather than dropped in.", 1, "Dropping it would splash water out of the cylinder (or could crack it), so the measured volume would be wrong.", []),
  ]),
  q("practical-skills", "4", "medium", "Springs and moments.", [
    part("a", "A spring is 4.8 cm long with no load and 7.3 cm long with a 2.0 N load. Calculate the extension per unit load.", 2, "1.25 cm/N", ["Extension = 7.3 − 4.8 = 2.5 cm.", "2.5 ÷ 2.0."]),
    part("b", "A metre rule balances with 2.0 N hanging 30 cm from the pivot on one side. What force 20 cm from the pivot on the other side balances it?", 2, "3.0 N", ["2.0 × 30 = F × 20.", "F = 60 ÷ 20."]),
    part("c", "How does the extension–load graph show that the spring has passed its limit of proportionality?", 1, "The line stops being straight: it curves away from the straight line through the origin.", []),
  ]),
  q("practical-skills", "5", "easy", "A cooling experiment.", [
    part("a", "Why is the water stirred before each temperature reading?", 1, "So all the water is at the same temperature and the reading represents the whole of the water.", []),
    part("b", "Explain why the temperature falls fastest at the start.", 1, "The temperature difference between the water and the surroundings is largest at the start, so energy is lost fastest.", []),
    part("c", "Two beakers are compared, but one starts at 80 °C and the other at 70 °C. Why is this not a fair test?", 1, "The rate of cooling depends on the temperature difference with the room, so both must start at the same temperature.", []),
  ]),
  q("practical-skills", "6", "easy", "Optics with pins and lenses.", [
    part("a", "Why should pins P1 and P2 be placed far apart?", 1, "A small error in placing a pin then causes a smaller error in the direction of the line drawn through them.", []),
    part("b", "The angle between a ray and the surface of a glass block is 60°. What is the angle of incidence?", 1, "30°", ["Angles are measured from the normal: 90 − 60."]),
    part("c", "Describe a quick way to find the focal length of a converging lens.", 2, "Focus a distant object (e.g. a window) onto a screen using the lens; the distance from the centre of the lens to the screen is f.", []),
  ]),
  q("practical-skills", "7", "easy", "Finding the resistance of a wire.", [
    part("a", "The voltmeter reads 1.8 V and the ammeter reads 0.30 A. Calculate the resistance.", 1, "6.0 Ω", ["R = V ÷ I = 1.8 ÷ 0.30."]),
    part("b", "Why is the circuit switched off between readings?", 1, "To stop the wire heating up, which would change its resistance.", []),
    part("c", "Describe how the voltmeter is connected to measure the p.d. across the wire.", 1, "In parallel, with its leads connected to each end of the wire (the two crocodile clips).", []),
  ]),
  q("practical-skills", "8", "medium", "Graphs and gradients.", [
    part("a", "A best-fit line passes through (10 cm, 0.20 s²) and (90 cm, 3.40 s²). Calculate the gradient.", 2, "0.040 s²/cm", ["Δy = 3.40 − 0.20 = 3.20 s²; Δx = 90 − 10 = 80 cm.", "Gradient = 3.20 ÷ 80."]),
    part("b", "A graph of V against l is a straight line that does not pass through the origin. Is V proportional to l? Explain.", 1, "No: for proportionality the straight line must pass through the origin.", []),
    part("c", "Why should the gradient triangle be large?", 1, "Reading errors are then a smaller fraction of Δy and Δx, so the gradient is more accurate.", []),
  ]),
  q("practical-skills", "9", "hard", "Errors and planning.", [
    part("a", "A ruler is worn at the end, so every length reads 2 mm too long. Is this a random or a systematic error, and how is it corrected?", 2, "Systematic. Subtract 2 mm from every reading, or measure from a clear mark such as 10.0 cm and subtract.", []),
    part("b", "How many values of the independent variable should be used, and how should they be chosen?", 2, "At least 5 values, spread evenly over a wide range.", []),
    part("c", "Plan an experiment to find how the length of a wire affects its resistance.", 4, "Change the length between crocodile clips, measured with a metre rule (e.g. 20 to 100 cm in 20 cm steps). Measure V with a voltmeter in parallel and I with an ammeter in series; R = V ÷ I. Keep the same wire material and diameter, and switch off between readings so the temperature stays the same. Plot R against l: a straight line through the origin shows R is proportional to l.", []),
  ]),
];
