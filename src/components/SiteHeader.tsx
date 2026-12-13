'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { browserClient } from '@/lib/supabase/browser';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export const NAV = [
  { href: '/notes', label: 'Notes' },
  { href: '/videos', label: 'Videos' },
  { href: '/practice', label: 'Practice' },
  { href: '/mock-tests', label: 'Mock Tests' },
  { href: '/classes', label: 'Classes' },
  { href: '/lab', label: 'Lab' },
];
export const MORE = [
  { href: '/formulas', label: 'Formula Sheet' },
  { href: '/downloads', label: 'PDF Downloads' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About & Contact' },
];

function useLoggedIn() {
  const [state, setState] = useState<'unknown' | 'in' | 'out'>('unknown');
  useEffect(() => {
    if (!isSupabaseConfigured()) { setState('out'); return; }
    const db = browserClient();
    db.auth.getSession().then(({ data }) => setState(data.session ? 'in' : 'out'));
    const { data: sub } = db.auth.onAuthStateChange((_e, session) => setState(session ? 'in' : 'out'));
    return () => sub.subscription.unsubscribe();
  }, []);
  return state;
}

export default function SiteHeader({ name, tagline }: { name: string; tagline: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const login = useLoggedIn();
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setMoreOpen(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const onClick = (e: MouseEvent) => { if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false); };
    document.addEventListener('click', onClick);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('click', onClick); };
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const moreActive = MORE.some((m) => isActive(m.href));

  const accountButtons = login === 'in' ? (
    <Link href="/account" className="btn-primary col-span-2"><LayoutDashboard className="h-4 w-4" />My dashboard</Link>
  ) : (
    <>
      <Link href="/login" className="btn-ghost">Log in</Link>
      <Link href="/signup" className="btn-accent">Sign up free</Link>
    </>
  );

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow ${scrolled ? 'border-slate-200 shadow-[0_6px_24px_-18px_rgba(30,58,138,.35)]' : 'border-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo name={name} tagline={tagline} />

        <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}
              className={`relative rounded-full px-3 py-2 text-sm font-medium transition ${isActive(item.href) ? 'text-brand-700' : 'text-slate-600 hover:text-brand-700'}`}>
              {item.label}
              {isActive(item.href) && <span className="absolute inset-x-3 -bottom-[15px] h-0.5 rounded-full bg-accent-500" />}
            </Link>
          ))}
          <div ref={moreRef} className="relative">
            <button type="button" aria-expanded={moreOpen} aria-haspopup="true" onClick={() => setMoreOpen((v) => !v)}
              className={`flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium ${moreActive ? 'text-brand-700' : 'text-slate-600 hover:text-brand-700'}`}>
              More <ChevronDown className={`h-4 w-4 transition ${moreOpen ? 'rotate-180' : ''}`} />
            </button>
            {moreOpen && (
              <div className="card absolute right-0 mt-2 w-52 p-1.5">
                {MORE.map((m) => (
                  <Link key={m.href} href={m.href} className={`block rounded-lg px-3 py-2 text-sm ${isActive(m.href) ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-700 hover:bg-slate-50'}`}>{m.label}</Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <div className={`hidden items-center gap-2 transition-opacity sm:flex ${login === 'unknown' ? 'opacity-0' : 'opacity-100'}`}>{accountButtons}</div>
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-900 hover:bg-brand-50 xl:hidden"
            aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-slate-200 bg-white xl:hidden">
          <div className="container-x grid gap-1 py-4">
            {[...NAV, ...MORE].map((item) => (
              <Link key={item.href} href={item.href}
                className={`rounded-xl px-4 py-3 text-base font-medium ${isActive(item.href) ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 [&>*]:py-3">{accountButtons}</div>
          </div>
        </nav>
      )}
    </header>
  );
}
