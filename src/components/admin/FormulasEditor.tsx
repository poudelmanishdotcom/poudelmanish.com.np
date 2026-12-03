'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import Tex from '../Tex';
import type { Formula } from '@/lib/types';

export default function FormulasEditor({ name, defaultValue = [] }: { name: string; defaultValue?: Formula[] }) {
  const [rows, setRows] = useState<Formula[]>(defaultValue);
  const update = (i: number, patch: Partial<Formula>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) => setRows((r) => {
    const n = [...r]; const j = i + d; if (j < 0 || j >= n.length) return r; [n[i], n[j]] = [n[j], n[i]]; return n;
  });

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(rows)} />
      <div className="space-y-3">
        {rows.map((f, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="label text-xs">Formula name</label>
                <input className="input" value={f.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="e.g. Einstein's photoelectric equation" />
              </div>
              <div>
                <label className="label text-xs">Formula (LaTeX)</label>
                <input className="input font-mono" value={f.latex} onChange={(e) => update(i, { latex: e.target.value })} placeholder="h\nu = \phi + eV_0" />
              </div>
              <div className="md:col-span-2">
                <label className="label text-xs">Short explanation (optional)</label>
                <input className="input" value={f.explanation ?? ''} onChange={(e) => update(i, { explanation: e.target.value })} />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-h-10 min-w-0 flex-1 overflow-x-auto rounded-lg bg-brand-50/60 px-3 py-2 text-brand-950">
                {f.latex ? <Tex>{f.latex}</Tex> : <span className="text-xs text-slate-400">Preview appears here</span>}
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} className="btn-ghost px-2.5 py-1.5" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" onClick={() => move(i, 1)} className="btn-ghost px-2.5 py-1.5" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} className="btn-ghost px-2.5 py-1.5 text-red-700 hover:bg-red-50" aria-label="Remove formula"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRows((r) => [...r, { name: '', latex: '', explanation: '' }])} className="btn-outline mt-3">
        <Plus className="h-4 w-4" /> Add formula
      </button>
      <p className="hint">These appear as cards at the top of the note and on the Formula Sheet page.</p>
    </div>
  );
}
