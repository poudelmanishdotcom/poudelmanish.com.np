import type { Metadata } from 'next';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import ForgotForm from '@/components/auth/ForgotForm';

export const metadata: Metadata = { title: 'Reset password', robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Forgot your password?" subtitle="We'll email you a link to set a new one."
      footer={<Link href="/login" className="font-semibold text-brand-600 hover:underline">Back to log in</Link>}>
      <ForgotForm />
    </AuthShell>
  );
}
