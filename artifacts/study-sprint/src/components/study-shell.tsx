import { BookOpen, BrainCircuit, ChevronRight, CircleUserRound, FileText, FolderLock, LayoutDashboard, Library, PenLine, Settings2, Target, Languages } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { displayName, usePreferences } from '@/lib/preferences';
import { todayLabel } from '@/lib/time';

const navItems = [
  { href: '/', label: 'Today', short: 'Today', icon: LayoutDashboard, mobile: true },
  { href: '/notes', label: 'Revision notes', short: 'Notes', icon: Library, mobile: true },
  { href: '/questions', label: 'Topic questions', short: 'Questions', icon: PenLine, mobile: true },
  { href: '/review', label: 'Flashcards', short: 'Flashcards', icon: BrainCircuit, mobile: true },
  { href: '/subjects', label: 'Subjects', short: 'Subjects', icon: BookOpen, mobile: false },
  { href: '/language', label: 'Language lab', short: 'Language', icon: Languages, mobile: true },
  { href: '/past-papers', label: 'Past papers', short: 'Papers', icon: FileText, mobile: false },
  { href: '/papers', label: 'My papers', short: 'My papers', icon: FolderLock, mobile: false },
];

const isActive = (href: string, location: string) => (href === '/' ? location === '/' : location === href || location.startsWith(`${href}/`) || location.startsWith(`${href}?`));
const slug = (label: string) => label.toLowerCase().replaceAll(' ', '-');

export function StudyShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const prefs = usePreferences();
  const name = displayName(prefs);
  return (
    <div className="study-shell min-h-[100dvh] text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col bg-sidebar px-5 py-6 text-sidebar-foreground md:flex">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2" data-testid="link-brand">
          <span className="flex h-10 w-10 items-center justify-center border border-sidebar-foreground bg-sidebar-primary text-sidebar-primary-foreground"><span className="h-3 w-3 bg-current" /></span>
          <span><span className="display-font block text-[21px] leading-none">Study Sprint</span><span className="mono-font mt-1 block text-[9px] uppercase tracking-[.16em] text-sidebar-foreground/55">O-level coach</span></span>
        </Link>
        <div className="mb-3 px-2 font-mono text-[9px] uppercase tracking-[.2em] text-sidebar-foreground/40">Your desk</div>
        <nav className="space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = isActive(href, location);
            return <Link key={href} href={href} data-testid={`link-nav-${slug(label)}`} className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${active ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/65 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'}`}><Icon size={17} strokeWidth={active ? 2.3 : 1.8} /><span className="flex-1">{label}</span>{active && <ChevronRight size={14} className="text-sidebar-primary" />}</Link>;
          })}
        </nav>
        <div className="mt-auto">
          <div className="mb-4 border border-sidebar-border bg-sidebar-accent/45 p-4">
            <div className="mb-3 flex items-center gap-2 text-sidebar-primary"><Target size={15} /><span className="mono-font text-[9px] uppercase tracking-[.16em]">Sprint note</span></div>
            <p className="text-[13px] leading-5 text-sidebar-foreground/75">Read the note, do the questions, mark honestly, then fix what you missed.</p>
          </div>
          <Link href="/settings" data-testid="link-settings" className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${location === '/settings' ? 'bg-sidebar-accent text-sidebar-foreground' : 'text-sidebar-foreground/60 hover:text-sidebar-foreground'}`}><Settings2 size={17} /><span>Preferences</span></Link>
          <Link href="/settings" className="mt-4 flex items-center gap-3 border-t border-sidebar-border pt-4" data-testid="link-profile">
            <div className="flex h-8 w-8 items-center justify-center border border-sidebar-foreground bg-sidebar-primary font-semibold text-sidebar-primary-foreground">{name[0]?.toUpperCase()}</div>
            <div className="min-w-0"><p className="truncate text-sm">{name}</p><p className="mono-font text-[9px] uppercase text-sidebar-foreground/40">Cambridge learner</p></div>
            <CircleUserRound size={16} className="ml-auto text-sidebar-foreground/35" />
          </Link>
        </div>
      </aside>
      <div className="md:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-5 backdrop-blur-md md:px-10">
          <div className="min-w-0"><p className="mono-font truncate text-[9px] uppercase tracking-[.2em] text-muted-foreground">{todayLabel()}</p><p className="mt-1 truncate text-sm text-foreground/75">{prefs.name.trim() ? `Make the next idea stick, ${prefs.name.trim()}.` : 'Make the next idea stick.'}</p></div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/papers" aria-label="My papers" data-testid="button-header-papers" className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground md:hidden"><FolderLock size={17} /></Link>
            <Link href="/settings" aria-label="Preferences" data-testid="button-header-settings" className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground md:hidden"><Settings2 size={16} /></Link>
            <Link href="/questions" data-testid="button-header-review" className="flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"><PenLine size={15} /> Practise</Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1240px] px-5 pb-28 pt-8 md:px-10 md:py-10">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-card/95 px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md md:hidden">
          {navItems.filter((item) => item.mobile).map(({ href, label, short, icon: Icon }) => <Link key={href} href={href} data-testid={`link-mobile-${slug(label)}`} className={`flex min-w-[52px] flex-col items-center gap-1 rounded-lg py-1 text-[10px] ${isActive(href, location) ? 'text-primary' : 'text-muted-foreground'}`}><Icon size={18} /><span>{short}</span></Link>)}
        </nav>
      </div>
    </div>
  );
}
