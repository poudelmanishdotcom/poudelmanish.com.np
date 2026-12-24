export const formatDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kathmandu' }) : '';

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

/** Study time for a note: physics is read slowly (about 120 words a minute), and each worked equation takes about half a minute. */
export function readingMinutes(text: string) {
  const equations = (text.match(/\$\$/g)?.length ?? 0) / 2;
  const words = text.replace(/\$\$[\s\S]*?\$\$/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 120 + equations * 0.5));
}

/** Only allow redirects to pages on this site (blocks "//evil.com" and "https://..."). */
export function safeNext(next: string | null | undefined, fallback = '/account') {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}

export const formatNpr = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`;

export function formatDateTime(d?: string | null) {
  if (!d) return '';
  return new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kathmandu' });
}

/** Gets the video id from any YouTube link (watch, youtu.be, shorts, embed, live). */
export function youtubeId(url?: string | null) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : /^[\w-]{11}$/.test(url) ? url : null;
}

/** Lines of a multi-line setting, without blanks. */
export const lines = (s?: string | null) => (s ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

/** "Name | Detail | Quote" lines → reviews. */
export const parseTestimonials = (s?: string | null) =>
  lines(s).map((l) => l.split('|').map((x) => x.trim())).filter((p) => p.length >= 3 && p[0] && p[2])
    .map(([name, detail, ...quote]) => ({ name, detail, quote: quote.join(' | ') }));
