import { subjectById } from "./catalog";

type BloomLevel = "remember" | "understand" | "apply" | "analyze" | "evaluate" | "create";
export interface PaperPracticeQuestion {
  id: string; paperId: string; number: string; topic: string; marks: number;
  questionText: string; markSchemeDemand: string;
  bloomSteps: Array<{ level: BloomLevel; label: string; demand: string; prompt: string }>;
}

const link = (subjectId: string) => {
  const url = subjectById.get(subjectId)?.pastPapersUrl;
  if (!url) throw new Error(`No past-paper link for ${subjectId}`);
  return url;
};

const bloomSteps = (topic: string, questionText: string, demand: string) => [
  { level: "remember" as const, label: "Remember", demand: `Recall the core ${topic} fact or definition.`, prompt: `What key rule, term, or relationship must you remember before answering: “${questionText}”` },
  { level: "understand" as const, label: "Understand", demand: "Explain the idea in your own words and connect it to the question.", prompt: `Can you explain why this ${topic} idea applies here, without copying a textbook sentence?` },
  { level: "apply" as const, label: "Apply", demand: "Use the correct rule, formula, method, or representation.", prompt: `Which method or equation would you apply first to this ${topic} question?` },
  { level: "analyze" as const, label: "Analyze", demand: "Separate the information, identify relationships, and track the reasoning.", prompt: `What information is given, what is changing, and what must be linked in this ${topic} problem?` },
  { level: "evaluate" as const, label: "Evaluate", demand, prompt: `How would you check whether your ${topic} answer is valid, complete, and supported by the data?` },
  { level: "create" as const, label: "Create", demand: "Build a clear final response using the evidence and required terminology.", prompt: `Can you create a full-mark response to this ${topic} question with a clear conclusion?` },
];

export const pastPapers = [
  { id: "physics-2024-june-21", subjectId: "physics", subjectCode: "5054", subjectName: "Physics", session: "June 2024", year: 2024, paperLabel: "Paper 2 · Theory", paperUrl: link("physics"), markSchemeUrl: link("physics"), sourceLabel: "Official Cambridge links · practice items in this paper's style", questionCount: 3, demandSummary: "Definitions become explanations, then calculations with correct units and evidence." },
  { id: "chemistry-2024-june-21", subjectId: "chemistry", subjectCode: "5070", subjectName: "Chemistry", session: "June 2024", year: 2024, paperLabel: "Paper 2 · Theory", paperUrl: link("chemistry"), markSchemeUrl: link("chemistry"), sourceLabel: "Official Cambridge links · practice items in this paper's style", questionCount: 3, demandSummary: "The mark scheme rewards precise observations, balanced equations, and justified conclusions." },
  { id: "maths-2024-june-21", subjectId: "maths", subjectCode: "4024", subjectName: "Mathematics", session: "June 2024", year: 2024, paperLabel: "Paper 2 · Calculator", paperUrl: link("maths"), markSchemeUrl: link("maths"), sourceLabel: "Official Cambridge links · practice items in this paper's style", questionCount: 3, demandSummary: "Show the method, preserve accuracy, and make the final answer interpretable." },
  { id: "computer-science-2024-june-21", subjectId: "computer-science", subjectCode: "2210", subjectName: "Computer Science", session: "June 2024", year: 2024, paperLabel: "Paper 1 · Theory", paperUrl: link("computer-science"), markSchemeUrl: link("computer-science"), sourceLabel: "Official Cambridge links · practice items in this paper's style", questionCount: 3, demandSummary: "Name the correct concept, explain the trade-off, and apply it to the scenario." },
];

