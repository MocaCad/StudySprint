/** The learner's IANA time zone, sent to the API so "today" and streaks match their clock. */
export const userTimeZone = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
})();

export function todayLabel(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

/** Seconds since a start time, capped so an abandoned tab doesn't count as study. */
export function secondsSince(start: number, cap = 600): number {
  return Math.max(0, Math.min(Math.round((Date.now() - start) / 1000), cap));
}
