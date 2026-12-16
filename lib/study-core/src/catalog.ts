export type SubjectCategory = "conceptual" | "language";

export interface SubjectMeta {
  id: string;
  code: string;
  name: string;
  category: SubjectCategory;
  accent: string;
  pastPapersUrl?: string;
}

export interface TopicMeta {
  id: string;
  subjectId: string;
  name: string;
}

export const subjects: SubjectMeta[] = [
  { id: "physics", code: "5054", name: "Physics", category: "conceptual", accent: "violet", pastPapersUrl: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-physics-5054/past-papers" },
  { id: "chemistry", code: "5070", name: "Chemistry", category: "conceptual", accent: "orange", pastPapersUrl: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-chemistry-5070/past-papers" },
  { id: "maths", code: "4024", name: "Mathematics", category: "conceptual", accent: "blue", pastPapersUrl: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-mathematics-d-4024/past-papers" },
  { id: "computer-science", code: "2210", name: "Computer Science", category: "conceptual", accent: "teal", pastPapersUrl: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-computer-science-2210/past-papers" },
  { id: "english", code: "1123", name: "English Language", category: "language", accent: "rose" },
  { id: "urdu", code: "3248", name: "Urdu B", category: "language", accent: "gold" },
];

const t = (subjectId: string, list: Array<[string, string]>): TopicMeta[] => list.map(([id, name]) => ({ id, subjectId, name }));

export const topics: TopicMeta[] = [
  ...t("physics", [
    ["motion", "Motion, forces and energy"],
    ["thermal", "Thermal physics"],
    ["waves", "Properties of waves, including light and sound"],
    ["electrical-quantities", "Electrical quantities"],
    ["electric-circuits", "Electric circuits"],
    ["electromagnetic-effects", "Electromagnetic effects"],
    ["nuclear-physics", "Nuclear physics"],
    ["space-physics", "Space physics"],
    ["practical-skills", "Practical skills (Paper 4)"],
  ]),
  ...t("chemistry", [
    ["particulate-nature", "States of matter"],
    ["atoms-elements-compounds", "Atoms, elements and compounds"],
    ["stoichiometry", "Stoichiometry"],
    ["electricity-chemistry", "Electrochemistry"],
    ["chemical-energetics", "Chemical energetics"],
    ["chemical-reactions", "Chemical reactions"],
    ["acids-bases-salts", "Acids, bases and salts"],
    ["periodic-table", "The Periodic Table"],
    ["metals", "Metals"],
    ["air-water", "Chemistry of the environment"],
    ["organic", "Organic chemistry"],
    ["experimental-techniques", "Experimental techniques and chemical analysis"],
    ["practical-skills", "Practical skills (Paper 4)"],
  ]),
  ...t("maths", [
    ["number", "Number"],
    ["set-language", "Set language and notation"],
    ["algebra", "Algebra and graphs"],
    ["coordinate-geometry", "Coordinate geometry"],
    ["geometry", "Geometry"],
    ["mensuration", "Mensuration"],
    ["trigonometry", "Trigonometry"],
    ["vectors-transformations", "Vectors and transformations"],
    ["probability", "Probability"],
    ["statistics", "Statistics"],
  ]),
  ...t("computer-science", [
    ["data-representation", "Data representation"],
    ["data-transmission", "Data transmission"],
    ["hardware", "Hardware"],
    ["software", "Software"],
    ["internet", "The internet and its uses"],
    ["emerging-tech", "Automated and emerging technologies"],
    ["algorithms", "Algorithm design and problem-solving"],
    ["programming", "Programming"],
    ["databases", "Databases"],
    ["boolean-logic", "Boolean logic"],
  ]),
  ...t("english", [
    ["vocabulary-usage", "Vocabulary and word choice"],
    ["grammar-usage", "Grammar in context"],
    ["reading-comprehension", "Reading comprehension"],
    ["summary", "Summary"],
    ["writers-effect", "Writer's effect / language analysis"],
    ["directed-writing", "Directed writing"],
    ["composition", "Composition"],
  ]),
  ...t("urdu", [
    ["vocabulary", "Vocabulary"],
    ["grammar", "Grammar"],
    ["reading-comprehension", "Reading comprehension"],
    ["translation", "Translation"],
    ["directed-writing", "Directed writing"],
    ["continuous-writing", "Continuous writing"],
  ]),
];

export const subjectById = new Map(subjects.map((s) => [s.id, s]));
export const topicsBySubject = (subjectId: string) => topics.filter((topic) => topic.subjectId === subjectId);
export const findTopic = (subjectId: string, topicId: string) => topics.find((topic) => topic.subjectId === subjectId && topic.id === topicId);
