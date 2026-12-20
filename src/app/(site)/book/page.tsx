import type { Metadata } from 'next';
import Link from 'next/link';
import BookingForm from '@/components/booking/BookingForm';
import { getPlans, getSettings } from '@/lib/content';
import { requireStudent } from '@/lib/user';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Book a class or session', robots: { index: false } };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  await requireStudent(`/book${plan ? `?plan=${plan}` : ''}`);
  const [plans, settings] = await Promise.all([getPlans(), getSettings()]);
  return (
    <section className="container-x max-w-2xl py-12">
      <Link href="/classes" className="text-sm font-medium text-brand-600">← Classes & sessions</Link>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Book a class or session</h1>
      <p className="mt-2 text-slate-600">Step 1 of 2 — tell us what you need. You will pay on the next step.</p>
      <div className="card mt-8 p-6 sm:p-8"><BookingForm plans={plans} selected={Number(plan) || plans[0]?.id} times={settings.booking_times} /></div>
    </section>
  );
}
