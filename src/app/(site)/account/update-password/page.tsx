import type { Metadata } from 'next';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import UpdatePasswordForm from '@/components/auth/UpdatePasswordForm';

export const metadata: Metadata = { title: 'Change password', robots: { index: false } };

export default function UpdatePasswordPage() {
  return (
    <AuthShell title="Set a new password" footer={<Link href="/account" className="font-semibold text-brand-600 hover:underline">Go to my dashboard</Link>}>
      <UpdatePasswordForm />
    </AuthShell>
  );
}