export const pastPaperQuestions: Record<string, ReadonlyArray<PaperPracticeQuestion>> = {
  "physics-2024-june-21": [
    { id: "physics-q1", paperId: "physics-2024-june-21", number: "P1", topic: "Motion & forces", marks: 4, questionText: "Explain why a seat belt reduces injury when a car stops suddenly.", markSchemeDemand: "Name inertia, explain the increase in stopping time, and link the longer time to a smaller force.", bloomSteps: bloomSteps("motion and forces", "Explain why a seat belt reduces injury when a car stops suddenly.", "Use cause-and-effect language. The mark scheme is looking for a complete explanation, not just the word inertia.") },
    { id: "physics-q2", paperId: "physics-2024-june-21", number: "P2", topic: "Electricity", marks: 5, questionText: "Calculate the resistance of a component from the potential difference and current.", markSchemeDemand: "Select R = V / I, substitute values clearly, and give the correct unit: ohms.", bloomSteps: bloomSteps("electricity", "Calculate the resistance of a component from the potential difference and current.", "The method mark comes from the formula and substitution; the accuracy mark depends on the final unit.") },
    { id: "physics-q3", paperId: "physics-2024-june-21", number: "P3", topic: "Waves & sound", marks: 3, questionText: "Compare the frequency and wavelength of two sound waves shown on a diagram.", markSchemeDemand: "Read the diagram, compare the number of cycles, and state the relationship between frequency and wavelength.", bloomSteps: bloomSteps("waves", "Compare the frequency and wavelength of two sound waves shown on a diagram.", "Use the visual evidence first, then state the relationship precisely.") },
  ],
  "chemistry-2024-june-21": [
    { id: "chemistry-q1", paperId: "chemistry-2024-june-21", number: "P1", topic: "Stoichiometry", marks: 4, questionText: "Use the balanced equation to calculate the amount of product formed.", markSchemeDemand: "Use the mole ratio from the balanced equation, show working, and give a correctly rounded answer.", bloomSteps: bloomSteps("stoichiometry", "Use the balanced equation to calculate the amount of product formed.", "The examiner wants visible mole-ratio reasoning, not only a calculator answer.") },
    { id: "chemistry-q2", paperId: "chemistry-2024-june-21", number: "P2", topic: "Chemical bonding", marks: 3, questionText: "Explain why a giant ionic lattice has a high melting point.", markSchemeDemand: "Refer to strong electrostatic attraction between oppositely charged ions and the energy needed to overcome it.", bloomSteps: bloomSteps("chemical bonding", "Explain why a giant ionic lattice has a high melting point.", "Use particle-level language and connect the structure to the property.") },
    { id: "chemistry-q3", paperId: "chemistry-2024-june-21", number: "P3", topic: "Organic chemistry", marks: 4, questionText: "Describe a test to distinguish an alkene from an alkane.", markSchemeDemand: "Name bromine water, state the starting colour, and state the colour change for the alkene.", bloomSteps: bloomSteps("organic chemistry", "Describe a test to distinguish an alkene from an alkane.", "A valid answer needs the reagent, observation, and interpretation.") },
  ],
  "maths-2024-june-21": [
    { id: "maths-q1", paperId: "maths-2024-june-21", number: "P1", topic: "Algebra & graphs", marks: 4, questionText: "Solve a pair of simultaneous linear equations and interpret the intersection.", markSchemeDemand: "Show elimination or substitution steps and state the ordered pair clearly.", bloomSteps: bloomSteps("algebra", "Solve a pair of simultaneous linear equations and interpret the intersection.", "The method must be visible so each transformation can earn credit.") },
    { id: "maths-q2", paperId: "maths-2024-june-21", number: "P2", topic: "Geometry", marks: 5, questionText: "Find a missing angle using circle theorems and give a reason for each step.", markSchemeDemand: "Identify the correct theorem and state it alongside the angle calculation.", bloomSteps: bloomSteps("geometry", "Find a missing angle using circle theorems and give a reason for each step.", "The mark scheme rewards the theorem reason as well as the numerical result.") },
    { id: "maths-q3", paperId: "maths-2024-june-21", number: "P3", topic: "Probability", marks: 4, questionText: "Use a probability tree to find the chance of two dependent events.", markSchemeDemand: "Label branches correctly, multiply along paths, and add the relevant outcomes.", bloomSteps: bloomSteps("probability", "Use a probability tree to find the chance of two dependent events.", "Keep the tree organised so the event path and arithmetic can be followed.") },
  ],
  "computer-science-2024-june-21": [
    { id: "computer-science-q1", paperId: "computer-science-2024-june-21", number: "P1", topic: "Algorithms", marks: 4, questionText: "Explain why a binary search is faster than a linear search on a sorted list.", markSchemeDemand: "State the sorted-list condition and explain that binary search halves the remaining search space.", bloomSteps: bloomSteps("algorithms", "Explain why a binary search is faster than a linear search on a sorted list.", "Explain the repeated halving, not just that binary search is faster.") },
    { id: "computer-science-q2", paperId: "computer-science-2024-june-21", number: "P2", topic: "Data representation", marks: 3, questionText: "Describe how an image is represented using pixels and colour depth.", markSchemeDemand: "Define pixels, link resolution to pixel count, and link colour depth to possible colours.", bloomSteps: bloomSteps("data representation", "Describe how an image is represented using pixels and colour depth.", "Include both spatial detail and colour information.") },
    { id: "computer-science-q3", paperId: "computer-science-2024-june-21", number: "P3", topic: "Networks & security", marks: 5, questionText: "Evaluate two ways to protect a network from unauthorised access.", markSchemeDemand: "Name two suitable controls and explain how each reduces a specific security risk.", bloomSteps: bloomSteps("network security", "Evaluate two ways to protect a network from unauthorised access.", "A list is not enough: compare the controls against the risk they address.") },
  ],
};
