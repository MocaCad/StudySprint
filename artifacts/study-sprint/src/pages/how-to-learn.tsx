import { useState } from 'react';
import { ExternalLink, PlayCircle, ShieldBan } from 'lucide-react';
import { Link } from 'wouter';
import { LearnWithAI } from '@/components/ai-prompts';
import { playVideo } from '@/components/video-overlay';
import { PageTitle } from './study-pages';

interface Video { id: string; title: string; channel: string }
const MAIN: Video[] = [
  { id: 'y1JMaJ_OkWM', title: 'A math GENIUS taught me how to LEARN ANYTHING in 3 months', channel: 'Python Programmer' },
  { id: 'TPLPpz6dD3A', title: 'Oxford Researchers Discovered How to Use AI To Learn Like A Genius', channel: 'Python Programmer' },
];
const MORE: Video[] = [
  { id: 'CnufavbVmTc', title: 'How to Teach Yourself Anything (The Self-Study Blueprint)', channel: 'Tom Vorselen' },
  { id: 'tKkd6Zsz9gA', title: 'Deep Work (full summary)', channel: 'Alex Dekora' },
  { id: 'fb_v5Bc8PSk', title: 'How To Self-Study Math', channel: 'The Math Sorcerer' },
  { id: 'WuSuBZYznhc', title: '8 Japanese habits the West ignores', channel: 'Luz Maialen' },
  { id: '0Kn5McKaI3A', title: 'Neuroscience Confirms: This Quranic Habit Rewires Your Brain', channel: 'BraveDeen' },
];

const STEPS: { title: string; body: string; link?: { href: string; label: string } }[] = [
  { title: 'Learn how the subject is learned', body: 'Before diving in, find out what the exam actually asks and how marks are given. Skim the syllabus topics, look at how a paper is laid out, and notice which skills come up again and again.', link: { href: '/past-papers', label: 'Past papers' } },
  { title: 'Focus with no distractions', body: 'Short blocks of full attention beat long hours of half attention. Phone away, one tab, one task, timer on.', link: { href: '/focus', label: 'Start a focus session' } },
  { title: 'Do the thing', body: 'You learn maths and science by solving problems, not by reading about them. Most of your time should go on questions.', link: { href: '/questions', label: 'Topic questions' } },
  { title: 'Work on your weakest points', body: 'It feels good to practise what you already know, but the marks are in what you get wrong. Go straight to the topics where you lose marks.', link: { href: '/learn', label: 'Weak-spot lessons' } },
  { title: 'Test yourself often', body: 'Trying to recall something, even when you fail, makes it stick far better than rereading. Answer first, check after.', link: { href: '/review', label: 'Flashcards' } },
  { title: 'Get feedback', body: 'Check every answer against a full worked solution and mark it honestly. A mistake you understand is worth more than a lucky right answer.' },
  { title: 'Understand why, not just what', body: 'Being able to follow a method is not the same as knowing why it works. If you can explain each step in your own words, you can handle the question when it is asked in a new way.' },
];

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

function VideoCard({ v, big = false }: { v: Video; big?: boolean }) {
  return <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" onClick={(e) => { if (playVideo(e.currentTarget.href)) e.preventDefault(); }} className={`video-card ${big ? 'is-big' : ''}`} data-testid={`video-${v.id}`}>
    <span className="video-card-thumb"><img src={thumb(v.id)} alt="" loading="lazy" /><PlayCircle size={big ? 40 : 28} /></span>
    <span className="video-card-text"><strong>{v.title}</strong><span>{v.channel} · YouTube <ExternalLink size={11} /></span></span>
  </a>;
}

