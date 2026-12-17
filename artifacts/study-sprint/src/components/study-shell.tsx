import { PanelLeftClose, PanelLeftOpen, BookOpen, BrainCircuit, Calculator, ChevronRight, FileText, FolderLock, LayoutDashboard, Library, Lightbulb, Menu, Monitor, Moon, PenLine, PenTool, Route, Settings2, Sun, Timer, Languages, X, type LucideIcon } from 'lucide-react';
import { GameChip } from '@/components/game-widgets';
import { InboxBell } from '@/components/inbox-bell';
import { DesmosPanel, desmos, useDesmos } from '@/components/desmos';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { displayName, setTheme, usePreferences, type Theme } from '@/lib/preferences';
import { todayLabel } from '@/lib/time';

interface NavItem { href: string; label: string; short: string; icon: LucideIcon; mobile?: boolean }
interface NavSection { title: string; items: NavItem[] }

/** Every page, grouped under a labelled heading. The same groups are used in the sidebar and the phone's "More" sheet. */
const sections: NavSection[] = [
  { title: 'Study', items: [
    { href: '/', label: 'Today', short: 'Today', icon: LayoutDashboard, mobile: true },
    { href: '/learn', label: 'Learn path', short: 'Learn', icon: Route, mobile: true },
    { href: '/notes', label: 'Revision notes', short: 'Notes', icon: Library, mobile: true },
    { href: '/review', label: 'Flashcards', short: 'Cards', icon: BrainCircuit, mobile: true },
  ] },
  { title: 'Practise', items: [
    { href: '/questions', label: 'Topic questions', short: 'Questions', icon: PenLine },
    { href: '/past-papers', label: 'Past papers', short: 'Papers', icon: FileText },
    { href: '/papers', label: 'My papers', short: 'My papers', icon: FolderLock },
    { href: '/language', label: 'Language lab', short: 'Language', icon: Languages },
  ] },
  { title: 'Tools', items: [
    { href: '/notebook', label: 'Notebook', short: 'Notebook', icon: PenTool, mobile: true },
    { href: '/focus', label: 'Focus timer', short: 'Focus', icon: Timer },
  ] },
  { title: 'Guide', items: [
    { href: '/subjects', label: 'Subjects', short: 'Subjects', icon: BookOpen },
    { href: '/how-to-learn', label: 'How to learn', short: 'Method', icon: Lightbulb },
  ] },
];
const allItems = sections.flatMap((s) => s.items);

const isActive = (href: string, location: string) => (href === '/' ? location === '/' : location === href || location.startsWith(`${href}/`) || location.startsWith(`${href}?`) || (href === '/learn' && location.startsWith('/lesson')));
// test ids keep the old labels so existing checks still find the links
const TEST_IDS: Record<string, string> = { '/learn': 'learn', '/focus': 'focus' };
const slug = (item: NavItem) => TEST_IDS[item.href] ?? item.label.toLowerCase().replaceAll(' ', '-');

const SIDEBAR_KEY = 'study-sprint:sidebar-collapsed';
function readCollapsed() { try { return localStorage.getItem(SIDEBAR_KEY) === '1'; } catch { return false; } }

const THEMES: { value: Theme; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Auto', icon: Monitor },
];

/** Light / dark / follow the device, one tap. */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
  const { theme } = usePreferences();
  if (compact) {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    const Current = THEMES.find((t) => t.value === theme)!.icon;
    return <button type="button" onClick={() => setTheme(next)} className="sidebar-link is-compact" aria-label={`Theme: ${theme}. Switch to ${next}`} data-testid="button-theme-cycle"><Current size={17} /><span className="sidebar-caption">{THEMES.find((t) => t.value === theme)!.label}</span></button>;
  }
  return <div className="theme-switch" role="radiogroup" aria-label="Theme">
    {THEMES.map(({ value, label, icon: Icon }) => <button key={value} type="button" role="radio" aria-checked={theme === value} onClick={() => setTheme(value)} data-testid={`button-quick-theme-${value}`} className={theme === value ? 'is-on' : ''}><Icon size={14} /><span>{label}</span></button>)}
  </div>;
}

