import Tex from './Tex';

/** Decorative hero illustration: Bohr atom with floating formula cards. */
export default function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <div aria-hidden className="absolute inset-6 rounded-full bg-gradient-to-br from-brand-50 via-white to-accent-50" />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" role="img" aria-label="Bohr model of the hydrogen atom">
        <defs>
          <radialGradient id="nuc" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#fed7aa" />
            <stop offset="100%" stopColor="#f97316" />
          </radialGradient>
        </defs>
        {[60, 105, 150].map((r, i) => (
          <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={i === 2 ? '#93c5fd' : '#bfdbfe'} strokeWidth="1.4" strokeDasharray={i === 2 ? '0' : '4 6'} />
        ))}
        <text x="262" y="200" fill="#3b82f6" fontSize="11" fontFamily="ui-sans-serif">n=1</text>
        <text x="307" y="200" fill="#3b82f6" fontSize="11" fontFamily="ui-sans-serif">n=2</text>
        <text x="352" y="200" fill="#3b82f6" fontSize="11" fontFamily="ui-sans-serif">n=3</text>
        <circle cx="200" cy="200" r="20" fill="url(#nuc)" />
        <text x="200" y="205" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontWeight="700" fontFamily="ui-sans-serif">+e</text>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="14s" repeatCount="indefinite" />
          <circle cx="350" cy="200" r="7" fill="#1e40af" />
        </g>
        <path d="M 120 95 q 14 -12 28 0 t 28 0 t 28 0" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
        <text x="118" y="80" fill="#ea580c" fontSize="12" fontFamily="ui-sans-serif" fontWeight="600">photon hν</text>
      </svg>

      <div className="card absolute -left-2 top-[18%] px-4 py-3 text-brand-900 sm:-left-6">
        <p className="text-[0.65rem] font-semibold tracking-wider text-slate-500 uppercase">Bohr energy</p>
        <Tex>{'E_n = -\\dfrac{13.6}{n^2}\\,\\text{eV}'}</Tex>
      </div>
      <div className="card absolute -right-2 top-[52%] px-4 py-3 text-brand-900 sm:-right-6">
        <p className="text-[0.65rem] font-semibold tracking-wider text-slate-500 uppercase">Photoelectric</p>
        <Tex>{'h\\nu = \\phi + eV_0'}</Tex>
      </div>
      <div className="card absolute bottom-[4%] left-[14%] px-4 py-3 text-brand-900">
        <p className="text-[0.65rem] font-semibold tracking-wider text-slate-500 uppercase">Decay law</p>
        <Tex>{'N = N_0\\,e^{-\\lambda t}'}</Tex>
      </div>
    </div>
  );
}