export function HowToLearnPage() {
  const [topic, setTopic] = useState('simultaneous equations');
  return <div className="page-in max-w-4xl">
    <PageTitle eyebrow="How to learn" title={<>Study less time.<br /><span className="text-muted-foreground">Learn more.</span></>} note="The method this app is built around, from a few videos worth watching. Everything here is a summary in our own words; watch the originals for the full story." />

    <section className="grid gap-4 md:grid-cols-2">{MAIN.map((v) => <VideoCard key={v.id} v={v} big />)}</section>

    <h2 className="display-font mt-12 text-3xl">Seven steps that work for any subject</h2>
    <p className="mt-2 text-sm text-muted-foreground">Condensed from the first video, which draws on Scott Young's book <em>Ultralearning</em>.</p>
    <ol className="method-steps mt-6">{STEPS.map((s, i) => <li key={s.title}><span className="method-step-n">{i + 1}</span><div><p className="font-semibold">{s.title}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{s.body}</p>{s.link && <Link href={s.link.href} className="mt-2 inline-block text-xs font-semibold text-primary underline underline-offset-4">{s.link.label} →</Link>}</div></li>)}</ol>

    <section className="mt-12 glass-card p-6">
      <h2 className="text-xl font-semibold">Fill the gaps in worked solutions</h2>
      <p className="mt-3 text-sm leading-6">One of the most useful ideas in the first video comes from a maths teacher who gave his students worked solutions with steps missing. Instead of reading a full solution and nodding along, you have to produce the missing line yourself, which shows straight away whether you really follow the method. If you're stuck, make your best guess, then check. You can do the same with any textbook: cover part of a worked example, rebuild it, then compare.</p>
      <p className="mt-3 text-sm leading-6">That is what the <strong>Fill the gaps</strong> lessons on your <Link href="/learn" className="underline underline-offset-2">learning path</Link> do: each one hides a line of a worked example from the notes, and you work it out before seeing the full solution.</p>
    </section>

    <section className="mt-6 glass-card p-6">
      <h2 className="text-xl font-semibold">Use AI as a tutor, not a shortcut</h2>
      <p className="mt-3 text-sm leading-6">The second video's point is simple: if an AI does the thinking, you don't learn. Ask it to question you, check your explanations, and set you practice, and always answer before you look. Good ways to use it: a Socratic tutor that asks one question at a time; explaining a topic yourself and asking it to find the gaps; asking for an explanation at three levels; climbing Bloom's taxonomy from remembering up to evaluating; and fresh practice questions at different difficulty levels, marked after you answer. When reading, write your own summary first and only then compare it with the AI's.</p>
      <label className="mt-5 block text-sm"><span className="font-semibold">Topic</span><input value={topic} onChange={(e) => setTopic(e.target.value)} className="search-input mt-2 w-full" data-testid="input-ai-topic" /></label>
      <div className="mt-4"><LearnWithAI context={{ subject: '', topic: topic.trim() || 'this topic' }} compact /></div>
      <p className="mt-3 text-xs text-muted-foreground">Every revision note also has these prompts, already filled in for that topic.</p>
    </section>

    <section className="mt-6 glass-card p-6">
      <h2 className="text-xl font-semibold">Deep work</h2>
      <p className="mt-3 text-sm leading-6">Cal Newport's <em>Deep Work</em> argues that the ability to concentrate hard on something difficult is rare and valuable, and that it is trained like a muscle. In practice: plan your focus blocks in advance, protect them from every notification, get used to boredom instead of reaching for your phone at every pause, and end the day with a short shutdown (what got done, what's next) so your mind can rest. The <Link href="/focus" className="underline underline-offset-2">Focus</Link> page is set up for exactly this.</p>
    </section>

    <section className="mt-6 glass-card p-6" id="block-distractions">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><ShieldBan size={20} className="text-primary" /> Block the distractions</h2>
      <p className="mt-3 text-sm leading-6">Willpower runs out; blockers don't. A setup that works on Android and Huawei tablets:</p>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
        <li>Install <strong>Firefox</strong> (it's in Huawei AppGallery and other Android app stores) and use it as your only browser. Unlike most mobile browsers, it runs extensions.</li>
        <li>In Firefox, open the menu → Extensions and add <strong>LeechBlock NG</strong>. Make a block set with the sites that eat your time (video sites, manga and comic sites, social media), and set it to block during study hours or after a daily time limit.</li>
        <li>Add a YouTube Shorts blocker such as <strong>Hide YouTube Shorts</strong>, so you can still watch lessons without the Shorts feed.</li>
        <li>Remove or limit the apps that do the same thing outside the browser (the YouTube app, social apps), using the tablet's screen-time settings for app limits.</li>
      </ol>
    </section>

    <h2 className="display-font mt-12 text-2xl">More worth watching</h2>
    <section className="mt-4 grid gap-3 sm:grid-cols-2">{MORE.map((v) => <VideoCard key={v.id} v={v} />)}</section>
  </div>;
}
