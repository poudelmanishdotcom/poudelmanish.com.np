'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Slider, Readout } from '../ui';
import { CANVAS_LABS, textScale, type Params } from './labs';

const W = 860, H = 480;

export default function CanvasSim({ id }: { id: string }) {
  const lab = CANVAS_LABS[id];
  const start = () => Object.fromEntries(lab.c.map((c) => [c[0], c[5]])) as Params;
  const [p, setP] = useState<Params>(start);
  const ref = useRef<HTMLCanvasElement>(null);
  const pRef = useRef(p); pRef.current = p;
  const t0 = useRef(performance.now());
  const [running, setRunning] = useState(!lab.run);
  const runRef = useRef(running); runRef.current = running;

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const x = cv.getContext('2d'); if (!x) return;
    let raf = 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = (now: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), cssW = cv.clientWidth || W;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      textScale.v = cssW < 520 ? Math.min(1.7, 520 / cssW) : 1;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      let t = runRef.current ? (now - t0.current) / 1000 : 0;
      if (reduce && !lab.run) t = 0;
      if (lab.end) t = Math.min(t, lab.end(pRef.current));
      lab.draw(x, t, pRef.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [lab]);

  const restart = () => { t0.current = performance.now(); setRunning(true); };
  const change = (k: string, v: number) => { setP((q) => ({ ...q, [k]: v })); if (lab.run) setRunning(false); };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <canvas ref={ref} width={W} height={H} className="aspect-[43/24] w-full rounded-2xl border border-slate-200 bg-white"
          role="img" aria-label={`${lab.title} simulation`} />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {lab.out(p).map(([k, v], i) => <Readout key={k} label={k} value={v} highlight={i === 0} />)}
        </div>
      </div>
      <div className="space-y-5">
        {lab.c.map(([k, label, min, max, step, , unit]) => (
          <Slider key={k} label={label} value={p[k]} min={min} max={max} step={step} unit={unit ? (unit === '°' ? '°' : ' ' + unit) : ''} onChange={(v) => change(k, v)} />
        ))}
        <div className="flex gap-2">
          {lab.run ? <button type="button" onClick={restart} className="btn-primary flex-1"><Play className="size-4" />{lab.run}</button> : null}
          <button type="button" onClick={() => { setP(start()); restart(); if (lab.run) setRunning(false); }} className="btn-outline flex-1"><RotateCcw className="size-4" />Reset</button>
        </div>
        <div className="rounded-2xl border border-accent-200 bg-accent-50 p-4">
          <p className="text-sm font-semibold text-accent-900">Try this</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700">
            {lab.tasks.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
      </div>
    </div>
  );
}
