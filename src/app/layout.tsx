import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-devanagari';
import 'katex/dist/katex.min.css';
import './globals.css';
import { getSettings } from '@/lib/content';
import { SITE_URL } from '@/lib/supabase/env';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const description = s.hero_subtitle;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${s.site_name} | NEB, A Level & CTEVT Physics: Notes, Videos, V-Lab & Mock Tests`, template: `%s | ${s.site_name}` },
    description,
    openGraph: { type: 'website', siteName: s.site_name, description, locale: 'en_NP' },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: '/' },
  };
}

export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
