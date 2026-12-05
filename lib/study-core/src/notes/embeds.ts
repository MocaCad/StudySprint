/**
 * Zainematics lessons played inside the app, per Mathematics note.
 * Every video ID below was checked against YouTube's oEmbed service (author ZAINEMATICS) or
 * carries the channel's own class-notes link, so none of them point to another channel.
 * "start" is in seconds, used for chapters of the full-syllabus revision class.
 */
export interface EmbedVideo {
  id: string;
  title: string;
  start?: number;
}

const FULL = "hzOb2GGHt0o";
const full = (section: string, start: number): EmbedVideo => ({ id: FULL, title: `Full-syllabus revision class: ${section} section`, start });

const v = {
  setsListing: { id: "4BPLa2EiZnY", title: "Set notation and Venn diagrams: listing" },
  setsShade2: { id: "nLnBqvtWaXA", title: "Shading Venn diagrams (2 sets)" },
  setsShade3: { id: "V584HBQehLk", title: "Shading Venn diagrams (3 sets)" },
  standardForm: { id: "S_TdmHME730", title: "Standard form" },
  polygons: { id: "8JNLDITqHps", title: "Polygons" },
  ratios: { id: "ygEgrRGU2aE", title: "Ratios" },
  ratiosWorksheet: { id: "WerTrGQnr1E", title: "Daily maths: ratios worksheet" },
  maps: { id: "IkCvp-aefk0", title: "Maps and scales" },
  pie: { id: "iKwrUw1MSUk", title: "Pie charts" },
  compound: { id: "FsO2kSetR78", title: "Compound interest" },
  percentages: { id: "OAq6hZ6dzKw", title: "Percentages practice" },
  dailyMaths: { id: "5rLhyTMNPp8", title: "Daily maths: unit conversion, ratios, currency, maps" },
  rightTrig: { id: "tYh6ZDxQczQ", title: "Right-angled triangles, Pythagoras and trig ratios" },
  p1Trig: { id: "KKq9LP5Mp_Y", title: "Paper 1 trigonometry" },
  sineRule: { id: "WZbdhcNHWLk", title: "Sine rule" },
  cosineRule: { id: "ODYZ06CKS-0", title: "Cosine rule" },
  trigMarathon: { id: "jqbRxXFSuyc", title: "Area of a triangle, elevation, depression and bearings" },
  transformations: { id: "8yJbGjRGqgI", title: "Transformations masterclass" },
  transformations2: { id: "YYJZB1vEhko", title: "Transformations practice" },
  congruent: { id: "ggHO09ytrPw", title: "Congruent triangles" },
  sequences: { id: "iGK4iM9tWyY", title: "Number sequences (full topic, 2025)" },
  sequences1: { id: "Yb0DwBPxM1o", title: "Number sequences part 1" },
  graphFunction: { id: "I5q9uGaBp50", title: "Graph of a function" },
  smoothCurve: { id: "hAo62_AgN94", title: "Graphical solutions: drawing a smooth curve" },
  graphicalP2: { id: "XHsZNXa3-vc", title: "Paper 2 graphical solutions" },
  graphicalPP: { id: "-CqGI0LDqIU", title: "Graphical solutions past-paper questions" },
  functions: { id: "H_8f8IugyD0", title: "Asymptotes and functions (full topic, 2025)" },
  quadratics: { id: "EcPMhSeAR6A", title: "Quadratic equation solving" },
  simultaneous: { id: "HVvMJ_4RVJI", title: "Simultaneous equations with practice" },
  factorisation: { id: "wMvZSSaEKwE", title: "Factorisation part 1" },
  symmetry: { id: "aM4m1JTR_Do", title: "Rotational symmetry" },
  locus: { id: "7llxyrNrNac", title: "Locus and constructions: concepts" },
  locusPP: { id: "BXN7oJbKs1Q", title: "Locus and constructions: past-paper questions" },
  scatter: { id: "PbX9YgFZiMM", title: "Scatter plots, line of best fit and correlation" },
  statsMarathon: { id: "XsUlH_XFhL0", title: "Statistics marathon (all of O Level statistics)" },
  kinematics: { id: "xQoHVzgmxK0", title: "Kinematics practice" },
  probability1: { id: "pk4cpnQYrCg", title: "Probability part 1" },
  probability2: { id: "awAcAHikad8", title: "Probability part 2" },
  probabilityP1: { id: "HZREJDkVbQ4", title: "Paper 1 probability worksheet" },
  nets: { id: "pLHsr5P7Cmg", title: "Mensuration: nets of 3D shapes" },
  trigMensuration: { id: "a4WiV-EP8XU", title: "Paper 2 trigonometry and mensuration" },
  coordinate: { id: "pCQ87WQWaQg", title: "Coordinate geometry" },
  vectors: { id: "OKmv6psjrIA", title: "Vectors masterclass" },
} satisfies Record<string, EmbedVideo>;

