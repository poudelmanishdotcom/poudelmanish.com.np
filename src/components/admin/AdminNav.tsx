'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpenText, CalendarCheck, CalendarClock, FileDown, Inbox, LayoutDashboard, ListChecks, Newspaper, PenLine, PlayCircle, Settings, Tags, Timer, Trophy, Users } from 'lucide-react';

const ITEMS: { href: string; label: string; icon: typeof Inbox; exact?: boolean; badge?: 'inbox' | 'bookings' | 'marking'; group?: string }[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/bookings', label: 'Bookings & payments', icon: CalendarCheck, badge: 'bookings' },
  { href: '/admin/inbox', label: 'Student questions', icon: Inbox, badge: 'inbox' },
  { href: '/admin/marking', label: 'Mark answers', icon: PenLine, badge: 'marking' },
  { href: '/admin/students', label: 'Students', icon: Users },
  { href: '/admin/notes', label: 'Notes', icon: BookOpenText, group: 'Content' },
  { href: '/admin/videos', label: 'Videos', icon: PlayCircle },
  { href: '/admin/questions', label: 'Questions', icon: ListChecks },
  { href: '/admin/mock-tests', label: 'Mock tests', icon: Timer },
  { href: '/admin/solved', label: 'Old is Gold', icon: Trophy },
  { href: '/admin/blog', label: 'Blog', icon: Newspaper },
  { href: '/admin/downloads', label: 'PDF downloads', icon: FileDown },
  { href: '/admin/live', label: 'Live class timetable', icon: CalendarClock, group: 'Setup' },
  { href: '/admin/plans', label: 'Classes & prices', icon: Tags },
  { href: '/admin/settings', label: 'Website settings', icon: Settings },
];

export default function AdminNav({ unread, toReview = 0, toMark = 0 }: { unread: number; toReview?: number; toMark?: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map(({ href, label, icon: Icon, exact, badge, group }) => {
        const active = exact ? path === href : path.startsWith(href);
        const count = badge === 'inbox' ? unread : badge === 'bookings' ? toReview : badge === 'marking' ? toMark : 0;
        return (
          <span key={href} className="contents">
          {group && <span className="hidden px-3.5 pt-4 pb-1 text-[0.68rem] font-semibold tracking-wider text-slate-400 uppercase lg:block">{group}</span>}
          <Link href={href} aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              active ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-white hover:text-brand-900'
            }`}>
            <Icon className={`h-[18px] w-[18px] ${active ? 'text-accent-200' : ''}`} />
            <span className="flex-1">{label}</span>
            {count > 0 && <span className="rounded-full bg-accent-500 px-2 py-0.5 text-[0.7rem] font-bold text-white">{count}</span>}
          </Link>
          </span>
        );
      })}
    </nav>
  );
}
