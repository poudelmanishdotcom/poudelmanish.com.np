import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, Building2, GraduationCap, Mail, MapPin, MessageCircle, Phone, Quote } from 'lucide-react';
import AskForm from '@/components/AskForm';
import Markdown from '@/components/Markdown';
import { getSettings } from '@/lib/content';
import { lines, parseTestimonials, youtubeId } from '@/lib/format';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'About Manish Poudel & Ask a Question',
  description: 'About Manish Poudel, physics teacher in Kathmandu: qualifications, teaching experience and approach. Send your physics question.',
  alternates: { canonical: '/about' },
};

function List({ title, icon: Icon, items }: { title: string; icon: typeof BadgeCheck; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="card p-6">
      <h2 className="flex items-center gap-2 font-sans text-base font-semibold text-brand-950"><Icon className="h-5 w-5 text-brand-600" />{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((i) => <li key={i} className="flex gap-2.5 text-sm text-slate-700"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{i}</li>)}
      </ul>
    </div>
  );
}

export default async function AboutPage() {
  const s = await getSettings();
  const name = s.teacher_name || s.site_name;
  const video = youtubeId(s.intro_video_url);
  const reviews = parseTestimonials(s.testimonials);
  const wa = s.whatsapp?.replace(/\D/g, '');
  return (
    <>
      <section className="border-b border-slate-200 bg-surface">
        <div className="container-x grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_320px]">
          <div>
            <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />About your teacher</p>
            <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{name}</h1>
            {s.teacher_credentials ? <p className="mt-3 text-lg font-medium text-brand-700">{s.teacher_credentials}</p> : null}
            <p className="mt-2 text-slate-600">{s.about_title}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/classes" className="btn-primary">Book a class</Link>
              <a href="#ask" className="btn-outline">Ask a question</a>
            </div>
          </div>
          {s.teacher_photo_url
            /* eslint-disable-next-line @next/next/no-img-element */
            ? <img src={s.teacher_photo_url} alt={name} className="mx-auto aspect-[4/5] w-full max-w-[320px] rounded-xl border border-slate-200 object-cover" />
            : null}
        </div>
      </section>

      <section className="container-x grid gap-10 py-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-8">
          <Markdown>{s.about_body}</Markdown>
          {s.teaching_approach ? (
            <div>
              <h2 className="text-2xl font-semibold">How I teach</h2>
              <Markdown className="prose-physics mt-3">{s.teaching_approach}</Markdown>
            </div>
          ) : null}
          {video ? (
            <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              <iframe src={`https://www.youtube-nocookie.com/embed/${video}?rel=0&modestbranding=1`} title={`${name}: introduction`} className="h-full w-full" loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen />
            </div>
          ) : null}
          <div className="grid gap-5 md:grid-cols-2">
            <List title="Qualifications" icon={GraduationCap} items={lines(s.teacher_qualifications)} />
            <List title="Teaching experience" icon={BadgeCheck} items={lines(s.teacher_experience)} />
            <List title="Colleges and institutions" icon={Building2} items={lines(s.teacher_institutions)} />
          </div>
          {reviews.length > 0 && (
            <div>
              <h2 className="text-2xl font-semibold">What students say</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {reviews.map((r) => (
                  <figure key={r.name + r.quote} className="card p-5">
                    <Quote className="h-5 w-5 text-brand-300" />
                    <blockquote className="mt-2 text-sm leading-relaxed text-slate-700">{r.quote}</blockquote>
                    <figcaption className="mt-3 text-sm"><span className="font-semibold text-brand-950">{r.name}</span>{r.detail ? <span className="text-slate-500"> · {r.detail}</span> : null}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
          <ul className="grid gap-3 sm:grid-cols-2">
            {s.location && <li className="card flex items-center gap-3 p-4 text-sm"><MapPin className="h-5 w-5 text-brand-600" />{s.location}</li>}
            {s.phone && <li className="card flex items-center gap-3 p-4 text-sm"><Phone className="h-5 w-5 text-brand-600" /><a href={`tel:${s.phone}`}>{s.phone}</a></li>}
            {wa && <li className="card flex items-center gap-3 p-4 text-sm"><MessageCircle className="h-5 w-5 text-brand-600" /><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
            {s.email && <li className="card flex items-center gap-3 p-4 text-sm"><Mail className="h-5 w-5 text-brand-600" /><a href={`mailto:${s.email}`} className="break-all">{s.email}</a></li>}
          </ul>
        </div>
        <div id="ask" className="card h-fit scroll-mt-24 p-6 sm:p-8 lg:sticky lg:top-24">
          <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />Question corner</p>
          <h2 className="mt-3 text-2xl font-semibold">Stuck on something? Ask.</h2>
          <p className="mt-2 mb-6 text-sm text-slate-600">Your question goes straight to your teacher. Add a phone number or email if you want a reply.</p>
          <AskForm />
        </div>
      </section>
    </>
  );
}
