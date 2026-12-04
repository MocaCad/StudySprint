/**
 * Lecture-video links used by the "Explained simply" layer. A link with kind "page" goes to a
 * verified topic page; kind "search" opens a YouTube search for that teacher + topic, so the
 * link never breaks or points to the wrong video.
 */
export interface LectureVideo {
  channel: string;
  label: string;
  url: string;
  kind: "page" | "search";
}

export interface SimpleExplanation {
  noteId: string;
  /** Short paragraphs; **bold** is supported. */
  paragraphs: string[];
  videos: LectureVideo[];
}

export type Entry = [noteId: string, videos: LectureVideo[], paragraphs: string[]];

export const yt = (channel: string, query: string): LectureVideo => ({
  channel,
  label: `${channel}: ${query}`,
  url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${channel} ${query}`)}`,
  kind: "search",
});
/** A plain YouTube search with no channel name in the query (used where no single teacher covers the syllabus). */
export const ytSearch = (query: string): LectureVideo => ({
  channel: "YouTube",
  label: `YouTube: ${query}`,
  url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
  kind: "search",
});
export const page = (channel: string, label: string, url: string): LectureVideo => ({ channel, label, url, kind: "page" });

export const mathsVideos = (topic: string) => [yt("Corbettmaths", topic), yt("zainematics", `${topic} O Level 4024`), yt("Maths Genie", topic)];
export const physicsVideos = (topic: string) => [yt("Cognito", `${topic} physics`), yt("FuseSchool", `${topic} physics`), yt("Cambridge in 5 minutes", `${topic} physics`)];
export const chemistryVideos = (topic: string) => [yt("Cognito", `${topic} chemistry`), yt("FuseSchool", `${topic} chemistry`), yt("Cambridge in 5 minutes", `${topic} chemistry`)];
const CND = "https://craigndave.org/cambridge-igcse-0478-0984-videos/";
export const csVideos = (topic: string, section: string) => [
  page("Craig'n'Dave", `Cambridge IGCSE/O Level CS videos, section ${section}`, CND),
  yt("Craig n Dave", `Cambridge IGCSE ${topic}`),
  yt("Computer Science Tutor", `IGCSE ${topic}`),
];
export const englishVideos = (topic: string) => [ytSearch(`O Level English 1123 ${topic}`), yt("Mr Bruff", topic)];
export const urduVideos = (topic: string) => [ytSearch(`O Level Urdu 3248 ${topic}`), ytSearch(`Urdu ${topic}`)];
