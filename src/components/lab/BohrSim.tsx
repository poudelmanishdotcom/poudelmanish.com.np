'use client';

import { useState } from 'react';
import Tex from '../Tex';
import { Readout, wavelengthToColor } from './ui';

const SERIES: Record<number, string> = { 1: 'Lyman (UV)', 2: 'Balmer (visible)', 3: 'Paschen (IR)', 4: 'Brackett (IR)', 5: 'Pfund (IR)' };
const energy = (n: number) => -13.6 / (n * n);

export default function BohrSim() {
  const [upper, setUpper] = useState(3);
  const [lower, setLower] = useState(2);

  const dE = energy(upper) - energy(lower);
  const lambda = 1240 / dE; // nm
  const visible = lambda >= 380 && lambda <= 750;
  const color = visible ? wavelengthToColor(lambda) : lambda < 380 ? '#7c3aed' : '#9f1239';

  // energy level diagram: map E (-13.6..0) to y (230..20) with a non-linear stretch for readability
  const y = (n: number) => 30 + 200 * Math.pow(Math.abs(energy(n)) / 13.6, 0.45);

  const pickUpper = (n: number) => { setUpper(n); if (lower >= n) setLower(n - 1); };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-brand-50/60 p-2">
          <svg viewBox="0 0 520 260" className="h-auto w-full" role="img" aria-label={`Electron jumps from n=${upper} to n=${lower} and emits light of ${lambda.toFixed(0)} nanometres`}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <g key={n}>
                <line x1="60" x2="330" y1={y(n)} y2={y(n)} stroke={n === upper || n === lower ? '#1e40af' : '#bfdbfe'} strokeWidth={n === upper || n === lower ? 2.5 : 1.5} />
                <text x="50" y={y(n) + 4} textAnchor="end" fontSize="12" fill="#1e40af" fontWeight="600">n={n}</text>
                <text x="340" y={y(n) + 4} fontSize="11" fill="#64748b">{energy(n).toFixed(2)} eV</text>
              </g>
            ))}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#f97316" />
              </marker>
            </defs>
            <line x1="200" x2="200" y1={y(upper)} y2={y(lower) - 4} stroke="#f97316" strokeWidth="3" markerEnd="url(#arrow)" />
            <circle cx="200" cy={y(upper)} r="6" fill="#1e3a8a">
              <animate attributeName="cy" values={`${y(upper)};${y(lower)};${y(lower)}`} keyTimes="0;0.5;1" dur="2.4s" repeatCount="indefinite" />
            </circle>
            <path d={`M 215 ${(y(upper) + y(lower)) / 2} q 10 -10 20 0 t 20 0 t 20 0 t 20 0 t 20 0`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <text x="320" y={(y(upper) + y(lower)) / 2 - 10} fontSize="12" fill={color} fontWeight="700">hν</text>
            <rect x="430" y="40" width="60" height="180" rx="10" fill={color} opacity={visible ? 0.85 : 0.25} />
            <text x="460" y="236" textAnchor="middle" fontSize="11" fill="#64748b">{visible ? 'colour' : lambda < 380 ? 'UV' : 'IR'}</text>
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Readout label="Energy released" value={`${dE.toFixed(2)} eV`} highlight />
          <Readout label="Wavelength" value={`${lambda.toFixed(1)} nm`} />
          <Readout label="Frequency" value={`${(dE / 4.1357).toFixed(3)}×10¹⁵ Hz`} />
          <Readout label="Series" value={SERIES[lower]} />
        </div>
      </div>

      <div className="space-y-5">
        <fieldset>
          <legend className="label">Electron starts at (upper level)</legend>
          <div className="flex flex-wrap gap-2">
            {[2, 3, 4, 5, 6].map((n) => (
              <button key={n} type="button" aria-pressed={upper === n} onClick={() => pickUpper(n)}
                className={`h-11 w-11 rounded-xl border text-sm font-semibold ${upper === n ? 'border-brand-800 bg-brand-600 text-white' : 'border-slate-200 hover:border-brand-300'}`}>
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label">Jumps down to (lower level)</legend>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" disabled={n >= upper} aria-pressed={lower === n} onClick={() => setLower(n)}
                className={`h-11 w-11 rounded-xl border text-sm font-semibold disabled:opacity-30 ${lower === n ? 'border-accent-500 bg-accent-500 text-white' : 'border-slate-200 hover:border-accent-300'}`}>
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="space-y-3 rounded-2xl bg-brand-900 p-4 text-white">
          <Tex>{`\\Delta E = 13.6\\left(\\frac{1}{${lower}^2} - \\frac{1}{${upper}^2}\\right) = ${dE.toFixed(2)}\\ \\text{eV}`}</Tex>
          <Tex>{`\\lambda = \\frac{hc}{\\Delta E} = \\frac{1240}{${dE.toFixed(2)}} = ${lambda.toFixed(1)}\\ \\text{nm}`}</Tex>
        </div>
        <p className="text-sm text-slate-600">Try <strong>3 → 2</strong>: that is the red H<sub>α</sub> line of the Balmer series (656 nm). Jumps to n=1 give ultraviolet light.</p>
      </div>
    </div>
  );
}
