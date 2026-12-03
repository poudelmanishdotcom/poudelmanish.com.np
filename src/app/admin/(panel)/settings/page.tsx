import AdminTitle from '@/components/admin/AdminTitle';
import SettingsForm from '@/components/admin/SettingsForm';
import { requireAdmin } from '@/lib/admin';
import seed from '@/data/seed.json';
import type { SiteSettings } from '@/lib/types';

export default async function SettingsPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from('settings').select('value').eq('id', 1).maybeSingle();
  const s = { ...(seed.settings as SiteSettings), ...((data?.value as Partial<SiteSettings>) ?? {}) };
  return (
    <>
      <AdminTitle title="Website settings" text="Change the text and contact details shown on your website." />
      <SettingsForm s={s} />
    </>
  );
}
