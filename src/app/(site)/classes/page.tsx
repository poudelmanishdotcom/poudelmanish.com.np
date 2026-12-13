import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarCheck, Check, CreditCard, MessageCircle, Video } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { getPlans, getSettings } from '@/lib/content';
import { formatNpr } from '@/lib/format';
import { PLAN_KIND_LABEL, type PlanKind } from '@/lib/types';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Online Classes & One-to-One Sessions',
  description: 'Learn physics live with Manish Poudel: online classes for NEB Class 11 and 12 and private one-to-one sessions.',
  alternates: { canonical: '/classes' },
};

const ORDER: PlanKind[] = ['online_class', 'one_to_one', 'premium'];

export default async function ClassesPage() {
  const [plans, s] = await Promise.all([getPlans(), getSettings()]);
  const steps = [
    { icon: CalendarCheck, t: 'Choose & request', d: 'Pick a class or session and tell us your preferred time and topic.' },
    { icon: CreditCard, t: 'Pay & upload', d: 'Pay by eSewa, Khalti or bank QR and upload the screenshot.' },
    { icon: Video, t: 'Join the class', d: 'Once confirmed, the meeting link appears in your dashboard.' },
  ];
  return (
    <>
      <PageHeader eyebrow="Learn live · Class 11 & 12" title="Online classes & one-to-one sessions">
        Learn directly with {s.teacher_name || 'your teacher'}: live group classes or private sessions focused on exactly what you need.
      </PageHeader>

      <section className="container-x py-12">
        <div className="grid gap-6 pt-3 md:grid-cols-2 lg:grid-cols-3">
          {ORDER.flatMap((kind) => plans.filter((p) => p.kind === kind)).map((p) => (
            <article key={p.id} className={`card relative flex flex-col p-7 ${p.highlight ? 'border-2 border-accent-400 shadow-lift' : ''}`}>
              {p.highlight && <span className="absolute -top-3 left-7 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">Most popular</span>}
              <span className="chip w-fit">{PLAN_KIND_LABEL[p.kind]}</span>
              <h2 className="mt-3 font-sans text-xl font-bold text-brand-900">{p.title}</h2>
              {p.description && <p className="mt-2 text-sm text-slate-600">{p.description}</p>}
              <p className="mt-5"><span className="font-display text-4xl font-semibold text-brand-900">{p.price_npr ? formatNpr(p.price_npr) : 'Free'}</span>{p.price_label && <span className="ml-1.5 text-sm text-slate-500">{p.price_label}</span>}</p>
              <ul className="mt-5 space-y-2.5">
                {p.features.map((f) => <li key={f} className="flex gap-2.5 text-sm text-slate-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />{f}</li>)}
              </ul>
              {p.premium_days > 0 && <p className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700">Includes {p.premium_days} days of premium videos & tests</p>}
              <div className="mt-auto pt-7">
                <Link href={`/book?plan=${p.id}`} className={`${p.highlight ? 'btn-accent' : 'btn-primary'} w-full py-3`}>
                  {p.kind === 'one_to_one' ? 'Book a session' : p.kind === 'premium' ? 'Get premium' : 'Enroll now'}
                </Link>
              </div>
            </article>
          ))}
        </div>
        {!plans.length && <div className="card p-12 text-center text-slate-600">Class details are coming soon. Please contact us for now.</div>}
      </section>

      <section className="border-y border-slate-200 bg-surface">
        <div className="container-x py-14">
          <h2 className="text-center text-3xl font-semibold">How booking works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map(({ icon: Icon, t, d }, i) => (
              <li key={t} className="card p-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white"><Icon className="h-7 w-7" /></span>
                <p className="mt-4 text-xs font-bold tracking-widest text-accent-600 uppercase">Step {i + 1}</p>
                <h3 className="mt-1 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          {s.whatsapp && (
            <p className="mt-10 text-center text-slate-600">
              Questions before booking?{' '}
              <a href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"><MessageCircle className="h-4 w-4" />Chat on WhatsApp</a>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
