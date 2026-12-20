import Link from 'next/link';
import { ArrowRight, BookOpenText, Check, CheckCircle2, FlaskConical, MessageCircleQuestion, PlayCircle, Sigma, Timer, Trophy, UserRound, Users } from 'lucide-react';
import PhasorHero from '@/components/PhasorHero';
import NextClass from '@/components/live/NextClass';
import MarksBars from '@/components/courses/MarksBars';
import { COURSES } from '@/data/courses';
import MockTestCard from '@/components/MockTestCard';
import NoteCard from '@/components/NoteCard';
import { getLiveClasses, getMockTests, getNotes, getPlans, getPosts, getQuestions, getSettings, getSolved, getVideosPublic } from '@/lib/content';
import { formatNpr } from '@/lib/format';

export const revalidate = 300;

export default async function HomePage() {
  const [s, notes, questions, posts, tests, plans, videos, classes, solved] = await Promise.all([
    getSettings(), getNotes(), getQuestions(), getPosts(), getMockTests(), getPlans(), getVideosPublic(), getLiveClasses(), getSolved(),
  ]);

  const stats = [
    { value: notes.length, label: 'Chapter notes' },
    { value: videos.length || '—', label: 'Video lessons' },
    { value: questions.length, label: 'Practice questions' },
    { value: tests.length, label: 'Mock tests' },
  ];

  const tools = [
    { href: '/notes', icon: BookOpenText, title: 'Chapter notes', text: 'Class 11 & 12 notes with every derivation broken into small steps.' },
    { href: '/videos', icon: PlayCircle, title: 'Video lessons', text: 'Concepts and numericals explained on video. Pause and rewind anytime.' },
    { href: '/mock-tests', icon: Timer, title: 'Mock tests & papers', text: 'Quick MCQ tests and full exam papers in the real format, with written answers.' },
    { href: '/lab', icon: FlaskConical, title: 'V-Lab', text: 'Ten experiments you can run on your phone: projectiles, lenses, circuits, waves and more.' },
    { href: '/old-is-gold', icon: Trophy, title: 'Old is Gold', text: 'Past exam questions solved step by step, the way an examiner marks them.' },
    { href: '/formulas', icon: Sigma, title: 'Formula sheet', text: 'Every important formula on one page for last-minute revision.' },
  ];

  const oneToOne = plans.find((p) => p.kind === 'one_to_one');
  const onlineClass = plans.find((p) => p.kind === 'online_class');

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(#dbeafe_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_top_left,black_30%,transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 h-[32rem] w-[32rem] rounded-full bg-brand-100/60 blur-3xl" />
        <div className="container-x relative grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-accent-200 bg-accent-50 px-4 py-1.5 text-xs font-semibold tracking-wide text-accent-700 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />{s.motto || 'Physics for All'} · NEB, A Level & CTEVT
            </p>
            <h1 className="mt-6 text-[2.6rem] leading-[1.08] font-semibold sm:text-6xl">{s.hero_title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{s.hero_subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="btn-primary px-6 py-3 text-base">Choose your course <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/live" className="btn-accent px-6 py-3 text-base">Join a live class</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {['Free notes & V-Lab', 'Live online classes', 'One-to-one sessions'].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent-500" />{t}</li>
              ))}
            </ul>
          </div>
          <PhasorHero photo={s.teacher_photo_url || undefined} name={s.teacher_name || s.site_name} credentials={s.teacher_credentials} motto={s.motto} />
        </div>

        <div className="container-x relative pb-16">
          <dl className="card grid grid-cols-2 divide-slate-200 sm:grid-cols-4 sm:divide-x">
            {stats.map((x) => (
              <div key={x.label} className="px-6 py-6 text-center">
                <dt className="text-sm text-slate-500">{x.label}</dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-brand-700">{x.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------- COURSES ---------------- */}
      <section className="section pt-4">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />Courses</p>
              <h2 className="section-title mt-3">Follow your syllabus, chapter by chapter</h2>
              <p className="mt-3 text-slate-600">Notes, videos and MCQs for every chapter. Tick each one off as you go.</p>
            </div>
            <Link href="/courses" className="btn-outline">All courses <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {COURSES.map((c) => (
              <Link key={c.id} href={`/courses/${c.id}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-300">
                <span className="font-display text-3xl font-semibold text-brand-700">{c.big}</span>
                <h3 className="mt-2 text-lg font-semibold group-hover:text-brand-700">{c.title}</h3>
                <p className="mt-1 flex-1 text-sm text-slate-600">{c.desc}</p>
                <p className="mt-3 text-xs font-medium text-accent-700">{c.format}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- STUDY TOOLS ---------------- */}
      <section className="section bg-surface">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center"><span className="h-px w-6 bg-accent-500" />Everything in one place<span className="h-px w-6 bg-accent-500" /></p>
            <h2 className="section-title mt-3">All you need to master physics</h2>
            <p className="mt-3 text-slate-600">Read it, watch it, practise it, test yourself, then revise from one sheet.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map(({ href, icon: Icon, title, text }, i) => (
              <Link key={href} href={href} className="card group flex gap-5 p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white transition ${i % 2 ? 'bg-accent-500' : 'bg-brand-600'}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span>
                  <h3 className="text-lg font-semibold group-hover:text-brand-700">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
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
              <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />Chapter notes</p>
              <h2 className="section-title mt-3">Start with a chapter</h2>
              <p className="mt-3 text-slate-600">Key points, important formulas, full derivations and exam-style questions.</p>
            </div>
            <Link href="/notes" className="btn-outline">All {notes.length} chapters <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {notes.slice(0, 6).map((n, i) => <NoteCard key={n.slug} note={n} index={i} />)}
          </div>
        </div>
      </section>

      {/* ---------------- LEARN LIVE ---------------- */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-6 py-12 sm:px-12 sm:py-14">
          <div aria-hidden className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-accent-500/25 blur-2xl" />
          <div aria-hidden className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-brand-400/30 blur-2xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-accent-200 uppercase">Learn live with {s.teacher_name || 'your teacher'}</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Online classes & one-to-one sessions</h2>
              <p className="mt-4 max-w-lg text-brand-100">Join live group classes for the full syllabus, or book a private session to clear exactly the topics you find hard.</p>
              {classes.length > 0 && <div className="mt-6 max-w-md"><NextClass classes={classes} compact /></div>}
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/classes" className="btn-accent px-6 py-3 text-base">See classes & prices <ArrowRight className="h-4 w-4" /></Link>
                <Link href="/live" className="btn rounded-full border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">Weekly timetable</Link>
                <Link href="/about#ask" className="btn rounded-full border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">Ask a question</Link>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[{ p: onlineClass, icon: Users }, { p: oneToOne, icon: UserRound }].filter((x) => x.p).map(({ p, icon: Icon }) => (
                <Link key={p!.id} href={`/book?plan=${p!.id}`} className="rounded-2xl bg-white/10 p-5 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/15">
                  <Icon className="h-7 w-7 text-accent-300" />
                  <p className="mt-3 font-semibold">{p!.title}</p>
                  <p className="mt-1 font-display text-2xl font-semibold">{formatNpr(p!.price_npr)}<span className="ml-1 font-sans text-sm font-normal text-brand-100">{p!.price_label}</span></p>
                  <ul className="mt-3 space-y-1.5">
                    {p!.features.slice(0, 3).map((f) => <li key={f} className="flex gap-2 text-sm text-brand-50"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" />{f}</li>)}
                  </ul>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- MOCK TESTS ---------------- */}
      {tests.length > 0 && (
        <section className="section">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />Mock tests</p>
                <h2 className="section-title mt-3">Test yourself like the real exam</h2>
                <p className="mt-3 text-slate-600">Timed, marked instantly, with your rank and a full review of every answer.</p>
              </div>
              <Link href="/mock-tests" className="btn-outline">All tests <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {(tests.filter((t) => (t.sections?.length ?? 0) > 1).length >= 2 ? tests.filter((t) => (t.sections?.length ?? 0) > 1) : tests).slice(0, 3).map((t) => <MockTestCard key={t.id} t={t} />)}
            </div>
            <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.3fr]">
              <div className="card p-6"><MarksBars paper={COURSES[1].paper} title={`NEB exam paper · ${COURSES[1].format}`} /></div>
              {solved.length > 0 && (
                <Link href="/old-is-gold" className="card group flex flex-col justify-between gap-4 bg-gradient-to-br from-accent-50 to-white p-6 hover:border-accent-300">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-accent-800"><Trophy className="size-4" />Old is Gold</p>
                    <p className="mt-2 text-lg font-semibold text-brand-900">{solved[0].label}: {solved[0].question.slice(0, 110)}{solved[0].question.length > 110 ? '…' : ''}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700">See it solved step by step <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- HOW TO STUDY ---------------- */}
      <section className="section border-t border-slate-200 bg-surface">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center"><span className="h-px w-6 bg-accent-500" />How to use this site<span className="h-px w-6 bg-accent-500" /></p>
            <h2 className="section-title mt-3">A simple routine that works</h2>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              ['Read & watch', 'Open a chapter, work through each derivation step by step, and watch the video lesson.'],
              ['Write it yourself', 'Close the page and rewrite the derivation from memory. Check where you got stuck.'],
              ['Practise & test', 'Solve the questions, take a mock test, and revise from the formula sheet.'],
            ].map(([t, d], i) => (
              <li key={t} className="card relative p-7">
                <span className="font-display text-5xl font-semibold text-accent-300">{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Link href="/signup" className="btn-primary px-6 py-3 text-base">Create a free account to track progress</Link>
          </div>
        </div>
      </section>

      {/* ---------------- BLOG + ABOUT ---------------- */}
      <section className="section">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div className="card p-8">
            <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />From the blog</p>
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
            <Link href="/blog" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">Read the blog <ArrowRight className="h-4 w-4" /></Link>
          </div>

          <div className="card flex flex-col p-8">
            <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />Your teacher</p>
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
