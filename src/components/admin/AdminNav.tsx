'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpenText, FileDown, Inbox, LayoutDashboard, ListChecks, Newspaper, Settings } from 'lucide-react';

const ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/notes', label: 'Notes', icon: BookOpenText },
  { href: '/admin/questions', label: 'Questions', icon: ListChecks },
  { href: '/admin/blog', label: 'Blog', icon: Newspaper },
  { href: '/admin/downloads', label: 'PDF downloads', icon: FileDown },
  { href: '/admin/inbox', label: 'Student questions', icon: Inbox, badge: true },
  { href: '/admin/settings', label: 'Website settings', icon: Settings },
];

export default function AdminNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map(({ href, label, icon: Icon, exact, badge }) => {
        const active = exact ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              active ? 'bg-brand-900 text-white' : 'text-slate-600 hover:bg-white hover:text-brand-900'
            }`}>
            <Icon className={`h-[18px] w-[18px] ${active ? 'text-gold-300' : ''}`} />
            <span className="flex-1">{label}</span>
            {badge && unread > 0 && <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[0.7rem] font-bold text-brand-950">{unread}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
