import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import GithubSlugger from 'github-slugger';
import { ArrowLeft, ArrowRight, Download, FlaskConical, ListChecks, PlayCircle } from 'lucide-react';
import QuickCheck from '@/components/QuickCheck';
import { courseLabel } from '@/data/courses';
import { labById } from '@/components/lab/registry';
import Markdown from '@/components/Markdown';
import Tex from '@/components/Tex';
import PrintButton from '@/components/PrintButton';
import NoteActions from '@/components/NoteActions';
import { getNote, getNotes, getQuestions, getVideosPublic, readingMinutes } from '@/lib/content';

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getNotes()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const note = await getNote((await params).slug);
  if (!note) return {};
  return { title: note.title, description: note.summary, alternates: { canonical: `/notes/${note.slug}` }, openGraph: { title: note.title, description: note.summary, type: 'article' } };
}

function tableOfContents(md: string) {
  const slugger = new GithubSlugger();
  return md
    .split('\n')
    .filter((l) => /^##\s+/.test(l))
    .map((l) => {
      const text = l.replace(/^##\s+/, '').replace(/[*_`]/g, '').trim();
      return { text, id: slugger.slug(text) };
    });
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [note, notes, questions, videos] = await Promise.all([getNote(slug), getNotes(), getQuestions(), getVideosPublic()]);
  if (!note) notFound();

  const idx = notes.findIndex((n) => n.slug === slug);
  const prev = idx > 0 ? notes[idx - 1] : null;
  const next = idx < notes.length - 1 ? notes[idx + 1] : null;
  const practiceCount = questions.filter((q) => q.note_slug === slug).length;
  const toc = tableOfContents(note.body);
  const videoCount = videos.filter((v) => v.note_slug === slug).length;
  const quick = questions.filter((q) => q.note_slug === slug && q.type === 'MCQ').slice(0, 5);
  const lab = note.lab ? labById(note.lab) : undefined;

  return (
    <article>
      <header className="border-b border-slate-200 bg-surface">
        <div className="container-x py-10 sm:py-14">
          <Link href="/notes" className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-900">
            <ArrowLeft className="h-4 w-4" /> All notes
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="chip">{note.unit}</span>
            <span className="chip-accent">{courseLabel(note.course ?? (note.grade === 11 ? 'neb-11' : 'neb-12'))}</span>
            <span className="text-xs text-slate-500">· {readingMinutes(note.body)} min read</span>
          </div>
          <h1 className="mt-4 max-w-4xl text-3xl leading-tight font-semibold sm:text-5xl">{note.title}</h1>
          {note.nepali_title ? <p className="mt-2 text-lg text-slate-500">{note.nepali_title}</p> : null}
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">{note.summary}</p>
        </div>
      </header>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {note.formulas.length > 0 && (
            <section aria-labelledby="formulas" className="mb-12">
              <h2 id="formulas" className="text-2xl font-semibold">Important formulas</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {note.formulas.map((f) => (
                  <div key={f.name} className="min-w-0 rounded-2xl border border-brand-100 bg-brand-50/40 p-5">
                    <p className="text-sm font-semibold text-brand-900">{f.name}</p>
                    <div className="mt-3 overflow-x-auto py-1 text-brand-950"><Tex block>{f.latex}</Tex></div>
                    {f.explanation ? <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.explanation}</p> : null}
                  </div>
                ))}
              </div>
            </section>
          )}
          <Markdown>{note.body}</Markdown>
          {quick.length > 0 && <div className="no-print mt-14"><QuickCheck questions={quick} title="Test yourself" /></div>}

          <nav className="no-print mt-16 grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2" aria-label="Chapter navigation">
            {prev ? (
              <Link href={`/notes/${prev.slug}`} className="card group p-5 hover:shadow-lift">
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-500"><ArrowLeft className="h-3.5 w-3.5" />Previous</span>
                <span className="mt-1 block font-semibold text-brand-900 group-hover:text-brand-600">{prev.title}</span>
              </Link>
            ) : <span />}
            {next && (
              <Link href={`/notes/${next.slug}`} className="card group p-5 text-right hover:shadow-lift">
                <span className="flex items-center justify-end gap-1 text-xs font-semibold text-slate-500">Next<ArrowRight className="h-3.5 w-3.5" /></span>
                <span className="mt-1 block font-semibold text-brand-900 group-hover:text-brand-600">{next.title}</span>
              </Link>
            )}
          </nav>
        </div>

        <aside className="no-print">
          <div className="space-y-5 lg:sticky lg:top-24">
            <div className="card space-y-3 p-5">
              <NoteActions slug={note.slug} />
              {practiceCount > 0 && (
                <Link href={`/practice?chapter=${note.slug}`} className="btn-primary w-full">
                  <ListChecks className="h-4 w-4" /> Practise this chapter ({practiceCount})
                </Link>
              )}
              {videoCount > 0 && (
                <Link href={`/videos?chapter=${note.slug}`} className="btn-outline w-full">
                  <PlayCircle className="h-4 w-4" /> Watch video lessons ({videoCount})
                </Link>
              )}
              {lab && (
                <Link href={`/lab/${lab.id}`} className="btn-outline w-full">
                  <FlaskConical className="h-4 w-4" /> Try it in the V-Lab
                </Link>
              )}
              {note.pdf_url && (
                <a href={note.pdf_url} target="_blank" rel="noopener noreferrer" className="btn-accent w-full">
                  <Download className="h-4 w-4" /> Download PDF
                </a>
              )}
              <PrintButton />
            </div>
            {toc.length > 0 && (
              <nav className="card p-5" aria-label="On this page">
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">On this page</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {note.formulas.length > 0 && <li><a href="#formulas" className="text-slate-700 hover:text-brand-700">Important formulas</a></li>}
                  {toc.map((t) => (
                    <li key={t.id}><a href={`#${t.id}`} className="block text-slate-700 hover:text-brand-700">{t.text}</a></li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
