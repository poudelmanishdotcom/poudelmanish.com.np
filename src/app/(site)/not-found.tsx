import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-x flex flex-col items-center py-24 text-center">
      <p className="font-display text-7xl font-semibold text-accent-300">404</p>
      <h1 className="mt-4 text-3xl font-semibold">This page has decayed</h1>
      <p className="mt-3 max-w-md text-slate-600">We couldn&apos;t find that page. It may have moved.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/notes" className="btn-outline">Browse notes</Link>
      </div>
    </section>
  );
}
