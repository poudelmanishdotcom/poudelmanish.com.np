import { CANVAS_LABS } from './canvas/labs';

export interface LabInfo { id: string; title: string; desc: string; chapter: string; topic?: string; kind: 'canvas' | 'react' }

export const LABS: LabInfo[] = [
  ...Object.entries(CANVAS_LABS).map(([id, l]) => ({ id, title: l.title, desc: l.desc, chapter: l.chapter, topic: l.topic, kind: 'canvas' as const })),
  { id: 'photoelectric', title: 'Photoelectric effect', desc: 'Change the colour and brightness of light and watch when electrons come out.', chapter: 'Modern physics', kind: 'react' },
  { id: 'bohr', title: 'Bohr atom and spectra', desc: 'Make the electron jump between levels and see the colour of the light it gives out.', chapter: 'Modern physics', kind: 'react' },
  { id: 'decay', title: 'Radioactive decay', desc: 'Watch 200 nuclei decay at random, yet follow the half-life law on average.', chapter: 'Nuclear physics', kind: 'react' },
];
export const labById = (id: string) => LABS.find((l) => l.id === id);