function MoreSheet({ open, onClose, location }: { open: boolean; onClose: () => void; location: string }) {
  useEffect(() => { if (open) onClose(); }, [location]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return null;
  return <div className="more-sheet-backdrop md:hidden" onClick={onClose}>
    <div className="more-sheet" role="dialog" aria-label="All pages" onClick={(e) => e.stopPropagation()} data-testid="sheet-more">
      <div className="mb-3 flex items-center justify-between"><p className="font-semibold">Everything in Study Sprint</p><button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-muted-foreground"><X size={18} /></button></div>
      {sections.map((section) => <div key={section.title} className="mb-4">
        <p className="sidebar-heading !px-1 !text-muted-foreground">{section.title}</p>
        <div className="grid grid-cols-3 gap-2">{section.items.map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href} data-testid={`link-more-${slug(item)}`} className={`more-tile ${isActive(item.href, location) ? 'is-on' : ''}`}><Icon size={18} /><span>{item.label}</span></Link>; })}
          {section.title === 'Tools' && <button type="button" onClick={() => { desmos.toggle(); onClose(); }} className="more-tile"><Calculator size={18} /><span>Desmos</span></button>}
        </div>
      </div>)}
      <p className="sidebar-heading !px-1 !text-muted-foreground">You</p>
      <div className="grid grid-cols-3 gap-2"><Link href="/settings" className="more-tile" data-testid="link-more-settings"><Settings2 size={18} /><span>Settings</span></Link></div>
      <div className="mt-4"><ThemeSwitch /></div>
    </div>
  </div>;
}

