import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useLocation } from 'wouter';
import { clearInbox, markInboxRead, useInbox } from '@/lib/inbox';

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now'; if (s < 3600) return `${Math.floor(s / 60)} min ago`; if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

/** The notification bell in the top bar: reminders, streak warnings, badges and new questions. */
export function InboxBell() {
  const items = useInbox();
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const box = useRef<HTMLDivElement | null>(null);
  const unread = items.filter((i) => !i.read).length;
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  return <div className="relative" ref={box}>
    <button type="button" onClick={() => { setOpen(!open); if (!open) window.setTimeout(markInboxRead, 1500); }} aria-label={`Notifications${unread ? `, ${unread} new` : ''}`} data-testid="button-inbox" className="inbox-bell">
      <Bell size={17} />{unread > 0 && <span className="inbox-badge" data-testid="inbox-count">{unread > 9 ? '9+' : unread}</span>}
    </button>
    {open && <div className="inbox-panel" role="dialog" aria-label="Notifications" data-testid="inbox-panel">
      <div className="flex items-center justify-between border-b border-border px-4 py-3"><p className="text-sm font-semibold">Notifications</p>{items.length > 0 && <button type="button" onClick={clearInbox} className="text-xs text-muted-foreground underline underline-offset-2">Clear all</button>}</div>
      {items.length === 0 ? <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nothing yet. Reminders, streak warnings, badges and new questions show up here.</p>
        : <ul className="max-h-[60vh] overflow-auto">{items.map((i) => <li key={i.id}><button type="button" onClick={() => { setOpen(false); if (i.url) navigate(i.url); }} className={`inbox-item ${i.read ? '' : 'is-unread'}`}>
          <span className="text-xl leading-none">{i.icon}</span>
          <span className="min-w-0 flex-1 text-left"><span className="block text-sm font-semibold">{i.title}</span><span className="block text-xs text-muted-foreground">{i.body}</span><span className="mt-1 block text-[10px] text-muted-foreground">{ago(i.at)}</span></span>
        </button></li>)}</ul>}
    </div>}
  </div>;
}
