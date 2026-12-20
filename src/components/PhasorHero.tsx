'use client';

import { useEffect, useRef } from 'react';
import { BadgeCheck } from 'lucide-react';

/* Home hero: the teacher's photo in a circle, a point going round it, and the sine wave it traces.
   This is how SHM, AC and waves are drawn in class: a phasor and its projection. */
const CX = 170, CY = 175, R = 130, X0 = 330, X1 = 560, K = (2 * Math.PI) / 150;

export default function PhasorHero({ photo, name, credentials, motto }: { photo?: string; name: string; credentials: string; motto?: string }) {
  const dot = useRef<SVGCircleElement>(null), arm = useRef<SVGLineElement>(null), proj = useRef<SVGLineElement>(null), wave = useRef<SVGPathElement>(null), head = useRef<SVGCircleElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0; const t0 = performance.now();
    const draw = (now: number) => {
      const th = reduce ? 0.9 : ((now - t0) / 1000) * 1.1;
      const px = CX + R * Math.cos(th), py = CY - R * Math.sin(th);
      dot.current?.setAttribute('cx', String(px)); dot.current?.setAttribute('cy', String(py));
      arm.current?.setAttribute('x2', String(px)); arm.current?.setAttribute('y2', String(py));
      proj.current?.setAttribute('x1', String(px)); proj.current?.setAttribute('y1', String(py)); proj.current?.setAttribute('y2', String(py));
      head.current?.setAttribute('cy', String(py));
      let d = '';
      for (let x = X0; x <= X1; x += 4) d += `${x === X0 ? 'M' : 'L'}${x} ${(CY - R * Math.sin(th - K * (x - X0))).toFixed(1)}`;
      wave.current?.setAttribute('d', d);
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <svg viewBox="0 0 580 350" className="w-full overflow-visible" role="img" aria-label={`${name}, with a rotating phasor drawing a sine wave`}>
        <defs>
          <clipPath id="ph-clip"><circle cx={CX} cy={CY} r={R - 8} /></clipPath>
          <linearGradient id="ph-wave" x1="0" x2="1"><stop offset="0" stopColor="#f97316" /><stop offset="1" stopColor="#f97316" stopOpacity=".15" /></linearGradient>
          <radialGradient id="ph-bg" cx="40%" cy="35%"><stop offset="0" stopColor="#dbeafe" /><stop offset="1" stopColor="#93c5fd" /></radialGradient>
        </defs>
        <line x1={X0 - 6} x2={X1} y1={CY} y2={CY} stroke="#cbd5e1" strokeWidth="1.5" />
        <line x1={X0} x2={X0} y1={CY - R - 12} y2={CY + R + 12} stroke="#cbd5e1" strokeWidth="1.5" />
        <circle cx={CX} cy={CY} r={R} fill="url(#ph-bg)" stroke="#2563eb" strokeWidth="3" />
        {photo
          ? <image href={photo} x={CX - R} y={CY - R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid slice" clipPath="url(#ph-clip)" />
          : <text x={CX} y={CY + 22} textAnchor="middle" fontSize="64" fontFamily="Fraunces Variable, Georgia, serif" fontStyle="italic" fill="#1e3a8a">{name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</text>}
        {photo ? null : <line ref={arm} x1={CX} y1={CY} x2={CX + R} y2={CY} stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" />}
        <line ref={proj} x1={CX + R} y1={CY} x2={X0} y2={CY} stroke="#f97316" strokeWidth="1.5" strokeDasharray="4 5" />
        <path ref={wave} fill="none" stroke="url(#ph-wave)" strokeWidth="4" strokeLinecap="round" />
        <circle ref={head} cx={X0} cy={CY} r="6" fill="#f97316" />
        <circle ref={dot} cx={CX + R} cy={CY} r="10" fill="#f97316" stroke="#fff" strokeWidth="3" />
        <text x={X1 - 4} y={CY - R - 18} textAnchor="end" fontSize="20" fontStyle="italic" fontFamily="Fraunces Variable, Georgia, serif" fill="#1e3a8a">y = A sin ωt</text>
      </svg>
      <div className="card mt-4 flex w-fit max-w-full items-center gap-3 px-5 py-3.5 sm:ml-[6%]">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-500 text-white"><BadgeCheck className="size-5" /></span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-semibold text-brand-900">{name}</span>
          <span className="block truncate text-sm text-slate-500">{credentials || motto}</span>
        </span>
      </div>
    </div>
  );
}
