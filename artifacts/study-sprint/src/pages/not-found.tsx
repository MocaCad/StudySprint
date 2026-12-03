import { ArrowRight, CircleHelp } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return (
    <div className="page-in mx-auto max-w-xl py-16 text-center" data-testid="page-not-found">
      <CircleHelp className="mx-auto text-muted-foreground" size={30} />
      <p className="mono-font mt-6 text-[10px] uppercase tracking-[.2em] text-muted-foreground">Page not found</p>
      <h1 className="display-font mt-3 text-5xl">Wrong turn.</h1>
      <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-muted-foreground">That page doesn't exist. Your progress is safe — head back to today's plan.</p>
      <Link href="/" className="glass-button mt-8">Back to today <ArrowRight size={16} /></Link>
    </div>
  );
}
