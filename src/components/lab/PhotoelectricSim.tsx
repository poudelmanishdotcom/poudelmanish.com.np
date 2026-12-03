'use client';

import { useState } from 'react';
import Tex from '../Tex';
import { Readout, Slider, wavelengthToColor } from './ui';

const METALS = [
  { name: 'Cesium', sym: 'Cs', phi: 2.14 },
  { name: 'Potassium', sym: 'K', phi: 2.3 },
  { name: 'Sodium', sym: 'Na', phi: 2.75 },
  { name: 'Zinc', sym: 'Zn', phi: 4.31 },
  { name: 'Platinum', sym: 'Pt', phi: 6.35 },
];

export default function PhotoelectricSim() {
  const [metal, setMetal] = useState(METALS[0]);
  const [lambda, setLambda] = useState(400);
  const [intensity, setIntensity] = useState(60);

  const E = 1240 / lambda; // eV
  const kmax = Math.max(0, E - metal.phi);
  const emits = E > metal.phi;
  const threshold = 1240 / metal.phi;
  const color = wavelengthToColor(lambda);
  const electrons = emits ? Math.max(1, Math.round(intensity / 14)) : 0;
  const speed = emits ? Math.max(0.6, 2.6 - Math.sqrt(kmax) * 0.9) : 0; // seconds to cross

  // graph: Kmax vs frequency (×10^15 Hz)
  const f = (E / 4.1357) ; // ν in 10^15 Hz (h = 4.1357e-15 eV·s)
  const f0 = metal.phi / 4.1357;
  const gx = (nu: number) => 30 + (nu / 1.8) * 250;
  const gy = (k: number) => 150 - (k / 5) * 130;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-brand-50/60">
          <svg viewBox="0 0 520 260" className="h-auto w-full" role="img" aria-label={`Light of ${lambda} nanometres falling on ${metal.name}. ${emits ? 'Electrons are emitted.' : 'No electrons are emitted.'}`}>
            {/* tube */}
            <rect x="110" y="40" width="330" height="180" rx="90" fill="#ffffff" stroke="#c5d1ee" strokeWidth="2" />
            {/* cathode */}
            <rect x="150" y="80" width="14" height="100" rx="3" fill="#0d1b45" />
            <text x="157" y="200" textAnchor="middle" fontSize="12" fill="#142862" fontWeight="600">{metal.sym}</text>
            {/* anode */}
            <rect x="388" y="80" width="10" height="100" rx="3" fill="#98acdd" />
            <text x="393" y="200" textAnchor="middle" fontSize="11" fill="#5f7cc4">Anode</text>
            {/* lamp + beam */}
            <circle cx="40" cy="40" r="16" fill={color} opacity=".9" />
            <polygon points="40,40 150,85 150,175" fill={color} opacity={0.12 + intensity / 400} />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${58 + i * 6} ${52 + i * 18} q 10 -8 20 0 t 20 0 t 20 0`} fill="none" stroke={color} strokeWidth="2" opacity=".8">
                <animate attributeName="opacity" values=".2;.9;.2" dur="1.4s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
              </path>
            ))}
            {/* electrons */}
            {Array.from({ length: electrons }).map((_, i) => {
              const y = 92 + ((i * 37) % 80);
              return (
                <circle key={`${i}-${speed}`} r="5" cx="168" cy={y} opacity="0" fill="#c18f2c" stroke="#82591e" strokeWidth="1">
                  <animate attributeName="cx" from="168" to="384" dur={`${speed}s`} begin={`${(i * speed) / electrons}s`} repeatCount="indefinite" />
                  <set attributeName="opacity" to="1" begin={`${(i * speed) / electrons}s`} />
                </circle>
              );
            })}
            {!emits && (
              <text x="275" y="135" textAnchor="middle" fontSize="14" fill="#64748b">No emission: hν &lt; φ</text>
            )}
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Readout label="Photon energy" value={`${E.toFixed(2)} eV`} />
          <Readout label="Work function" value={`${metal.phi.toFixed(2)} eV`} />
          <Readout label="Max K.E." value={`${kmax.toFixed(2)} eV`} highlight={emits} />
          <Readout label="Stopping potential" value={`${kmax.toFixed(2)} V`} />
        </div>
      </div>

      <div className="space-y-5">
        <fieldset>
          <legend className="label">Metal (cathode)</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3">
            {METALS.map((m) => (
              <button
                key={m.sym}
                type="button"
                aria-pressed={metal.sym === m.sym}
                onClick={() => setMetal(m)}
                className={`rounded-xl border px-2 py-2 text-center text-xs transition ${
                  metal.sym === m.sym ? 'border-brand-800 bg-brand-800 text-white' : 'border-slate-200 hover:border-brand-300'
                }`}
              >
                <span className="block text-sm font-semibold">{m.name}</span>
                φ = {m.phi} eV
              </button>
            ))}
          </div>
        </fieldset>
        <Slider label="Wavelength (λ)" value={lambda} min={180} max={700} step={5} unit=" nm" onChange={setLambda}
          hint={`Threshold wavelength for ${metal.name}: ${threshold.toFixed(0)} nm`} />
        <Slider label="Light intensity" value={intensity} min={10} max={100} step={5} unit="%" onChange={setIntensity}
          hint="More intensity → more electrons, but NOT faster electrons." />

        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">K<sub>max</sub> vs frequency</p>
          <svg viewBox="0 0 300 170" className="mt-2 w-full" aria-hidden="true">
            <line x1="30" y1="150" x2="290" y2="150" stroke="#94a3b8" />
            <line x1="30" y1="10" x2="30" y2="150" stroke="#94a3b8" />
            <line x1={gx(f0)} y1={gy(0)} x2={gx(1.8)} y2={gy(4.1357 * (1.8 - f0))} stroke="#22419a" strokeWidth="2" />
            <circle cx={gx(f0)} cy={gy(0)} r="3.5" fill="#c18f2c" />
            <text x={gx(f0)} y="165" textAnchor="middle" fontSize="10" fill="#a37322">ν₀</text>
            {emits && <circle cx={gx(Math.min(f, 1.8))} cy={gy(kmax)} r="5" fill="#c18f2c" stroke="#fff" strokeWidth="2" />}
            <text x="290" y="165" textAnchor="end" fontSize="10" fill="#64748b">ν</text>
            <text x="22" y="16" textAnchor="end" fontSize="10" fill="#64748b">K</text>
          </svg>
          <p className="mt-1 text-xs text-slate-500">Slope = h (same for every metal). The line starts at the threshold frequency ν₀.</p>
        </div>

        <div className="rounded-2xl bg-brand-900 p-4 text-white">
          <Tex>{`h\\nu = \\phi + eV_0 \\Rightarrow ${E.toFixed(2)} \\approx ${metal.phi.toFixed(2)} + ${emits ? kmax.toFixed(2) : '(\\text{no emission})'}`}</Tex>
        </div>
      </div>
    </div>
  );
}
