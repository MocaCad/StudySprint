import { useState } from 'react';
import { Bot, Check, Copy, ExternalLink, Sparkles } from 'lucide-react';

/**
 * Prompts that make an AI chat tutor you instead of doing the thinking for you: it asks, you
 * answer; you explain, it checks. Based on the retrieval-practice approach in Python
 * Programmer's "Oxford Researchers Discovered How to Use AI To Learn Like A Genius".
 */
export interface PromptContext { subject: string; code?: string; topic: string }

const level = (c: PromptContext) => `Cambridge O Level${c.subject ? ` ${c.subject}` : ''}${c.code ? ` (${c.code})` : ''}`;

export const AI_PROMPTS: { id: string; title: string; why: string; build: (c: PromptContext) => string }[] = [
  {
    id: 'socratic', title: 'Socratic tutor', why: 'It asks, you think. Nothing is handed to you.',
    build: (c) => `Act as a Socratic tutor for ${level(c)}. Help me understand ${c.topic}. Do not explain the topic or give answers up front. Ask me one question at a time (about 10 in total), starting simple and building up, and wait for my reply each time. If I'm wrong, give me a hint and let me try again rather than telling me the answer. At the end, tell me what I understood well and what I should revise.`,
  },
  {
    id: 'explain-back', title: 'Explain it back', why: 'Explaining in your own words shows the gaps.',
    build: (c) => `I'm revising ${c.topic} for ${level(c)}. I'll explain it in my own words below. Assess my explanation: say what is correct, what is missing and what is wrong. Don't rewrite it for me; ask me questions that help me fix it myself.\n\nMy explanation:\n`,
  },
  {
    id: 'three-levels', title: 'Three levels + analogy', why: 'See the idea from simple to deep.',
    build: (c) => `Explain ${c.topic} (${level(c)}) at three levels, each in a short paragraph: (1) for a 10-year-old, (2) for an O Level student, (3) for a first-year university student. Then give one everyday analogy for it and tell me where the analogy breaks down. Finish with one question that checks I understood level 2.`,
  },
  {
    id: 'blooms', title: 'Challenge ladder', why: 'Climb from remembering to applying and evaluating.',
    build: (c) => `Test me on ${c.topic} (${level(c)}) using Bloom's taxonomy. Go up one level at a time: remember, understand, apply, analyse, evaluate, create. Ask one question per level and wait for my answer. Give brief feedback, then move up a level. If I struggle, give me another question at the same level before moving on.`,
  },
  {
    id: 'practice', title: 'Fresh practice questions', why: 'Answer first, then get marked like an exam.',
    build: (c) => `Write 3 original exam-style questions on ${c.topic} for ${level(c)}: one easy, one medium and one hard, with the marks for each part. Do not show the answers. When I send my answers, mark them like an examiner, show the full working or model answer, and tell me what to practise next.`,
  },
  {
    id: 'summary', title: 'Check my summary', why: 'Summarise first, then compare.',
    build: (c) => `Here is my summary of ${c.topic} (${level(c)}). Compare it with what the syllabus expects. Tell me what I missed or got wrong, then list the key terms I should know with a one-line definition each, as a table.\n\nMy summary:\n`,
  },
];

export function LearnWithAI({ context, compact = false }: { context: PromptContext; compact?: boolean }) {
  const [active, setActive] = useState(AI_PROMPTS[0].id);
  const [copied, setCopied] = useState(false);
  const prompt = AI_PROMPTS.find((p) => p.id === active)!;
  const text = prompt.build(context);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };
  return <section className={`glass-card ${compact ? 'p-5' : 'p-5 md:p-6'}`} data-testid="section-learn-with-ai">
    <p className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-primary" /> Learn it with AI</p>
    <p className="mt-1 text-xs leading-5 text-muted-foreground">Use AI as a tutor, not an answer machine: answer its questions yourself before you look anything up. If it starts explaining everything, tell it to stop and ask you instead.</p>
    <div className="mt-4 flex flex-wrap gap-2" role="tablist">{AI_PROMPTS.map((p) => <button key={p.id} type="button" role="tab" aria-selected={p.id === active} onClick={() => setActive(p.id)} data-testid={`button-ai-${p.id}`} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${p.id === active ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground'}`}>{p.title}</button>)}</div>
    <p className="mt-3 text-xs text-muted-foreground">{prompt.why}</p>
    <pre className="ai-prompt" data-testid="ai-prompt-text">{text}</pre>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={copy} className="glass-button" data-testid="button-ai-copy">{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy prompt'}</button>
      <a href={`https://claude.ai/new?q=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="glass-button" data-testid="link-ai-claude"><Bot size={15} /> Open in Claude <ExternalLink size={12} /></a>
      <a href={`https://chatgpt.com/?q=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="glass-button" data-testid="link-ai-chatgpt"><Bot size={15} /> Open in ChatGPT <ExternalLink size={12} /></a>
    </div>
  </section>;
}
