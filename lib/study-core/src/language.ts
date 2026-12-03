export type LanguageMode = "vocabulary" | "missing-word";

export interface LanguageItemSeed {
  id: string;
  subjectId: "english" | "urdu";
  topicId: string;
  mode: LanguageMode;
  title: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

const EN_MEANING = "Choose the closest meaning";
const EN_GAP = "Fill the missing word";
const UR_MEANING = "درست معنی منتخب کریں";
const UR_OPPOSITE = "متضاد لفظ منتخب کریں";
const UR_GAP = "خالی جگہ پُر کریں";

export const languageItems: LanguageItemSeed[] = [
  // ── English 1123 · vocabulary ──
  { id: "en-vocab-1", subjectId: "english", topicId: "vocabulary-usage", mode: "vocabulary", title: EN_MEANING,
    prompt: "The writer's description was deliberately austere. What does “austere” mean?",
    options: ["Simple and severe", "Bright and cheerful", "Crowded and noisy", "Unclear and uncertain"], answer: "Simple and severe",
    explanation: "Austere means plain, strict, or without decoration." },
  { id: "en-vocab-2", subjectId: "english", topicId: "vocabulary-usage", mode: "vocabulary", title: EN_MEANING,
    prompt: "The evidence was unequivocal. What does “unequivocal” mean?",
    options: ["Open to many interpretations", "Leaving no doubt", "Based on emotion", "Collected by accident"], answer: "Leaving no doubt",
    explanation: "Unequivocal means clear and leaving no doubt." },
  { id: "en-vocab-3", subjectId: "english", topicId: "vocabulary-usage", mode: "vocabulary", title: EN_MEANING,
    prompt: "Many felt the committee's decision was arbitrary. What does “arbitrary” mean?",
    options: ["Based on careful research", "Based on random choice rather than reason", "Agreed by everyone", "Made very quickly"], answer: "Based on random choice rather than reason",
    explanation: "Arbitrary describes a choice made on impulse or personal whim, not on a reason or system." },
  { id: "en-vocab-4", subjectId: "english", topicId: "vocabulary-usage", mode: "vocabulary", title: EN_MEANING,
    prompt: "Ominous clouds gathered over the harbour. What does “ominous” suggest?",
    options: ["Something bad is about to happen", "The weather is improving", "The scene is peaceful", "Something is very large"], answer: "Something bad is about to happen",
    explanation: "Ominous means threatening; it gives the impression that something unpleasant will happen. Writers use it to build tension." },
  { id: "en-vocab-5", subjectId: "english", topicId: "vocabulary-usage", mode: "vocabulary", title: EN_MEANING,
    prompt: "She kept meticulous notes during the experiment. What does “meticulous” mean?",
    options: ["Brief and rushed", "Showing great attention to detail", "Written in secret", "Difficult to read"], answer: "Showing great attention to detail",
    explanation: "Meticulous means extremely careful and precise." },
  { id: "en-vocab-6", subjectId: "english", topicId: "vocabulary-usage", mode: "vocabulary", title: EN_MEANING,
    prompt: "The villagers were reluctant to leave their homes. What does “reluctant” mean?",
    options: ["Eager", "Unwilling and hesitant", "Unable", "Forbidden"], answer: "Unwilling and hesitant",
    explanation: "Reluctant means unwilling and hesitant — they could leave, but did not want to." },

  // ── English 1123 · missing word ──
  { id: "en-gap-1", subjectId: "english", topicId: "vocabulary-usage", mode: "missing-word", title: EN_GAP,
    prompt: "Although the path was steep, the hikers continued ______ until they reached the ridge.",
    options: ["persistently", "carelessly", "rarely", "silently"], answer: "persistently",
    explanation: "Persistently means continuing firmly despite difficulty, which matches ‘although the path was steep’." },
  { id: "en-gap-2", subjectId: "english", topicId: "vocabulary-usage", mode: "missing-word", title: EN_GAP,
    prompt: "The scientist repeated the experiment to ______ the reliability of the result.",
    options: ["verify", "scatter", "weaken", "conceal"], answer: "verify",
    explanation: "Verify means to check that something is accurate or true." },
  { id: "en-gap-3", subjectId: "english", topicId: "grammar-usage", mode: "missing-word", title: EN_GAP,
    prompt: "Neither the teacher nor the students ______ aware of the change to the timetable.",
    options: ["was", "were", "is", "been"], answer: "were",
    explanation: "With ‘neither … nor’, the verb agrees with the nearer subject. ‘Students’ is plural, and the sentence is in the past, so ‘were’." },
  { id: "en-gap-4", subjectId: "english", topicId: "grammar-usage", mode: "missing-word", title: EN_GAP,
    prompt: "If I ______ more time, I would revise every topic twice.",
    options: ["have", "had", "will have", "would have"], answer: "had",
    explanation: "Second conditional: If + past simple, … would + verb. It describes an unreal present situation." },
  { id: "en-gap-5", subjectId: "english", topicId: "grammar-usage", mode: "missing-word", title: EN_GAP,
    prompt: "The results were ______ than we had expected.",
    options: ["good", "best", "better", "well"], answer: "better",
    explanation: "‘Than’ signals a comparison, so the comparative form ‘better’ is needed." },
  { id: "en-gap-6", subjectId: "english", topicId: "vocabulary-usage", mode: "missing-word", title: EN_GAP,
    prompt: "She was so ______ that she read the instructions three times before starting.",
    options: ["cautious", "reckless", "careless", "hasty"], answer: "cautious",
    explanation: "Reading the instructions three times shows care to avoid mistakes: cautious. The other options mean the opposite." },

  // ── Urdu B 3248 · vocabulary ──
  { id: "ur-vocab-1", subjectId: "urdu", topicId: "vocabulary", mode: "vocabulary", title: UR_MEANING,
    prompt: "لفظ “خوش اخلاق” کا قریب ترین مطلب کیا ہے؟",
    options: ["اچھے برتاؤ والا", "بہت غصے والا", "جلدی کرنے والا", "خاموش رہنے والا"], answer: "اچھے برتاؤ والا",
    explanation: "خوش اخلاق کا مطلب اچھے برتاؤ والا ہوتا ہے۔" },
  { id: "ur-vocab-2", subjectId: "urdu", topicId: "vocabulary", mode: "vocabulary", title: UR_MEANING,
    prompt: "لفظ “کوشش” کا مطلب کیا ہے؟",
    options: ["محنت یا سعی", "شکایت", "خاموشی", "خوشی"], answer: "محنت یا سعی",
    explanation: "کوشش سے مراد کسی کام کے لیے محنت یا سعی کرنا ہے۔" },
  { id: "ur-vocab-3", subjectId: "urdu", topicId: "vocabulary", mode: "vocabulary", title: UR_MEANING,
    prompt: "لفظ “دیانت دار” کا قریب ترین مطلب کیا ہے؟",
    options: ["ایمان دار", "بے ایمان", "کاہل", "بزدل"], answer: "ایمان دار",
    explanation: "دیانت دار وہ شخص ہے جو ایمان دار ہو اور امانت میں خیانت نہ کرے۔" },
  { id: "ur-vocab-4", subjectId: "urdu", topicId: "vocabulary", mode: "vocabulary", title: UR_MEANING,
    prompt: "لفظ “فراخ دل” کا قریب ترین مطلب کیا ہے؟",
    options: ["کنجوس", "سخی", "غصیلا", "شرمیلا"], answer: "سخی",
    explanation: "فراخ دل کا مطلب کشادہ دل اور سخی ہے، یعنی دوسروں کی مدد دل کھول کر کرنے والا۔" },
  { id: "ur-vocab-5", subjectId: "urdu", topicId: "vocabulary", mode: "vocabulary", title: UR_MEANING,
    prompt: "لفظ “عاجزی” کا قریب ترین مطلب کیا ہے؟",
    options: ["انکساری", "تکبر", "سستی", "جلد بازی"], answer: "انکساری",
    explanation: "عاجزی کا مطلب انکساری ہے۔ اس کا متضاد تکبر ہے۔" },
  { id: "ur-vocab-6", subjectId: "urdu", topicId: "vocabulary", mode: "vocabulary", title: UR_OPPOSITE,
    prompt: "لفظ “آسان” کا متضاد کیا ہے؟",
    options: ["مشکل", "سہل", "سادہ", "ہلکا"], answer: "مشکل",
    explanation: "آسان کا متضاد مشکل ہے۔ سہل اور سادہ اس کے ہم معنی الفاظ ہیں۔" },

  // ── Urdu B 3248 · missing word ──
  { id: "ur-gap-1", subjectId: "urdu", topicId: "vocabulary", mode: "missing-word", title: UR_GAP,
    prompt: "اچھے طالب علم ہمیشہ وقت کی ______ کرتے ہیں۔",
    options: ["پابندی", "بربادی", "شکایت", "تکمیل"], answer: "پابندی",
    explanation: "درست جملہ ہے: اچھے طالب علم ہمیشہ وقت کی پابندی کرتے ہیں۔" },
  { id: "ur-gap-2", subjectId: "urdu", topicId: "vocabulary", mode: "missing-word", title: UR_GAP,
    prompt: "کتابیں ہماری بہترین ______ ہوتی ہیں۔",
    options: ["دوست", "رکاوٹ", "کمزوری", "ضرورت"], answer: "دوست",
    explanation: "درست جملہ ہے: کتابیں ہماری بہترین دوست ہوتی ہیں۔" },
  { id: "ur-gap-3", subjectId: "urdu", topicId: "vocabulary", mode: "missing-word", title: UR_GAP,
    prompt: "بارش کی وجہ سے سڑکیں ______ ہو گئیں۔",
    options: ["گیلی", "خشک", "روشن", "اونچی"], answer: "گیلی",
    explanation: "بارش سے سڑکیں گیلی ہوتی ہیں، اس لیے درست لفظ “گیلی” ہے۔" },
  { id: "ur-gap-4", subjectId: "urdu", topicId: "grammar", mode: "missing-word", title: UR_GAP,
    prompt: "میں نے اپنے دوست ______ خط لکھا۔",
    options: ["کو", "سے", "کا", "میں"], answer: "کو",
    explanation: "جس کے لیے کام کیا جائے اس کے ساتھ حرفِ جار “کو” آتا ہے: میں نے اپنے دوست کو خط لکھا۔" },
  { id: "ur-gap-5", subjectId: "urdu", topicId: "grammar", mode: "missing-word", title: UR_GAP,
    prompt: "علی ______ کتاب میز پر رکھ دی۔",
    options: ["نے", "کو", "سے", "پر"], answer: "نے",
    explanation: "ماضی میں متعدی فعل کے ساتھ فاعل کے بعد “نے” آتا ہے: علی نے کتاب میز پر رکھ دی۔" },
  { id: "ur-gap-6", subjectId: "urdu", topicId: "vocabulary", mode: "missing-word", title: UR_GAP,
    prompt: "محنت کرنے والے ہمیشہ ______ ہوتے ہیں۔",
    options: ["کامیاب", "ناکام", "پریشان", "غائب"], answer: "کامیاب",
    explanation: "درست جملہ ہے: محنت کرنے والے ہمیشہ کامیاب ہوتے ہیں۔" },
];

export const languageItemById = new Map(languageItems.map((item) => [item.id, item]));

export const languageSet = (subjectId: string, mode: LanguageMode) => {
  const list = languageItems.filter((item) => item.subjectId === subjectId && item.mode === mode);
  return list.map((item, sequence) => ({ ...item, sequence, totalCount: list.length }));
};
