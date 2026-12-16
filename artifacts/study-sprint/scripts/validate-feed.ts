/**
 * Checks public/feed/questions.json before it is published:
 * schema, unique ids, known subjects/topics, maths that typesets, and numeric answers that the
 * app can check. Run: npx tsx scripts/validate-feed.ts   (exits 1 on any problem)
 */
import { readFileSync } from 'node:fs';
import katex from 'katex';
import { topicsBySubject } from '@workspace/study-core';
import { plainToLatex } from '../src/lib/math';
import { checkNumber, parseNumber } from '../src/lib/lessons';

const feed = JSON.parse(readFileSync(new URL('../public/feed/questions.json', import.meta.url), 'utf8'));
const problems: string[] = [];
const ids = new Set<string>();
if (feed.version !== 1 || !Array.isArray(feed.questions)) problems.push('feed must be { version: 1, updatedAt, questions: [] }');
if (!feed.updatedAt || Number.isNaN(Date.parse(feed.updatedAt))) problems.push('updatedAt must be an ISO date-time');
for (const q of feed.questions ?? []) {
  const where = `question ${q.id ?? '(no id)'}`;
  for (const key of ['id', 'subjectId', 'topicId', 'prompt', 'answer', 'addedAt']) if (typeof q[key] !== 'string' || !q[key].trim()) problems.push(`${where}: ${key} missing`);
  if (!Array.isArray(q.working) || q.working.some((w: unknown) => typeof w !== 'string')) problems.push(`${where}: working must be a list of strings`);
  if (ids.has(q.id)) problems.push(`${where}: duplicate id`); ids.add(q.id);
  if (!topicsBySubject(q.subjectId).some((t) => t.id === q.topicId)) problems.push(`${where}: unknown subject/topic ${q.subjectId}/${q.topicId}`);
  for (const text of [q.prompt, q.answer, ...(q.working ?? [])]) for (const m of String(text).matchAll(/⟦([^⟧]*)⟧/g)) {
    try { katex.renderToString(plainToLatex(m[1]), { throwOnError: true }); } catch (e) { problems.push(`${where}: maths ⟦${m[1]}⟧ does not typeset (${(e as Error).message.slice(0, 80)})`); }
  }
  if (q.target) {
    const v = parseNumber(q.target.display);
    if (typeof q.target.value !== 'number' || v === null) problems.push(`${where}: target needs a number value and a display the app can read`);
    else {
      const t = { value: q.target.value, display: q.target.display, decimals: /\.(\d+)/.exec(q.target.display)?.[1].length ?? 0, approx: Boolean(q.target.sf) || /[/…]/.test(q.target.display), sf: q.target.sf };
      if (!checkNumber(q.target.display, t)) problems.push(`${where}: typing the displayed answer "${q.target.display}" would be marked wrong (value ${q.target.value})`);
    }
  }
}
if (problems.length) { console.error(problems.join('\n')); console.error(`\n${problems.length} problem(s)`); process.exit(1); }
console.log(`feed OK: ${feed.questions.length} questions, updated ${feed.updatedAt}`);
