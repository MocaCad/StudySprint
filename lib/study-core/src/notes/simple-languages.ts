/** "Explained simply" entries for the English 1123 and Urdu 3248 notes. Written for Study Sprint. */
import { englishVideos, urduVideos, type Entry } from "./video-links";

export const englishEntries: Entry[] = [
  ["english-reading-comprehension", englishVideos("reading comprehension paper 1"), [
    "Two kinds of question. **‘What does the text say?’** — find the line and answer briefly. **‘What does it suggest?’** — say the feeling or reason, then point to the words that show it.",
    "‘In your own words’ means don't copy the key words. Pretend you're explaining the line to a younger cousin.",
    "Look at the marks: 2 marks means two separate points.",
  ]],
  ["english-writers-effect", englishVideos("writer's effect language analysis"), [
    "Think of it as three steps for every quotation: **what it says** (meaning), **what it makes you picture or feel** (effect), **why the writer wanted that** (purpose).",
    "Zoom in on single words. ‘The wind howled’ — howling is what a wolf or a person in pain does, so the wind feels alive and frightening.",
    "Naming a simile isn't enough. Always finish with what the reader feels.",
  ]],
  ["english-summary", englishVideos("summary writing 150 words"), [
    "A summary is the text squeezed down to only the points the question asks about — like packing a small bag for one specific trip.",
    "List the points first, then write them as one flowing paragraph in your own words. No introduction, no examples, no opinions.",
    "Count your words. Over 150 and the extra doesn't help you.",
  ]],
  ["english-vocabulary-usage", englishVideos("vocabulary word choice"), [
    "When asked what a word means, try your answer in its place in the sentence. If the sentence still makes sense, you've got it.",
    "In your own writing, pick the **exact** word, not the longest one. ‘Trudged’ tells the reader much more than ‘walked slowly and tiredly’.",
  ]],
  ["english-grammar-usage", englishVideos("grammar punctuation sentence structure"), [
    "The biggest mark-losers are small: a comma where a full stop should be, a verb that doesn't match its subject, a story that slips from past to present tense.",
    "Mix your sentences — some short for punch, some longer with ‘although’ or ‘which’ for detail. Variety is something examiners look for.",
    "Always save five minutes to read your work back for these errors.",
  ]],
  ["english-directed-writing", englishVideos("directed writing speech letter report article"), [
    "First work out who you are, who you're writing to, and why. A speech to classmates sounds different from a letter to the council.",
    "Use the ideas from the texts, but don't just repeat them — weigh them up: which matters most, and why?",
    "Plan it: an opening that states your view, three solid paragraphs, a strong ending.",
  ]],
  ["english-composition", englishVideos("descriptive writing narrative writing composition"), [
    "Descriptive writing is a camera, not a story: show the reader a place or moment through sight, sound, smell and touch until they feel they're standing in it.",
    "Narrative writing is a story with a shape — set-up, problem, climax, ending. Keep it small: one or two characters, one main event.",
    "Show feelings rather than naming them: ‘her hands shook as she unfolded the note’ beats ‘she was nervous’.",
  ]],
];

export const urduEntries: Entry[] = [
  ["urdu-reading-comprehension", urduVideos("reading comprehension paper 1"), [
    "Paper 1 starts with three reading tasks. Read the questions first so you know exactly what to hunt for in the text.",
    "Short answers are fine — a word or a phrase. For matching, jot the main idea of each paragraph in the margin before you match.",
    "For note-making, one short point per line under each heading. No full sentences needed.",
  ]],
  ["urdu-summary", urduVideos("khulasa summary writing"), [
    "The summary is only about the aspect the question asks for, not the whole passage.",
    "Use your notes from Exercise 3, pick the points that fit, and join them into one paragraph with words like اس کے علاوہ and لیکن. Stay under 100 words.",
  ]],
  ["urdu-vocabulary", urduVideos("muhavray zarb ul amsal mutradif mutazad"), [
    "Learn words in pairs: a word, a word that means the same (مترادف), and its opposite (متضاد).",
    "Idioms (محاورے) never mean what the words literally say — ‘ہاتھ پاؤں پھول جانا’ isn't about swollen hands, it means to panic. Learn each one with an example sentence.",
    "In the cloze exercise, the right option must fit the meaning AND the grammar of the sentence.",
  ]],
  ["urdu-grammar", urduVideos("grammar tenses mutabiqat"), [
    "In Urdu the verb changes to match the subject: لڑکا جاتا ہے، لڑکی جاتی ہے، لڑکے جاتے ہیں. Check this every time.",
    "The tricky one: in the past tense with a verb that takes an object, the subject gets نے and the verb matches the **object** instead: علی نے کتاب پڑھی.",
    "In sentence transformation, change only what you're asked to and keep the meaning identical.",
  ]],
  ["urdu-translation", urduVideos("translation English to Urdu"), [
    "Translate the meaning, not the words one by one. English puts the verb in the middle; Urdu puts it at the end: ‘I eat an apple’ → میں سیب کھاتا ہوں.",
    "Keep every idea, keep the tense, and read it back in Urdu only. If it sounds like an English sentence in disguise, rephrase it.",
  ]],
  ["urdu-directed-writing", urduVideos("email letter application writing"), [
    "Treat the prompts as a checklist: one short paragraph for each and you can't miss any.",
    "Get the format right for the reader — friendly for a friend, respectful for a principal — and keep to about 150 words.",
  ]],
  ["urdu-continuous-writing", urduVideos("mazmoon essay writing"), [
    "About 200 words: a short introduction, two or three paragraphs with one idea each, and a conclusion.",
    "Show what you can do — a good محاورہ, linking phrases like میری رائے میں and مختصر یہ کہ, and careful spelling and agreement.",
  ]],
];
