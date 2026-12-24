import Link from 'next/link';

export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#1e3a8a" />
      <ellipse cx="20" cy="20" rx="13" ry="5.2" fill="none" stroke="#fb923c" strokeWidth="1.6" transform="rotate(-28 20 20)" />
      <ellipse cx="20" cy="20" rx="13" ry="5.2" fill="none" stroke="#93c5fd" strokeWidth="1.2" opacity=".7" transform="rotate(32 20 20)" />
      <circle cx="20" cy="20" r="3.2" fill="#fb923c" />
      <circle cx="31.2" cy="14" r="1.8" fill="#fff" />
    </svg>
  );
}

export default function Logo({ name, tagline }: { name: string; tagline?: string }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label={`${name} — home`}>
      <LogoMark />
      <span className="leading-tight">
        <span className="block font-display text-[1.07rem] font-semibold text-brand-900">{name}</span>
        {tagline ? <span className="block text-[0.7rem] font-medium tracking-wide text-slate-500 lg:hidden xl:block">{tagline}</span> : null}
      </span>
    </Link>
  );
}
