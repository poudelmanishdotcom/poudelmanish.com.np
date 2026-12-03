import Link from 'next/link';
import { ArrowRight, Atom, BookOpenText, CheckCircle2, FlaskConical, ListChecks, MessageCircleQuestion, Sigma } from 'lucide-react';
import HeroVisual from '@/components/HeroVisual';
import NoteCard from '@/components/NoteCard';
import { getNotes, getPosts, getQuestions, getSettings } from '@/lib/content';

export const revalidate = 300;

export default async function HomePage() {
  const [s, notes, questions, posts] = await Promise.all([getSettings(), getNotes(), getQuestions(), getPosts()]);
  const formulaCount = notes.reduce((n, x) => n + x.formulas.length, 0);

  const stats = [
    { value: notes.length, label: 'Chapter notes' },
    { value: questions.length, label: 'Solved questions' },
    { value: formulaCount, label: 'Key formulas' },
    { value: 3, label: 'Simulations' },
  ];

  const tools = [
    { href: '/notes', icon: BookOpenText, title: 'Chapter notes', text: 'Clear explanations with every derivation broken into small steps.' },
    { href: '/practice', icon: ListChecks, title: 'Practice & quiz', text: 'MCQs with instant marking, plus long, short and numerical answers.' },
    { href: '/lab', icon: FlaskConical, title: 'Physics lab', text: 'Move the sliders and watch the photoelectric effect and decay happen.' },
    { href: '/formulas', icon: Sigma, title: 'Formula sheet', text: 'Every important formula on one page for quick revision before exams.' },
  ];

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(#dfe6f5_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_top_left,black_30%,transparent_70%)]" />
        <div className="container-x relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <p className="eyebrow"><span className="h-px w-6 bg-gold-500" />NEB Class 12 Physics · {s.location || 'Nepal'}</p>
            <h1 className="mt-5 text-[2.6rem] leading-[1.08] font-semibold sm:text-6xl">{s.hero_title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{s.hero_subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/notes" className="btn-primary px-6 py-3 text-base">Start with the notes <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/practice" className="btn-outline px-6 py-3 text-base">Take a quick quiz</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {['Free to use', 'Step-by-step derivations', 'Works on any phone'].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-gold-500" />{t}</li>
              ))}
            </ul>
          </div>
          <HeroVisual />
        </div>

        <div className="container-x relative pb-16">
          <dl className="card grid grid-cols-2 divide-slate-200 sm:grid-cols-4 sm:divide-x">
            {stats.map((x) => (
              <div key={x.label} className="px-6 py-6 text-center">
                <dt className="text-sm text-slate-500">{x.label}</dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-brand-900">{x.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------- STUDY TOOLS ---------------- */}
      <section className="section bg-surface">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow"><span className="h-px w-6 bg-gold-500" />Everything in one place</p>
            <h2 className="section-title mt-3">Four ways to study, all free</h2>
            <p className="mt-3 text-slate-600">Read the concept, see it in action, practise it, then revise from one sheet.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map(({ href, icon: Icon, title, text }) => (
              <Link key={href} href={href} className="card group p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-900 text-gold-300 transition group-hover:bg-brand-800">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                  Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CHAPTERS ---------------- */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow"><span className="h-px w-6 bg-gold-500" />Chapter notes</p>
              <h2 className="section-title mt-3">Start with a chapter</h2>
              <p className="mt-3 text-slate-600">Each note has key points, important formulas, full derivations and exam-style questions.</p>
            </div>
            <Link href="/notes" className="btn-outline">All {notes.length} chapters <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {notes.slice(0, 6).map((n, i) => <NoteCard key={n.slug} note={n} index={i} />)}
          </div>
        </div>
      </section>

      {/* ---------------- QUIZ BAND ---------------- */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 sm:px-12 sm:py-14">
          <div aria-hidden className="absolute -top-24 -right-24 h-72 w-72 rounded-full border border-gold-400/30" />
          <div aria-hidden className="absolute -top-10 -right-10 h-44 w-44 rounded-full border border-gold-400/40" />
          <Atom aria-hidden className="absolute right-10 bottom-8 h-24 w-24 text-brand-700" />
          <div className="relative max-w-xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">Test yourself</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">How well do you know Modern Physics?</h2>
            <p className="mt-4 text-brand-100">Answer {questions.filter((q) => q.type === 'MCQ').length} quick MCQs, see your score instantly, and read the explanation for every answer.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/practice?type=MCQ" className="btn-gold px-6 py-3 text-base">Start the quiz <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/lab" className="btn rounded-full border border-white/25 px-6 py-3 text-base text-white hover:bg-white/10">Open the physics lab</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- HOW TO STUDY ---------------- */}
      <section className="section">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center"><span className="h-px w-6 bg-gold-500" />How to use this site<span className="h-px w-6 bg-gold-500" /></p>
            <h2 className="section-title mt-3">A simple routine that works</h2>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              ['Read & understand', 'Open a chapter. Work through each derivation one step at a time.'],
              ['Write it yourself', 'Close the page and rewrite the derivation from memory. Check where you got stuck.'],
              ['Practise & revise', 'Solve the questions, take the quiz, and revise from the formula sheet.'],
            ].map(([t, d], i) => (
              <li key={t} className="relative rounded-2xl border border-slate-200 p-7">
                <span className="font-display text-5xl font-semibold text-gold-200">{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- BLOG + ABOUT ---------------- */}
      <section className="section border-t border-slate-200 bg-surface">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div className="card p-8">
            <p className="eyebrow"><span className="h-px w-6 bg-gold-500" />From the blog</p>
            <h2 className="mt-3 text-2xl font-semibold">Study tips & guides</h2>
            <ul className="mt-6 divide-y divide-slate-200">
              {posts.slice(0, 3).map((p) => (
                <li key={p.slug} className="py-4 first:pt-0">
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <h3 className="font-sans text-base font-semibold text-brand-900 group-hover:text-brand-600">{p.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.excerpt}</p>
                  </Link>
                </li>
              ))}
              {posts.length === 0 && <li className="text-sm text-slate-500">New posts are coming soon.</li>}
            </ul>
            <Link href="/blog" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Read the blog <ArrowRight className="h-4 w-4" /></Link>
          </div>

          <div className="card flex flex-col p-8">
            <p className="eyebrow"><span className="h-px w-6 bg-gold-500" />Your teacher</p>
            <h2 className="mt-3 text-2xl font-semibold">{s.about_title}</h2>
            <p className="mt-4 line-clamp-5 leading-relaxed text-slate-600">{s.about_body.split('\n')[0]}</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link href="/about" className="btn-outline">Read more</Link>
              <Link href="/about#ask" className="btn-primary"><MessageCircleQuestion className="h-4 w-4" />Ask a physics question</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
