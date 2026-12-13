import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getSettings } from '@/lib/content';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      {s.announcement && (
        <div className="bg-brand-900 text-center text-sm text-brand-50">
          <div className="container-x py-2.5">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-accent-400 align-middle" />
            {s.announcement}
          </div>
        </div>
      )}
      <SiteHeader name={s.site_name} tagline={s.tagline} />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter s={s} />
      {s.whatsapp && <WhatsAppButton number={s.whatsapp} />}
      <noscript>
        <p className="container-x py-3 text-sm">Some interactive parts (quiz, lab) need JavaScript. <Link href="/notes">Notes</Link> work without it.</p>
      </noscript>
    </>
  );
}
