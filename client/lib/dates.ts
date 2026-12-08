/** The user's own calendar day as YYYY-MM-DD. toISOString() would give the UTC day instead. */
export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function daysAgo(count: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - count);
  return date;
}

/** Returns null unless the text is a real calendar date. */
export function parseDay(day: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day.trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return localDay(date) === day.trim() ? date : null;
}

export function formatDay(date: Date | null): string {
  return date ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

export const isClock = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

/** "20:00" becomes "8:00 pm". Older records hold free text, which is shown as it is. */
export function formatTime(time: string): string {
  if (!isClock(time)) return time;
  const [hour, minute] = time.split(':');
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? 'am' : 'pm'}`;
}

export function partOfDay(time: string): 'Morning' | 'Afternoon' | 'Evening' | 'Other times' {
  if (!isClock(time)) return 'Other times';
  const hour = Number(time.slice(0, 2));
  return hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
}
