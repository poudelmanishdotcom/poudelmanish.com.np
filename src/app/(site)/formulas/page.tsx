import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import PrintButton from '@/components/PrintButton';
import Tex from '@/components/Tex';
import { getNotes } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Physics Formula Sheet',
  description: 'All important Class 12 NEB physics formulas and constants on one page for quick revision.',
  alternates: { canonical: '/formulas' },
};

const CONSTANTS: [string, string, string][] = [
  ['Speed of light', 'c', '3 \\times 10^{8}\\ \\text{m s}^{-1}'],
  ['Planck constant', 'h', '6.63 \\times 10^{-34}\\ \\text{J s}'],
  ['Electron charge', 'e', '1.6 \\times 10^{-19}\\ \\text{C}'],
  ['Electron mass', 'm_e', '9.1 \\times 10^{-31}\\ \\text{kg}'],
  ['Permittivity of free space', '\\varepsilon_0', '8.85 \\times 10^{-12}\\ \\text{F m}^{-1}'],
  ['Rydberg constant', 'R_H', '1.097 \\times 10^{7}\\ \\text{m}^{-1}'],
  ['Atomic mass unit', '1\\,\\text{u}', '931.5\\ \\text{MeV}/c^2'],
  ['Electron-volt', '1\\,\\text{eV}', '1.6 \\times 10^{-19}\\ \\text{J}'],
  ['Useful shortcut', 'hc', '1240\\ \\text{eV nm} = 12400\\ \\text{eV \\AA}'],
];

export default async function FormulasPage() {
  const notes = (await getNotes()).filter((n) => n.formulas.length);
  return (
    <>
      <PageHeader eyebrow="Revision · Formula sheet" title="Every key formula on one page">
        Revise in minutes before an exam. Tap a chapter name to read the full derivation.
      </PageHeader>
      <section className="container-x py-10">
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Jump to chapter" className="flex flex-wrap gap-2">
            {notes.map((n) => (
              <a key={n.slug} href={`#${n.slug}`} className="chip hover:bg-brand-100">{n.title.split(':')[0]}</a>
            ))}
            <a href="#constants" className="chip-accent">Constants</a>
          </nav>
          <div className="w-full sm:w-auto"><PrintButton /></div>
        </div>

        <div className="space-y-10">
          {notes.map((n) => (
            <section key={n.slug} id={n.slug} className="scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
                <h2 className="text-2xl font-semibold">{n.title.split(':')[0]}</h2>
                <Link href={`/notes/${n.slug}`} className="no-print text-sm font-semibold text-brand-700 hover:text-brand-900">Read chapter →</Link>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {n.formulas.map((f) => (
                  <div key={f.name} className="card min-w-0 break-inside-avoid p-5">
                    <p className="text-sm font-semibold text-brand-900">{f.name}</p>
                    <div className="mt-2 overflow-x-auto py-1"><Tex block>{f.latex}</Tex></div>
                    {f.explanation ? <p className="mt-1 text-sm text-slate-600">{f.explanation}</p> : null}
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section id="constants" className="scroll-mt-24">
            <h2 className="border-b border-slate-200 pb-3 text-2xl font-semibold">Physical constants</h2>
            <div className="card mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs tracking-wider text-slate-500 uppercase">
                  <tr><th className="px-5 py-3 font-semibold">Quantity</th><th className="px-5 py-3 font-semibold">Symbol</th><th className="px-5 py-3 font-semibold">Value</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CONSTANTS.map(([name, sym, val]) => (
                    <tr key={name}><td className="px-5 py-3 text-slate-700">{name}</td><td className="px-5 py-3"><Tex>{sym}</Tex></td><td className="px-5 py-3"><Tex>{val}</Tex></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
