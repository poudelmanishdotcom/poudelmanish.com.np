'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { browserClient } from '@/lib/supabase/browser';
import { isSupabaseConfigured } from '@/lib/supabase/env';

type Item = { href: string; label: string; desc?: string };
export const MENU: { label: string; href?: string; items?: Item[] }[] = [
  { label: 'Courses', items: [
    { href: '/courses/neb-11', label: 'NEB Grade 11' }, { href: '/courses/neb-12', label: 'NEB Grade 12' },
    { href: '/courses/a-level', label: 'AS & A Level' }, { href: '/courses/ctevt', label: 'CTEVT Diploma' },
    { href: '/courses/technical', label: 'Technical 11 & 12' }, { href: '/courses', label: 'All courses' }] },
  { label: 'Resources', items: [
    { href: '/notes', label: 'Chapter notes' }, { href: '/videos', label: 'Video lessons' },
    { href: '/practice', label: 'Practice questions' }, { href: '/mock-tests', label: 'Mock tests & papers' },
    { href: '/old-is-gold', label: 'Old is Gold' }, { href: '/formulas', label: 'Formula sheet' },
    { href: '/downloads', label: 'PDF downloads' }, { href: '/blog', label: 'Study tips (blog)' }] },
  { label: 'V-Lab', href: '/lab' },
  { label: 'Classes', items: [
    { href: '/live', label: 'Live class timetable' }, { href: '/classes', label: 'One-to-one & prices' }] },
  { label: 'About', href: '/about' },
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
  const [menu, setMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const login = useLoggedIn();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => { setOpen(false); setMenu(null); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const onClick = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(null); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const groupActive = (g: (typeof MENU)[number]) => (g.href ? isActive(g.href) : g.items!.some((m) => isActive(m.href)));

  const accountButtons = login === 'in' ? (
    <Link href="/account" className="btn-primary col-span-2"><LayoutDashboard className="h-4 w-4" />My dashboard</Link>
  ) : (
    <>
      <Link href="/login" className="btn-ghost whitespace-nowrap">Log in</Link>
      <Link href="/signup" className="btn-accent whitespace-nowrap">Sign up free</Link>
    </>
  );

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow ${scrolled ? 'border-slate-200 shadow-[0_6px_24px_-18px_rgba(30,58,138,.35)]' : 'border-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo name={name} tagline={tagline} />

        <nav ref={navRef} aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {MENU.map((g) => {
            const on = groupActive(g);
            const cls = `relative flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 xl:px-3 py-2 text-sm font-medium transition ${on ? 'text-brand-700' : 'text-slate-600 hover:text-brand-700'}`;
            const bar = on && <span className="absolute inset-x-3 -bottom-[15px] h-0.5 rounded-full bg-accent-500" />;
            if (g.href) return <Link key={g.label} href={g.href} aria-current={on ? 'page' : undefined} className={cls}>{g.label}{bar}</Link>;
            const isOpen = menu === g.label;
            return (
              <div key={g.label} className="relative">
                <button type="button" aria-expanded={isOpen} aria-haspopup="true" onClick={() => setMenu(isOpen ? null : g.label)} className={cls}>
                  {g.label} <ChevronDown className={`h-4 w-4 transition ${isOpen ? 'rotate-180' : ''}`} />{bar}
                </button>
                {isOpen && (
                  <div className="card absolute left-0 mt-2 w-60 p-1.5">
                    {g.items!.map((m) => (
                      <Link key={m.href} href={m.href} className={`block rounded-lg px-3 py-2 text-sm ${isActive(m.href) ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-700 hover:bg-slate-50'}`}>{m.label}</Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className={`hidden items-center gap-2 transition-opacity sm:flex ${login === 'unknown' ? 'opacity-0' : 'opacity-100'}`}>{accountButtons}</div>
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-900 hover:bg-brand-50 lg:hidden"
            aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-slate-200 bg-white lg:hidden">
          <div className="container-x grid gap-1 py-4">
            {MENU.map((g) => (
              <div key={g.label} className="py-1">
                {g.items ? <p className="px-4 pt-2 pb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">{g.label}</p> : null}
                <div className={g.items ? 'grid grid-cols-2 gap-1' : ''}>
                  {(g.items ?? [{ href: g.href!, label: g.label }]).map((item) => (
                    <Link key={item.href} href={item.href}
                      className={`block rounded-xl px-4 py-2.5 text-[0.95rem] font-medium ${isActive(item.href) ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 [&>*]:py-3">{accountButtons}</div>
          </div>
        </nav>
      )}
    </header>
  );
}
