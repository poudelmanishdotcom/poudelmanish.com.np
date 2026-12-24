'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Radio, Video } from 'lucide-react';
import type { LiveClass } from '@/lib/types';
import { countdown, DAYS, nextClass, time12 } from '@/lib/live';
import { courseLabel } from '@/data/courses';

/** "Next live class" card with a ticking countdown, in Nepal time.
 *  `at` is the time the page was made on the server, so the card shows the right class even before
 *  JavaScript runs; the countdown then follows the student's clock. */
export default function NextClass({ classes, course, compact = false, at }: { classes: LiveClass[]; course?: string; compact?: boolean; at: string }) {
  const [now, setNow] = useState<Date>(() => new Date(at));
  useEffect(() => { setNow(new Date()); const i = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(i); }, []);
  const n = nextClass(classes, now, course);
  if (!n) return null;
  return (
    <div className={`rounded-xl border border-brand-900 bg-brand-950 text-white ${compact ? 'p-5' : 'p-6 sm:p-7'}`}>
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-100 uppercase">
        {n?.live ? <><span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-400 opacity-75" /><span className="relative inline-flex size-2.5 rounded-full bg-accent-400" /></span>Live now</> : <><Radio className="size-4" />Next live class</>}
      </p>
      {n ? (
        <>
          <p className="mt-3 text-xl font-semibold">{n.c.topic}</p>
          <p className="mt-1 text-sm text-brand-100">{courseLabel(n.c.course)} · {DAYS[n.c.day]} {time12(n.c.start_time)} · {n.c.minutes} min</p>
          {!n.live ? <p className="mt-4 font-mono text-3xl font-semibold tabular-nums text-accent-300" aria-live="off">{countdown(n.inMinutes)}</p> : null}
        </>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/live/join" className="btn-accent"><Video className="size-4" />Join class</Link>
        {!compact ? <Link href="/live" className="btn border border-white/30 text-white hover:bg-white/10">Full timetable</Link> : null}
      </div>
    </div>
  );
}
