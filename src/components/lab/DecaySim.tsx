'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import Tex from '../Tex';
import { Readout, Slider } from './ui';

const N0 = 200;

export default function DecaySim() {
  const [halfLife, setHalfLife] = useState(4);
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const [atoms, setAtoms] = useState<boolean[]>(() => Array(N0).fill(true));
  const [history, setHistory] = useState<{ t: number; n: number }[]>([{ t: 0, n: N0 }]);
  const last = useRef<number | null>(null);

  const reset = useCallback(() => {
    setRunning(false); setT(0); setAtoms(Array(N0).fill(true)); setHistory([{ t: 0, n: N0 }]); last.current = null;
  }, []);

  useEffect(() => { reset(); }, [halfLife, reset]);

  useEffect(() => {
    if (!running) { last.current = null; return; }
    let raf = 0;
    const lambda = Math.LN2 / halfLife;
    const step = (now: number) => {
      const dt = last.current === null ? 0 : Math.min(0.1, (now - last.current) / 1000);
      last.current = now;
      if (dt > 0) {
        const p = 1 - Math.exp(-lambda * dt);
        setAtoms((prev) => prev.map((alive) => (alive && Math.random() < p ? false : alive)));
        setT((old) => old + dt);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, halfLife]);

  const n = atoms.filter(Boolean).length;
  useEffect(() => {
    setHistory((h) => (h.length && t - h[h.length - 1].t < 0.15 ? h : [...h, { t, n }]));
    if (t >= halfLife * 6 || n === 0) setRunning(false);
  }, [t, n, halfLife]);

  const tMax = halfLife * 6;
  const gx = (x: number) => 36 + (x / tMax) * 250;
  const gy = (y: number) => 140 - (y / N0) * 125;
  const theory = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * tMax;
    return `${gx(x)},${gy(N0 * Math.pow(0.5, x / halfLife))}`;
  }).join(' ');
  const actual = history.map((p) => `${gx(Math.min(p.t, tMax))},${gy(p.n)}`).join(' ');

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-brand-50/60 p-5">
          <div className="grid grid-cols-20 gap-1.5" style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }} role="img" aria-label={`${n} of ${N0} nuclei remain undecayed`}>
            {atoms.map((alive, i) => (
              <span key={i} className={`aspect-square rounded-full transition-colors duration-300 ${alive ? 'bg-brand-800' : 'bg-accent-200'}`} />
            ))}
          </div>
          <p className="mt-3 flex gap-5 text-xs text-slate-600">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-800" />Undecayed</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-accent-200" />Decayed</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Readout label="Time" value={`${t.toFixed(1)} s`} />
          <Readout label="Remaining N" value={`${n} / ${N0}`} highlight />
          <Readout label="Half-lives passed" value={(t / halfLife).toFixed(2)} />
          <Readout label="Decay constant λ" value={`${(Math.LN2 / halfLife).toFixed(3)} s⁻¹`} />
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex gap-2">
          <button type="button" onClick={() => setRunning((r) => !r)} disabled={n === 0 || t >= tMax} className="btn-primary flex-1">
            {running ? <><Pause className="h-4 w-4" />Pause</> : <><Play className="h-4 w-4" />{t > 0 ? 'Continue' : 'Start decay'}</>}
          </button>
          <button type="button" onClick={reset} className="btn-outline"><RotateCcw className="h-4 w-4" />Reset</button>
        </div>
        <Slider label="Half-life (T½)" value={halfLife} min={1} max={10} step={1} unit=" s" onChange={setHalfLife}
          hint="Changing the half-life restarts the experiment." />
        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">N vs t</p>
          <svg viewBox="0 0 300 160" className="mt-2 w-full" aria-hidden="true">
            <line x1="36" y1="140" x2="290" y2="140" stroke="#94a3b8" />
            <line x1="36" y1="10" x2="36" y2="140" stroke="#94a3b8" />
            {[1, 2, 3, 4, 5].map((k) => (
              <g key={k}>
                <line x1={gx(k * halfLife)} x2={gx(k * halfLife)} y1="140" y2="15" stroke="#e2e8f0" strokeDasharray="3 4" />
                <text x={gx(k * halfLife)} y="154" textAnchor="middle" fontSize="9" fill="#64748b">{k}T½</text>
              </g>
            ))}
            <polyline points={theory} fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="5 4" />
            <polyline points={actual} fill="none" stroke="#f97316" strokeWidth="2.5" />
            <text x="30" y="18" textAnchor="end" fontSize="9" fill="#64748b">N₀</text>
          </svg>
          <p className="mt-1 text-xs text-slate-500"><span className="font-semibold text-accent-600">Gold</span>: this run (random). <span className="font-semibold text-brand-400">Dashed</span>: theory.</p>
        </div>
        <div className="rounded-2xl bg-brand-900 p-4 text-white">
          <Tex>{'N = N_0 e^{-\\lambda t},\\quad T_{1/2} = \\frac{0.693}{\\lambda}'}</Tex>
        </div>
      </div>
    </div>
  );
}
