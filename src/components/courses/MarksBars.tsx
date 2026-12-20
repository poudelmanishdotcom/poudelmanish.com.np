/** Marks distribution of an exam paper as horizontal bars. */
export default function MarksBars({ paper, title = 'Exam paper' }: { paper: [string, number][]; title?: string }) {
  const max = Math.max(...paper.map((p) => p[1]));
  const total = paper.reduce((a, p) => a + p[1], 0);
  return (
    <div>
      <div className="flex items-baseline justify-between"><p className="text-sm font-semibold text-brand-900">{title}</p><p className="text-xs text-slate-500">{total} marks</p></div>
      <ul className="mt-3 space-y-2.5">
        {paper.map(([k, v]) => (
          <li key={k}>
            <div className="flex justify-between text-xs text-slate-600"><span>{k}</span><span className="font-mono font-semibold text-brand-900">{v}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500" style={{ width: `${(v / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
