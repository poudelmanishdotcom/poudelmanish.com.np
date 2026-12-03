import type { Metadata } from 'next';
import SetupGuide from '@/components/admin/SetupGuide';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-surface">{isSupabaseConfigured() ? children : <SetupGuide />}</div>;
}
