/**
 * Study Sprint's mascots: a paper plane that leaves a trail, and a stack of books that grows as
 * chapters are finished. Simple vector drawings so they stay sharp at any size.
 */

/** A folded paper plane. Points right; rotate it with `angle` (degrees). */
export function PaperPlane({ size = 48, angle = 0, className = '', trail = false }: { size?: number; angle?: number; className?: string; trail?: boolean }) {
  return <svg width={size * (trail ? 2.6 : 1)} height={size} viewBox={trail ? '-78 0 126 48' : '0 0 48 48'} className={`paper-plane ${className}`} aria-hidden style={{ transform: `rotate(${angle}deg)` }}>
    {trail && <path d="M-74 30 C -56 18, -40 40, -22 27 S 0 22, 6 25" className="paper-plane-trail" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" />}
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M4 24 L44 6 L28 42 L22 28 Z" className="paper-plane-body" strokeWidth="2.2" />
      <path d="M44 6 L22 28 L4 24" className="paper-plane-fold" strokeWidth="2.2" fill="none" />
      <path d="M22 28 L24 38 L28 42" className="paper-plane-wing" strokeWidth="2.2" />
    </g>
  </svg>;
}

const BOOK_COLOURS = ['#1cb0f6', '#58cc02', '#ff9600', '#ce82ff', '#ff4b4b', '#147b71', '#ffc800', '#2b70c9'];

/**
 * Books stacked on one another: one book per finished chapter (up to `max` drawn), with the
 * next one hovering above, waiting to be earned.
 */
export function BookStack({ count, max = 12, size = 120, className = '', showNext = true }: { count: number; max?: number; size?: number; className?: string; showNext?: boolean }) {
  const n = Math.min(count, max);
  const bookH = 9; const gap = 1.5; const base = 100;
  const books = Array.from({ length: n }, (_, i) => {
    const w = 46 + ((i * 37) % 22); const x = 50 - w / 2 + (((i * 53) % 9) - 4);
    return { x, w, y: base - (i + 1) * (bookH + gap), colour: BOOK_COLOURS[i % BOOK_COLOURS.length], tilt: ((i * 29) % 5) - 2 };
  });
  const topY = base - (n + 1) * (bookH + gap);
  return <svg width={size} height={size} viewBox={`0 ${Math.min(0, topY - 16)} 100 ${110 - Math.min(0, topY - 16)}`} className={`book-stack ${className}`} role="img" aria-label={`${count} chapter${count === 1 ? '' : 's'} finished`}>
    <ellipse cx="50" cy="102" rx="34" ry="4" className="book-stack-shadow" />
    {books.map((b, i) => <g key={i} transform={`rotate(${b.tilt} 50 ${b.y + bookH / 2})`}>
      <rect x={b.x} y={b.y} width={b.w} height={bookH} rx="1.8" fill={b.colour} />
      <rect x={b.x + 3} y={b.y + 2} width={b.w - 10} height={1.4} rx="0.7" fill="#fff" opacity=".55" />
      <rect x={b.x + b.w - 5} y={b.y} width="2.2" height={bookH} fill="#000" opacity=".12" />
    </g>)}
    {showNext && <g className="book-stack-next" transform={`translate(0 ${-6})`}>
      <rect x="27" y={base - (n + 1) * (bookH + gap) - 2} width="46" height={bookH} rx="1.8" fill="none" strokeDasharray="3 3" />
    </g>}
    {n === 0 && <text x="50" y="96" textAnchor="middle" className="book-stack-empty">first book</text>}
  </svg>;
}

/** A plane looping over a small cloud: for celebrations and empty states. */
export function FlyingPlane({ size = 160, className = '' }: { size?: number; className?: string }) {
  return <svg width={size} height={size * 0.6} viewBox="0 0 200 120" className={`flying-plane ${className}`} aria-hidden>
    <path d="M10 96 C 50 96, 60 40, 100 46 S 150 96, 176 52" className="paper-plane-trail" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" />
    <g transform="translate(164 30) rotate(-38) scale(.9)">
      <path d="M4 24 L44 6 L28 42 L22 28 Z" className="paper-plane-body" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M44 6 L22 28 L4 24" className="paper-plane-fold" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
      <path d="M22 28 L24 38 L28 42" className="paper-plane-wing" strokeWidth="2.2" strokeLinejoin="round" />
    </g>
    <g className="mascot-cloud"><circle cx="40" cy="30" r="10" /><circle cx="54" cy="26" r="13" /><circle cx="68" cy="31" r="9" /><rect x="34" y="30" width="40" height="10" rx="5" /></g>
  </svg>;
}
