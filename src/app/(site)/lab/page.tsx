import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import LabTabs from '@/components/lab/LabTabs';

export const metadata: Metadata = {
  title: 'Physics Lab: Interactive Simulations',
  description: 'Interactive simulations of the photoelectric effect, Bohr hydrogen atom spectra and radioactive decay for Class 12 students.',
  alternates: { canonical: '/lab' },
};

export default function LabPage() {
  return (
    <>
      <PageHeader eyebrow="Physics lab · Modern Physics" title="See the equations come alive">
        Simple classroom models. Move the controls, predict what will happen, then check with the formula.
      </PageHeader>
      <section className="container-x py-10"><LabTabs /></section>
    </>
  );
}