const arithmetic = full("Arithmetic", 1083);
const dailySection = full("Daily maths", 2460);
const statsSection = full("Statistics", 4070);
const trigSection = full("Trigonometry", 5399);
const mensurationSection = full("Mensuration", 6702);
const similaritySection = full("Similarity in mensuration", 8033);
const coordSection = full("Coordinate geometry", 9103);
const algebraSection = full("Algebra", 9569);
const indicesSection = full("Indices", 9611);
const equationsSection = full("Equation solving", 9759);
const expansionSection = full("Expansions and factorisation", 9857);

export const lectureEmbeds: Record<string, EmbedVideo[]> = {
  "maths-types-of-number": [arithmetic],
  "maths-hcf-lcm-types": [arithmetic],
  "maths-sets": [v.setsListing, v.setsShade2, v.setsShade3],
  "maths-powers-roots": [arithmetic],
  "maths-fractions-decimals": [arithmetic],
  "maths-ordering-operations": [arithmetic],
  "maths-indices-1": [indicesSection],
  "maths-standard-form": [v.standardForm],
  "maths-estimation": [arithmetic],
  "maths-bounds": [arithmetic],
  "maths-ratio": [v.ratios, v.maps, v.ratiosWorksheet],
  "maths-rates": [v.dailyMaths, dailySection],
  "maths-percentages": [v.percentages, v.compound],
  "maths-finance": [v.percentages, dailySection],
  "maths-calculator-time-money": [v.dailyMaths, dailySection],
  "maths-exponential": [v.compound],
  "maths-surds": [arithmetic],
  "maths-algebra-intro": [v.factorisation, expansionSection],
  "maths-algebraic-fractions": [algebraSection],
  "maths-indices-2": [indicesSection],
  "maths-equations": [v.quadratics, v.simultaneous, equationsSection],
  "maths-inequalities": [algebraSection],
  "maths-sequences": [v.sequences, v.sequences1],
  "maths-proportion": [algebraSection],
  "maths-practical-graphs": [v.kinematics],
  "maths-graphs-of-functions": [v.graphFunction, v.smoothCurve, v.graphicalP2, v.graphicalPP],
  "maths-functions": [v.functions],
  "maths-coordinates-lines": [v.coordinate, coordSection],
  "maths-length-midpoint": [v.coordinate, coordSection],
  "maths-equation-of-line": [v.coordinate, coordSection],
  "maths-geometric-terms": [v.polygons, v.nets],
  "maths-constructions-scale": [v.locus, v.locusPP, v.maps],
  "maths-similarity": [v.congruent, similaritySection],
  "maths-symmetry": [v.symmetry],
  "maths-angles": [v.polygons],
  "maths-circle-theorems": [],
  "maths-units": [v.dailyMaths],
  "maths-area-perimeter": [mensurationSection, v.trigMensuration],
  "maths-circles-arcs-sectors": [mensurationSection, v.trigMensuration],
  "maths-surface-volume": [v.nets, mensurationSection],
  "maths-compound-shapes": [mensurationSection, v.trigMensuration],
  "maths-pythagoras-sohcahtoa": [v.rightTrig, v.p1Trig],
  "maths-sine-cosine-rules": [v.sineRule, v.cosineRule, v.trigMarathon],
  "maths-trig-3d": [v.trigMensuration, trigSection],
  "maths-transformations": [v.transformations, v.transformations2],
  "maths-vectors": [v.vectors],
  "maths-probability-basics": [v.probability1, v.probabilityP1],
  "maths-combined-events": [v.probability2, v.probabilityP1],
  "maths-data-averages": [v.statsMarathon, statsSection],
  "maths-classifying-data": [v.statsMarathon, statsSection],
  "maths-charts": [v.pie, v.statsMarathon],
  "maths-scatter": [v.scatter],
  "maths-cumulative-frequency": [v.statsMarathon, statsSection],
  "maths-histograms": [v.statsMarathon, statsSection],
};
