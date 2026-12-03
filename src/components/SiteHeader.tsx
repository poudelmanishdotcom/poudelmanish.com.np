'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, MessageCircleQuestion } from 'lucide-react';
import Logo from './Logo';

export const NAV = [
  { href: '/notes', label: 'Notes' },
  { href: '/practice', label: 'Practice' },
  { href: '/lab', label: 'Physics Lab' },
  { href: '/formulas', label: 'Formula Sheet' },
  { href: '/downloads', label: 'Downloads' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
];

export default function SiteHeader({ name, tagline }: { name: string; tagline: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow ${
        scrolled ? 'border-slate-200 shadow-[0_6px_24px_-18px_rgba(13,27,69,.35)]' : 'border-transparent'
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo name={name} tagline={tagline} />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition ${
                isActive(item.href) ? 'text-brand-900' : 'text-slate-600 hover:text-brand-800'
              }`}
            >
              {item.label}
              {isActive(item.href) && <span className="absolute inset-x-3.5 -bottom-[15px] h-0.5 rounded-full bg-gold-500" />}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/about#ask" className="btn-primary hidden sm:inline-flex">
            <MessageCircleQuestion className="h-4 w-4" /> Ask a question
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-900 hover:bg-brand-50 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-slate-200 bg-white lg:hidden">
          <div className="container-x grid gap-1 py-4">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-4 py-3 text-base font-medium ${
                  isActive(item.href) ? 'bg-brand-50 text-brand-900' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/about#ask" className="btn-primary mt-2 py-3">
              <MessageCircleQuestion className="h-4 w-4" /> Ask a question
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
