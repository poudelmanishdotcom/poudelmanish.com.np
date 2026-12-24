import Link from 'next/link';
import { ArrowRight, BadgeCheck, BookOpenText, Check, FlaskConical, GraduationCap, PlayCircle, Quote, Timer, UserRound, Users } from 'lucide-react';
import PhasorHero from '@/components/PhasorHero';
import NextClass from '@/components/live/NextClass';
import { COURSES } from '@/data/courses';
import { getLiveClasses, getMockTests, getNotes, getPlans, getPosts, getQuestions, getSettings, getVideosPublic } from '@/lib/content';
import { formatNpr, lines, parseTestimonials, youtubeId } from '@/lib/format';

export const revalidate = 300;

/** Shows a count only when there is enough to be worth showing. */
const count = (n: number, word: string, min = 3) => (n >= min ? `${n} ${word}` : null);

function SectionHead({ eyebrow, title, text, href, link }: { eyebrow: string; title: string; text?: string; href?: string; link?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />{eyebrow}</p>
        <h2 className="section-title mt-3">{title}</h2>
        {text ? <p className="mt-3 text-slate-600">{text}</p> : null}
      </div>
      {href ? <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">{link} <ArrowRight className="h-4 w-4" /></Link> : null}
    </div>
  );
}

export default async function HomePage() {
  const [s, notes, questions, posts, tests, plans, videos, classes] = await Promise.all([
    getSettings(), getNotes(), getQuestions(), getPosts(), getMockTests(), getPlans(), getVideosPublic(), getLiveClasses(),
  ]);
  const teacher = s.teacher_name || s.site_name;
  const covered = new Set(notes.flatMap((n) => n.topics ?? []));
  const reviews = parseTestimonials(s.testimonials);
  const quals = [...lines(s.teacher_qualifications), ...lines(s.teacher_experience)].slice(0, 5);
  const video = youtubeId(s.intro_video_url);

  const resources = [
    { href: '/notes', icon: BookOpenText, title: 'Chapter notes', text: 'Key points, formulas and every derivation in small steps.', meta: count(notes.length, 'notes') },
    { href: '/videos', icon: PlayCircle, title: 'Video lessons', text: 'Concepts and numericals explained. Pause and rewind any time.', meta: count(videos.length, 'videos') },
    { href: '/mock-tests', icon: Timer, title: 'Mock tests', text: 'Quick MCQ tests and full papers in your exam’s format.', meta: count(tests.length, 'tests') },
    { href: '/lab', icon: FlaskConical, title: 'V-Lab', text: 'Ten experiments to run on your phone: projectiles, lenses, circuits and more.', meta: '10 experiments' },
  ];

  const oneToOne = plans.find((p) => p.kind === 'one_to_one');
  const onlineClass = plans.find((p) => p.kind === 'online_class');

  return (
    <>
      {/* 1 · HERO */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-surface to-white">
        <div className="container-x grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />{s.motto || 'Physics for All'} · NEB · A Level · CTEVT</p>
            <h1 className="mt-5 text-[2.5rem] font-semibold sm:text-[3.25rem]">{s.hero_title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">{s.hero_subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="btn-primary px-6 text-base">Explore courses <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/notes" className="btn-outline px-6 text-base">Free resources</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {['Structured notes', 'Virtual lab', 'Exam preparation'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-brand-600" />{t}</li>
              ))}
            </ul>
          </div>
          <PhasorHero photo={s.teacher_photo_url || undefined} name={teacher} credentials={s.teacher_credentials} motto={s.motto} />
        </div>
      </section>

      {/* 2 · PROGRAMMES */}
      <section className="section">
        <div className="container-x">
          <SectionHead eyebrow="Courses" title="Choose your programme" text="Follow your syllabus chapter by chapter. Each chapter shows what is ready now, and new notes are added regularly." href="/courses" link="All courses" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {COURSES.map((c) => {
              const chapters = [...new Set(c.groups.flatMap((g) => g.units.flatMap((u) => u[1])))];
              const ready = chapters.filter((ch) => covered.has(ch)).length;
              return (
                <Link key={c.id} href={`/courses/${c.id}`} className="card group flex flex-col p-5 transition hover:border-brand-300 hover:shadow-lift">
                  <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{c.short}</span>
                  <h3 className="mt-1 text-lg font-semibold group-hover:text-brand-700">{c.title}</h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-600">{c.desc}</p>
                  <div className="mt-4">
                    <p className="flex justify-between text-xs text-slate-500"><span>Notes ready</span><span className="font-semibold text-brand-950">{ready} of {chapters.length} chapters</span></p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${(ready / chapters.length) * 100}%` }} /></div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 · RESOURCES */}
      <section className="section border-y border-slate-200 bg-surface">
        <div className="container-x">
          <SectionHead eyebrow="Learning resources" title="Read it, watch it, try it, test it" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {resources.map(({ href, icon: Icon, title, text, meta }) => (
              <Link key={href} href={href} className="card group flex flex-col p-6 transition hover:border-brand-300 hover:shadow-lift">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-4 text-lg font-semibold group-hover:text-brand-700">{title}</h3>
                <p className="mt-1.5 flex-1 text-sm text-slate-600">{text}</p>
                {meta ? <p className="mt-4 text-xs font-semibold text-slate-500">{meta}</p> : null}
              </Link>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-600">
            Also: <Link href="/practice" className="font-semibold text-brand-700 hover:underline">{count(questions.length, 'practice questions') ?? 'practice questions'}</Link>, <Link href="/old-is-gold" className="font-semibold text-brand-700 hover:underline">Old is Gold solved papers</Link> and the <Link href="/formulas" className="font-semibold text-brand-700 hover:underline">formula sheet</Link>.
          </p>
        </div>
      </section>

      {/* 4 · TEACHER */}
      <section className="section">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[360px_1fr] lg:gap-16">
          <div className="mx-auto w-full max-w-[360px]">
            {s.teacher_photo_url
              /* eslint-disable-next-line @next/next/no-img-element */
              ? <img src={s.teacher_photo_url} alt={teacher} loading="lazy" className="aspect-[4/5] w-full rounded-xl border border-slate-200 object-cover" />
              : <div className="flex aspect-[4/5] w-full items-center justify-center rounded-xl border border-slate-200 bg-brand-50 font-display text-6xl text-brand-900">{teacher.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>}
          </div>
          <div>
            <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />Your teacher</p>
            <h2 className="section-title mt-3">{teacher}</h2>
            {s.teacher_credentials ? <p className="mt-2 font-medium text-brand-700">{s.teacher_credentials}</p> : null}
            <p className="mt-5 max-w-2xl leading-relaxed text-slate-600">{s.about_body.split('\n').find((l) => l.trim())}</p>
            {quals.length > 0 && (
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {quals.map((q) => <li key={q} className="flex gap-2 text-sm text-slate-700"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{q}</li>)}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/about" className="btn-outline">More about {teacher.split(' ')[0]}</Link>
              {video ? <a href={`https://youtu.be/${video}`} target="_blank" rel="noopener noreferrer" className="btn-ghost"><PlayCircle className="h-4 w-4" />Watch an introduction</a> : null}
            </div>
          </div>
        </div>
      </section>

      {/* 5 · LIVE CLASSES & ONE-TO-ONE */}
      <section className="container-x">
        <div className="rounded-xl bg-brand-950 px-6 py-12 sm:px-12 sm:py-14">
          <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-brand-300 uppercase">Learn live</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Live classes and one-to-one sessions</h2>
              <p className="mt-4 max-w-lg text-brand-100">Join the weekly live classes for your course, or book a private session for exactly the topics you find hard.</p>
              {classes.length > 0 && <div className="mt-6 max-w-md [&>div]:border-white/15 [&>div]:bg-white/5"><NextClass at={new Date().toISOString()} classes={classes} compact /></div>}
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/classes" className="btn-accent px-6 text-base">See classes and prices <ArrowRight className="h-4 w-4" /></Link>
                <Link href="/live" className="btn border border-white/25 text-white hover:bg-white/10">Weekly timetable</Link>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[{ p: onlineClass, icon: Users }, { p: oneToOne, icon: UserRound }].filter((x) => x.p).map(({ p, icon: Icon }) => (
                <div key={p!.id} className="rounded-xl border border-white/15 bg-white/5 p-5 text-white">
                  <Icon className="h-6 w-6 text-brand-300" />
                  <p className="mt-3 font-semibold">{p!.title}</p>
                  <p className="mt-1 font-display text-2xl font-semibold">{formatNpr(p!.price_npr)}<span className="ml-1 font-sans text-sm font-normal text-brand-200">{p!.price_label}</span></p>
                  <ul className="mt-3 space-y-1.5">
                    {p!.features.slice(0, 3).map((f) => <li key={f} className="flex gap-2 text-sm text-brand-100"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />{f}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6 · STUDENT REVIEWS (only real ones, added in Website settings) */}
      {reviews.length > 0 && (
        <section className="section">
          <div className="container-x">
            <SectionHead eyebrow="Students" title="What students say" />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {reviews.slice(0, 3).map((r) => (
                <figure key={r.name + r.quote} className="card flex flex-col p-6">
                  <Quote className="h-6 w-6 text-brand-300" />
                  <blockquote className="mt-3 flex-1 leading-relaxed text-slate-700">{r.quote}</blockquote>
                  <figcaption className="mt-5 border-t border-slate-100 pt-4">
                    <p className="font-semibold text-brand-950">{r.name}</p>
                    {r.detail ? <p className="text-sm text-slate-500">{r.detail}</p> : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7 · LATEST ARTICLES */}
      {posts.length > 0 && (
        <section className={reviews.length ? 'section border-t border-slate-200 bg-surface' : 'section'}>
          <div className="container-x">
            <SectionHead eyebrow="Study tips" title="Latest articles" href="/blog" link="All articles" />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {posts.slice(0, 3).map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="card group flex flex-col p-6 transition hover:border-brand-300 hover:shadow-lift">
                  <GraduationCap className="h-5 w-5 text-brand-600" />
                  <h3 className="mt-3 font-sans text-base font-semibold text-brand-950 group-hover:text-brand-700">{p.title}</h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{p.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Read <ArrowRight className="h-4 w-4" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
