import Link from 'next/link';
import { HelpCircle, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteSettings } from '@/lib/types';
import { LogoMark } from './Logo';

export default function SiteFooter({ s }: { s: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t border-slate-200 bg-surface">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark />
            <span className="font-display text-lg font-semibold text-brand-900">{s.site_name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600">
            Physics for NEB Grade 11 & 12, A Level and CTEVT: courses, notes, videos, V-Lab, mock tests, live classes and one-to-one sessions.
          </p>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold text-brand-900">Study</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-slate-600 hover:text-brand-700" href="/courses">Courses</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/notes">Chapter notes</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/videos">Video lessons</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/practice">Practice questions</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/mock-tests">Mock tests & papers</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/old-is-gold">Old is Gold</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/formulas">Formula sheet</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/lab">V-Lab simulations</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold text-brand-900">More</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-slate-600 hover:text-brand-700" href="/live">Live class timetable</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/classes">Online classes & 1:1 sessions</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/downloads">PDF downloads</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/blog">Blog & study tips</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/about">About</Link></li>
            <li><Link className="text-slate-600 hover:text-brand-700" href="/account">My dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold text-brand-900">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {s.location && (
              <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" />{s.location}</li>
            )}
            {s.phone && (
              <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" /><a href={`tel:${s.phone}`} className="hover:text-brand-700">{s.phone}</a></li>
            )}
            {s.email && (
              <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" /><a href={`mailto:${s.email}`} className="break-all hover:text-brand-700">{s.email}</a></li>
            )}
            {s.whatsapp && (
              <li className="flex gap-2.5"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" /><a href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="hover:text-brand-700">WhatsApp</a></li>
            )}
            <li className="flex gap-2.5"><HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" /><Link href="/about#ask" className="hover:text-brand-700">Send a question</Link></li>
            {(s.facebook || s.youtube) && (
              <li className="flex gap-4 pt-1">
                {s.facebook && <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 hover:underline">Facebook</a>}
                {s.youtube && <a href={s.youtube} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 hover:underline">YouTube</a>}
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {s.site_name}. {s.motto || "Physics for All"}.</p>
          <p>Always follow your prescribed textbook and the current NEB syllabus.</p>
        </div>
      </div>
    </footer>
  );
}
