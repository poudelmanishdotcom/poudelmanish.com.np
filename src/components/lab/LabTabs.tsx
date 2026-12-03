'use client';

import { useState } from 'react';
import PhotoelectricSim from './PhotoelectricSim';
import BohrSim from './BohrSim';
import DecaySim from './DecaySim';

const TABS = [
  { id: 'photoelectric', label: 'Photoelectric effect', intro: 'Choose a metal and change the colour (wavelength) and brightness of light. Watch when electrons come out and how fast.', C: PhotoelectricSim },
  { id: 'bohr', label: 'Bohr atom & spectra', intro: 'Make the electron jump between energy levels of hydrogen and see the colour of light it gives out.', C: BohrSim },
  { id: 'decay', label: 'Radioactive decay', intro: 'Start with 200 nuclei and watch them decay at random, yet follow the half-life law on average.', C: DecaySim },
];

export default function LabTabs() {
  const [active, setActive] = useState(TABS[0].id);
  const tab = TABS.find((t) => t.id === active)!;
  return (
    <div>
      <div role="tablist" aria-label="Simulations" className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" id={`tab-${t.id}`} aria-selected={active === t.id} aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
              active === t.id ? 'border-brand-800 bg-brand-800 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200'
            }`}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab.id}`} aria-labelledby={`tab-${tab.id}`} className="card mt-6 p-5 sm:p-8">
        <h2 className="text-2xl font-semibold">{tab.label}</h2>
        <p className="mt-2 mb-6 max-w-3xl text-slate-600">{tab.intro}</p>
        <tab.C />
      </div>
    </div>
  );
}
