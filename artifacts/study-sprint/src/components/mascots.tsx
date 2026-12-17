/**
 * Study Sprint's mascots: a paper plane that leaves a trail, and a stack of books that grows as
 * chapters are finished. Simple vector drawings so they stay sharp at any size.
 */

/** The plane itself: a sharp yellow dart with a notch, pointing right, centred on (0, 0). */
export const DART = 'M 15 0 L -13 -10 L -6 0 L -13 10 Z';

/**
 * A paper plane that leaves a trail: a dashed path that loops the loop behind it, the dashes
 * flowing as if it is flying. Points right; rotate it with `angle` (degrees).
 */
export function PaperPlane({ size = 48, angle = 0, className = '', trail = false }: { size?: number; angle?: number; className?: string; trail?: boolean }) {
  return <svg width={size * (trail ? 2.8 : 1)} height={size * (trail ? 1.3 : 1)} viewBox={trail ? '-118 -34 140 62' : '-20 -20 40 40'} className={`paper-plane ${className}`} aria-hidden style={{ transform: `rotate(${angle}deg)` }}>
    {trail && <path d="M -116 20 C -96 20, -70 22, -62 6 C -56 -8, -72 -22, -82 -10 C -92 2, -74 18, -54 10 C -40 4, -26 0, -14 0" className="plane-trail" />}
    <g className="plane-bob"><path d={DART} className="plane-dart" /></g>
  </svg>;
}

/** A dotted-grid sky with a plane looping the loop and a yellow dotted trail below: celebrations, empty states. */
export function FlyingPlane({ size = 160, className = '' }: { size?: number; className?: string }) {
  return <svg width={size} height={size * 0.62} viewBox="0 0 210 130" className={`flying-plane ${className}`} aria-hidden>
    <path d="M -4 112 C 60 116, 130 122, 214 128" className="plane-ground" />
    <path id="fp-route" d="M 6 104 C 40 98, 58 92, 70 76 C 82 60, 80 42, 64 40 C 48 38, 42 58, 54 70 C 68 84, 96 72, 120 52 C 140 36, 162 28, 190 24" className="plane-trail" />
    <g className="plane-bob" transform="translate(190 24) rotate(-8)"><path d={DART} className="plane-dart" /></g>
  </svg>;
}

/** The playful loader used while something loads (a video, the handwriting reader, a page). */
export function PlaneLoader({ label, progress, className = '' }: { label?: string; progress?: number; className?: string }) {
  return <div className={`plane-loader ${className}`} role="status" aria-live="polite">
    <svg viewBox="0 0 220 120" aria-hidden>
      <path d="M -10 104 C 60 110, 140 114, 230 120" className="plane-ground" />
      <path id="pl-route" d="M -6 96 C 30 88, 52 80, 64 62 C 76 44, 70 26, 54 26 C 38 26, 34 48, 48 60 C 64 74, 98 62, 124 44 C 150 28, 180 22, 214 20" className="plane-trail" />
      <g><path d={DART} className="plane-dart" /><animateMotion dur="2.4s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .35 1"><mpath href="#pl-route" /></animateMotion></g>
    </svg>
    {label && <p className="plane-loader-label">{label}</p>}
    {progress !== undefined && <div className="plane-loader-bar"><span style={{ width: `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%` }} /></div>}
  </div>;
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
  </svg>;
}
