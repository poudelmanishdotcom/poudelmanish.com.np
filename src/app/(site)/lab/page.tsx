import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FlaskConical } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { LABS } from '@/components/lab/registry';

export const metadata: Metadata = {
  title: 'V-Lab: Interactive Physics Simulations',
  description: 'Ten free physics simulations: projectile, pendulum, lens, Ohm’s law, waves, inclined plane, diode, photoelectric effect, Bohr atom and radioactive decay.',
  alternates: { canonical: '/lab' },
};

export default function LabPage() {
  return (
    <>
      <PageHeader eyebrow="V-Lab · Virtual physics lab" title="See the equations come alive">
        Move the controls, predict what will happen, then check with the formula. Every experiment works on a phone.
      </PageHeader>
      <section className="container-x py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LABS.map((l) => (
            <Link key={l.id} href={`/lab/${l.id}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-300">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><FlaskConical className="size-5" /></span>
              <p className="mt-4 text-xs font-semibold tracking-wider text-accent-700 uppercase">{l.chapter}</p>
              <h2 className="mt-1 text-xl font-semibold">{l.title}</h2>
              <p className="mt-2 flex-1 text-sm text-slate-600">{l.desc}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Open experiment <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
