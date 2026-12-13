import { BadgeCheck } from 'lucide-react';
import Tex from './Tex';

/** Home page hero picture: the teacher's photo with floating formula cards. */
export default function TeacherHero({ photo, name, credentials }: { photo: string; name: string; credentials: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-100 via-white to-accent-100" />
      <div aria-hidden className="absolute -top-6 -right-6 -z-10 h-32 w-32 rounded-full bg-accent-400/30 blur-2xl" />
      <div className="overflow-hidden rounded-[2rem] border-4 border-white bg-brand-100 shadow-lift">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt={name} className="aspect-[4/5] w-full object-cover" fetchPriority="high" />
      </div>

      <div className="card absolute -left-4 top-[12%] px-4 py-3 text-brand-900 sm:-left-10">
        <p className="text-[0.65rem] font-semibold tracking-wider text-slate-500 uppercase">Photoelectric</p>
        <Tex>{'h\\nu = \\phi + eV_0'}</Tex>
      </div>
      <div className="card absolute -right-3 top-[46%] px-4 py-3 text-brand-900 sm:-right-8">
        <p className="text-[0.65rem] font-semibold tracking-wider text-slate-500 uppercase">Bohr energy</p>
        <Tex>{'E_n = -\\dfrac{13.6}{n^2}\\,\\text{eV}'}</Tex>
      </div>
      <div className="card absolute -bottom-6 left-1/2 flex w-[85%] -translate-x-1/2 items-center gap-3 px-5 py-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-500 text-white"><BadgeCheck className="h-5 w-5" /></span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-semibold text-brand-900">{name}</span>
          <span className="block truncate text-sm text-slate-500">{credentials}</span>
        </span>
      </div>
    </div>
  );
}
