'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { saveSettings, type FormState } from '@/lib/actions/admin';
import type { SiteSettings } from '@/lib/types';
import FileUpload from './FileUpload';

const GROUPS: { title: string; fields: { key: keyof SiteSettings; label: string; hint?: string; area?: boolean; image?: boolean }[] }[] = [
  { title: 'Home page', fields: [
    { key: 'site_name', label: 'Website name' },
    { key: 'tagline', label: 'Tagline (under the logo)' },
    { key: 'motto', label: 'Motto', hint: 'A short line shown above the headline and in the footer, e.g. “Physics for All”.' },
    { key: 'hero_title', label: 'Big headline' },
    { key: 'hero_subtitle', label: 'Text under the headline', area: true },
    { key: 'announcement', label: 'Announcement bar (optional)', hint: 'e.g. “New batch starts Baisakh 15 — call to join”. Leave empty to hide.' },
    { key: 'teacher_name', label: 'Your name' },
    { key: 'teacher_photo_url', label: 'Your photo (home page)', image: true, hint: 'A clear, well-lit photo. Portrait (taller than wide) looks best.' },
    { key: 'teacher_credentials', label: 'Line under your photo', hint: 'e.g. “M.Sc. Physics · 8 years teaching”' },
  ] },
  { title: 'About you (home page and About page)', fields: [
    { key: 'about_title', label: 'About title' },
    { key: 'about_body', label: 'About text', area: true, hint: 'Leave an empty line between paragraphs.' },
    { key: 'teacher_qualifications', label: 'Qualifications', area: true, hint: 'One per line, e.g. “M.Sc. Physics, Tribhuvan University”. Leave empty to hide.' },
    { key: 'teacher_experience', label: 'Teaching experience', area: true, hint: 'One per line, e.g. “8 years teaching NEB Grade 11 and 12”.' },
    { key: 'teacher_institutions', label: 'Colleges and institutions', area: true, hint: 'One per line: where you teach or have taught.' },
    { key: 'teaching_approach', label: 'How you teach', area: true, hint: 'A short paragraph about your teaching method.' },
    { key: 'intro_video_url', label: 'Introduction video (YouTube link)', hint: 'Optional. A short video of you teaching or introducing yourself.' },
  ] },
  { title: 'Student reviews', fields: [
    { key: 'testimonials', label: 'What students say', area: true, hint: 'One review per line: Name | Class or result | What they said. Example: “Sita Sharma | NEB Grade 12, 2081 | The derivations finally made sense.” Only add real reviews, with the student’s permission. Leave empty to hide the section.' },
  ] },
  { title: 'Contact', fields: [
    { key: 'phone', label: 'Phone' },
    { key: 'whatsapp', label: 'WhatsApp number', hint: 'With country code, e.g. 9779812345678. Shows a green chat button on every page. Leave empty to hide.' },
    { key: 'email', label: 'Email' },
    { key: 'location', label: 'Location' },
    { key: 'facebook', label: 'Facebook page link' },
    { key: 'youtube', label: 'YouTube channel link' },
  ] },
  { title: 'Booking', fields: [
    { key: 'booking_times', label: 'Times students can pick for a one-to-one session', area: true, hint: 'One line per part of the day, e.g. “Morning: 7:30 AM, 8:30 AM” then “Evening: 4:00 PM, 6:00 PM”.' },
  ] },
  { title: 'Payment details (shown when students book a class)', fields: [
    { key: 'payment_qr_url', label: 'Payment QR code image', image: true, hint: 'Your eSewa / Khalti / bank QR code.' },
    { key: 'esewa_id', label: 'eSewa ID / number' },
    { key: 'khalti_id', label: 'Khalti ID / number' },
    { key: 'bank_details', label: 'Bank details', area: true, hint: 'Bank name, account name, account number, branch.' },
    { key: 'payment_note', label: 'Instructions for students', area: true },
  ] },
];

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-primary">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save settings</button>;
}

export default function SettingsForm({ s }: { s: SiteSettings }) {
  const [state, action] = useActionState<FormState, FormData>(saveSettings, null);
  return (
    <form action={action} className="space-y-6">
      {GROUPS.map((g) => (
        <section key={g.title} className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-sans text-base font-semibold text-brand-900">{g.title}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.key} className={f.area || f.image ? 'md:col-span-2' : ''}>
                {f.image ? (
                  <FileUpload name={f.key} label={f.label} accept="image/*" folder="site" image defaultValue={s[f.key]} hint={f.hint} />
                ) : (<>
                <label htmlFor={f.key} className="label">{f.label}</label>
                {f.area
                  ? <textarea id={f.key} name={f.key} rows={f.key === 'about_body' ? 7 : 3} className="input" defaultValue={s[f.key]} />
                  : <input id={f.key} name={f.key} className="input" defaultValue={s[f.key]} />}
                {f.hint && <p className="hint">{f.hint}</p>}
                </>)}
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-4 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        {state && (
          <p role="status" className={`flex items-center gap-1.5 text-sm font-medium ${state.ok ? 'text-emerald-700' : 'text-red-700'}`}>
            {state.ok && <CheckCircle2 className="h-4 w-4" />}{state.message}
          </p>
        )}
        <Submit />
      </div>
    </form>
  );
}
