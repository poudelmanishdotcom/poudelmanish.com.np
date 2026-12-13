import type { Metadata } from 'next';
import { GraduationCap, Mail, MapPin, Phone } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import AskForm from '@/components/AskForm';
import Markdown from '@/components/Markdown';
import { getSettings } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'About & Ask a Question',
  description: 'About Manish Poudel, physics teacher in Kathmandu. Send your physics question.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader eyebrow="About" title={s.about_title} />
      <section className="container-x grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <Markdown>{s.about_body}</Markdown>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {s.location && <li className="card flex items-center gap-3 p-4 text-sm"><MapPin className="h-5 w-5 text-accent-600" />{s.location}</li>}
            {s.phone && <li className="card flex items-center gap-3 p-4 text-sm"><Phone className="h-5 w-5 text-accent-600" /><a href={`tel:${s.phone}`}>{s.phone}</a></li>}
            {s.email && <li className="card flex items-center gap-3 p-4 text-sm"><Mail className="h-5 w-5 text-accent-600" /><a href={`mailto:${s.email}`} className="break-all">{s.email}</a></li>}
            <li className="card flex items-center gap-3 p-4 text-sm"><GraduationCap className="h-5 w-5 text-accent-600" />NEB Class 11 & 12 Physics</li>
          </ul>
        </div>
        <div id="ask" className="card scroll-mt-24 p-6 sm:p-8">
          <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />Question corner</p>
          <h2 className="mt-3 text-2xl font-semibold">Stuck on something? Ask.</h2>
          <p className="mt-2 mb-6 text-sm text-slate-600">Your question goes straight to your teacher. Add a phone number or email if you want a reply.</p>
          <AskForm />
        </div>
      </section>
    </>
  );
}
