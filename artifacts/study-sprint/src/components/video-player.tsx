import { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import type { EmbedVideo } from '@workspace/study-core';

const watchUrl = (v: EmbedVideo) => `https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}`;

/**
 * In-page YouTube player. Shows the thumbnail first and only loads YouTube (privacy-enhanced
 * youtube-nocookie.com) when the learner presses play, so notes stay fast on a tablet.
 */
export function VideoPlayer({ videos, channel }: { videos: EmbedVideo[]; channel: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const video = videos[Math.min(index, videos.length - 1)];
  if (!video) return null;
  const src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1${video.start ? `&start=${video.start}` : ''}`;
  return <div data-testid="video-player">
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
      {playing
        ? <iframe key={`${video.id}-${video.start ?? 0}`} src={src} title={video.title} className="absolute inset-0 h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" data-testid="video-iframe" />
        : <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label={`Play ${video.title}`} data-testid="button-play-video">
            <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100" />
            <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-105"><Play size={28} fill="currentColor" /></span></span>
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-left text-sm font-semibold text-white">{video.title}{video.start ? ` · starts at ${Math.floor(video.start / 3600)}:${String(Math.floor((video.start % 3600) / 60)).padStart(2, '0')}:${String(video.start % 60).padStart(2, '0')}` : ''}</span>
          </button>}
    </div>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {videos.length > 1 && videos.map((v, i) => <button key={`${v.id}-${i}`} type="button" onClick={() => { setIndex(i); setPlaying(false); }} className={`rounded-full border px-3 py-1 text-xs ${i === index ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'}`} data-testid={`button-video-${i}`}>{i + 1}. {v.title}</button>)}
      <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">{channel} on YouTube <ExternalLink size={12} /></a>
    </div>
  </div>;
}
