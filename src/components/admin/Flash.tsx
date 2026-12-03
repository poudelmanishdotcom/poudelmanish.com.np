import { CheckCircle2 } from 'lucide-react';

export default function Flash({ saved, deleted }: { saved?: string; deleted?: string }) {
  const text = deleted ? 'Deleted.' : saved === 'published' ? 'Saved and published — it is live on the website now.' : saved ? 'Saved as a draft. Students cannot see it until you publish.' : '';
  if (!text) return null;
  return (
    <p role="status" className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
      <CheckCircle2 className="h-4 w-4" />{text}
    </p>
  );
}
