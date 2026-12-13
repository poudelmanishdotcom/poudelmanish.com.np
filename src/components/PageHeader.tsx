export default function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-surface">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(#bfdbfe_1px,transparent_1px)] [background-size:22px_22px] opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-x relative py-12 sm:py-16">
        <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">{title}</h1>
        {children ? <div className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">{children}</div> : null}
      </div>
    </section>
  );
}
