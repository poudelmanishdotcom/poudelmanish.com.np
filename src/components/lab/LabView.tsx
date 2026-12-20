'use client';

import CanvasSim from './canvas/CanvasSim';
import PhotoelectricSim from './PhotoelectricSim';
import BohrSim from './BohrSim';
import DecaySim from './DecaySim';

export default function LabView({ id }: { id: string }) {
  if (id === 'photoelectric') return <PhotoelectricSim />;
  if (id === 'bohr') return <BohrSim />;
  if (id === 'decay') return <DecaySim />;
  return <CanvasSim id={id} />;
}
