import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AuthShell from '@/components/auth/AuthShell';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = { title: 'Log in', robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue learning."
      footer={<>New here? <Link href="/signup" className="font-semibold text-brand-600 hover:underline">Create a free account</Link></>}>
      <Suspense><LoginForm /></Suspense>
    </AuthShell>
  );
}
