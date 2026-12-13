'use client';

export function Slider({
  label, value, min, max, step = 1, unit = '', hint, onChange,
}: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; hint?: string; onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-800">{label}</span>
        <span className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand-800">{value}{unit}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-brand-600"
      />
      {hint ? <span className="hint block">{hint}</span> : null}
    </label>
  );
}

export function Readout({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border px-3 py-3 ${highlight ? 'border-accent-300 bg-accent-50' : 'border-slate-200 bg-white'}`}>
      <p className="text-[0.68rem] font-semibold tracking-wider text-slate-500 uppercase">{label}</p>
      <p className="mt-1 font-mono text-base font-semibold text-brand-900">{value}</p>
    </div>
  );
}

/** Approximate visible colour of light. UV shows violet, IR shows deep red. */
export function wavelengthToColor(nm: number): string {
  let r = 0, g = 0, b = 0;
  if (nm < 380) return '#7c3aed';
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm <= 780) { r = 1; }
  else return '#7f1d1d';
  const to = (x: number) => Math.round(255 * Math.pow(x, 0.8)).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}