export function StudyShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch { /* storage unavailable */ } }, [collapsed]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { const t = e.target as HTMLElement | null; if (e.key === '[' && !e.metaKey && !e.ctrlKey && !(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable))) setCollapsed((c) => !c); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);
  const prefs = usePreferences();
  const name = displayName(prefs);
  const { open: desmosOpen } = useDesmos();
  const link = (active: boolean) => `sidebar-link ${collapsed ? 'is-compact' : ''} ${active ? 'is-active' : ''}`;
  return (
    <div className="study-shell min-h-[100dvh] text-foreground" data-desmos={desmosOpen ? 'open' : undefined}>
      <aside className={`sidebar fixed inset-y-0 left-0 z-40 hidden flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-200 md:flex ${collapsed ? 'w-[84px]' : 'w-[248px]'}`} data-collapsed={collapsed} data-testid="sidebar">
        <div className={`flex shrink-0 items-center pb-4 pt-6 ${collapsed ? 'flex-col gap-3 px-3' : 'gap-3 px-6'}`}>
          <Link href="/" className="flex items-center gap-3" data-testid="link-brand" title="Study Sprint">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-sidebar-foreground bg-sidebar-primary text-sidebar-primary-foreground"><span className="h-3 w-3 bg-current" /></span>
            {!collapsed && <span><span className="display-font block text-[21px] leading-none">Study Sprint</span><span className="mono-font mt-1 block text-[9px] uppercase tracking-[.16em] text-sidebar-foreground/55">O-level coach</span></span>}
          </Link>
          <button type="button" onClick={() => setCollapsed((c) => !c)} className={`flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground ${collapsed ? '' : 'ml-auto'}`} aria-label={collapsed ? 'Expand sidebar' : 'Minimise sidebar'} title={`${collapsed ? 'Expand' : 'Minimise'} sidebar ( [ )`} data-testid="button-toggle-sidebar">{collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button>
        </div>
        {/* Everything below scrolls, so the last items are always reachable on short screens. */}
        <div className={`sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6 ${collapsed ? 'px-2' : 'px-4'}`} data-testid="sidebar-scroll">
          <nav aria-label="Main">
            {sections.map((section) => <div key={section.title} className="mb-3">
              <p className={`sidebar-heading ${collapsed ? 'text-center !px-0' : ''}`}>{section.title}</p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(item.href, location); const Icon = item.icon;
                  return <Link key={item.href} href={item.href} aria-label={item.label} data-testid={`link-nav-${slug(item)}`} className={link(active)}>
                    <Icon size={17} strokeWidth={active ? 2.3 : 1.8} className="shrink-0" />
                    {collapsed ? <span className="sidebar-caption">{item.short}</span> : <span className="flex-1">{item.label}</span>}
                    {active && !collapsed && <ChevronRight size={14} className="text-sidebar-primary" />}
                  </Link>;
                })}
                {section.title === 'Tools' && <button type="button" onClick={() => desmos.toggle()} aria-label="Desmos calculator" aria-pressed={desmosOpen} data-testid="button-nav-desmos" className={`${link(desmosOpen || location === '/desmos')} w-full`}>
                  <Calculator size={17} strokeWidth={1.8} className="shrink-0" />
                  {collapsed ? <span className="sidebar-caption">Desmos</span> : <><span className="flex-1 text-left">Desmos calculator</span><span className="mono-font text-[9px] uppercase tracking-[.14em] text-sidebar-foreground/45">{desmosOpen ? 'Open' : 'Panel'}</span></>}
                </button>}
              </div>
            </div>)}
            <div className="mb-3">
              <p className={`sidebar-heading ${collapsed ? 'text-center !px-0' : ''}`}>You</p>
              <Link href="/settings" data-testid="link-settings" aria-label="Settings" className={link(location === '/settings')}><Settings2 size={17} className="shrink-0" />{collapsed ? <span className="sidebar-caption">Settings</span> : <span className="flex-1">Settings</span>}</Link>
              {collapsed ? <ThemeSwitch compact /> : <div className="px-1 pt-2"><p className="mb-1.5 px-2 text-[11px] text-sidebar-foreground/55">Theme</p><ThemeSwitch /></div>}
            </div>
          </nav>
          <Link href="/settings" className={`mt-2 flex items-center gap-3 border-t border-sidebar-border pt-4 ${collapsed ? 'flex-col gap-1' : 'px-2'}`} data-testid="link-profile" aria-label={`Profile: ${name}`}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-sidebar-foreground bg-sidebar-primary font-semibold text-sidebar-primary-foreground">{name[0]?.toUpperCase()}</div>
            {collapsed ? <span className="sidebar-caption max-w-full truncate">{name}</span> : <div className="min-w-0"><p className="truncate text-sm">{name}</p><p className="mono-font text-[9px] uppercase text-sidebar-foreground/40">Cambridge learner</p></div>}
          </Link>
        </div>
      </aside>
      <div className={`transition-[padding] duration-200 ${collapsed ? 'md:pl-[84px]' : 'md:pl-[248px]'} ${desmosOpen ? 'lg:pr-[var(--desmos-width)]' : ''}`}>
        <header className="app-header sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-5 backdrop-blur-md md:px-10">
          <div className="min-w-0"><p className="mono-font truncate text-[9px] uppercase tracking-[.2em] text-muted-foreground">{todayLabel()}</p><p className="mt-1 truncate text-sm text-foreground/75">{prefs.name.trim() ? `Make the next idea stick, ${prefs.name.trim()}.` : 'Make the next idea stick.'}</p></div>
          <div className="flex shrink-0 items-center gap-2">
            <GameChip />
            <InboxBell />
            <button type="button" onClick={() => desmos.toggle()} aria-label="Desmos calculator" data-testid="button-header-desmos" className={`flex h-10 w-10 items-center justify-center rounded-full border border-border md:hidden ${desmosOpen ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}><Calculator size={17} /></button>
            <Link href="/settings" aria-label="Settings" data-testid="button-header-settings" className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground md:hidden"><Settings2 size={16} /></Link>
            <Link href="/learn" data-testid="button-header-review" className="flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"><Route size={15} /> <span className="hidden sm:inline">Lesson</span></Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1240px] px-5 pb-28 pt-8 md:px-10 md:py-10">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-card/95 px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md md:hidden" aria-label="Main">
          {allItems.filter((item) => item.mobile).map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href} data-testid={`link-mobile-${slug(item)}`} className={`flex min-w-[52px] flex-col items-center gap-1 rounded-lg py-1 text-[10px] ${isActive(item.href, location) ? 'text-primary' : 'text-muted-foreground'}`}><Icon size={18} /><span>{item.short}</span></Link>; })}
          <button type="button" onClick={() => setMoreOpen(true)} data-testid="button-mobile-more" className={`flex min-w-[52px] flex-col items-center gap-1 rounded-lg py-1 text-[10px] ${moreOpen ? 'text-primary' : 'text-muted-foreground'}`}><Menu size={18} /><span>More</span></button>
        </nav>
        <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} location={location} />
      </div>
      <DesmosPanel />
    </div>
  );
}
