import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AuthShell from '@/components/auth/AuthShell';
import SignupForm from '@/components/auth/SignupForm';

export const metadata: Metadata = { title: 'Create a free account', robots: { index: false } };

export default function SignupPage() {
  return (
    <AuthShell title="Create your free account" subtitle="Track your progress, take mock tests and book classes."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link></>}>
      <Suspense><SignupForm /></Suspense>
    </AuthShell>
  );
}
