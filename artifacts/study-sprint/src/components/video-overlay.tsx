import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { PlaneLoader } from '@/components/mascots';

/**
 * YouTube links play in a focused player inside the app: just the video, no recommendations,
 * comments or Shorts feed. "Open on YouTube" is still there if the video won't play embedded.
 */
export function youtubeId(url: string): string | null {
  const m = /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/i.exec(url);
  return m ? m[1] : null;
}
const startOf = (url: string) => { const t = /[?&]t=(\d+)s?/.exec(url); return t ? Number(t[1]) : 0; };

export function playVideo(url: string) {
  const id = youtubeId(url);
  if (!id) return false;
  window.dispatchEvent(new CustomEvent('study-sprint:play-video', { detail: { id, start: startOf(url), url } }));
  return true;
}

export function VideoOverlay() {
  const [video, setVideo] = useState<{ id: string; start: number; url: string } | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(false), [video]);
  useEffect(() => {
    const onPlay = (e: Event) => setVideo((e as CustomEvent).detail);
    window.addEventListener('study-sprint:play-video', onPlay);
    return () => window.removeEventListener('study-sprint:play-video', onPlay);
  }, []);
  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setVideo(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video]);
  if (!video) return null;
  const src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1${video.start ? `&start=${video.start}` : ''}`;
  return <div className="video-overlay" role="dialog" aria-label="Video" data-testid="video-overlay" onClick={() => setVideo(null)}>
    <div className="video-overlay-box" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between gap-2 pb-2">
        <a href={`https://www.youtube.com/watch?v=${video.id}${video.start ? `&t=${video.start}s` : ''}`} data-external-ok target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-white/80 underline underline-offset-2">Open on YouTube <ExternalLink size={12} /></a>
        <button type="button" onClick={() => setVideo(null)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white" aria-label="Close video" data-testid="button-close-video"><X size={18} /></button>
      </div>
      <div className="relative w-full overflow-hidden rounded-xl bg-black" style={{ aspectRatio: '16 / 9' }}>
        {!loaded && <div className="dark absolute inset-0 flex items-center justify-center bg-[#0b0b0d] text-white dotted-sky" data-testid="video-loading"><PlaneLoader label="Loading the video…" /></div>}
        <iframe onLoad={() => window.setTimeout(() => setLoaded(true), 350)} src={src} title="Video" className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    </div>
  </div>;
}
