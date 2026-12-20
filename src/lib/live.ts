import type { LiveClass } from './types';

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const NPT = (5 * 60 + 45) * 60 * 1000; // Nepal is UTC+5:45

/** Minutes since Sunday 00:00, Nepal time. */
export function nepalWeekMinutes(now: Date) {
  const n = new Date(now.getTime() + NPT);
  return n.getUTCDay() * 1440 + n.getUTCHours() * 60 + n.getUTCMinutes() + n.getUTCSeconds() / 60;
}
const startOf = (c: LiveClass) => { const [h, m] = c.start_time.split(':').map(Number); return c.day * 1440 + h * 60 + m; };

export function time12(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** The class happening now, or the next one. `inMinutes` is 0 while it is live. */
export function nextClass(classes: LiveClass[], now: Date, course?: string) {
  const list = classes.filter((c) => !course || c.course === course);
  if (!list.length) return null;
  const t = nepalWeekMinutes(now);
  let best: { c: LiveClass; inMinutes: number; live: boolean } | null = null;
  for (const c of list) {
    const s = startOf(c);
    if (t >= s && t < s + c.minutes) return { c, inMinutes: 0, live: true };
    const wait = (s - t + 7 * 1440) % (7 * 1440);
    if (!best || wait < best.inMinutes) best = { c, inMinutes: wait, live: false };
  }
  return best;
}

export function countdown(min: number) {
  const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = Math.floor(min % 60), s = Math.floor((min * 60) % 60);
  if (d) return `${d}d ${h}h ${m}m`;
  if (h) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}
