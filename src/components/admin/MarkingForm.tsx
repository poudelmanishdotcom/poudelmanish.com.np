'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2, Send } from 'lucide-react';
import { markAttempt, type FormState } from '@/lib/actions/admin';
import Markdown from '../Markdown';

type Q = { id: number; question: string; marks: number; solution: string; section: number; answer_text: string | null };

function Go() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-primary">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Save marks and send to student</button>;
}

export default function MarkingForm({ id, questions, sections, total, initial, feedback }: {
  id: number; questions: Q[]; sections: { name: string; pick?: number }[]; total: number; initial: Record<string, number>; feedback: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(markAttempt, null);
  const [marks, setMarks] = useState<Record<string, number>>(initial);
  const sum = Object.values(marks).reduce((a, b) => a + (Number(b) || 0), 0);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="marks" value={JSON.stringify(marks)} />
      {questions.map((q, i) => (
        <div key={q.id} className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-brand-700">Q{i + 1} · {sections[q.section]?.name ?? ''}{sections[q.section]?.pick ? ` (any ${sections[q.section].pick})` : ''}</span>
            <label className="flex items-center gap-2">
              <span className="text-slate-600">Marks</span>
              <input type="number" min={0} max={q.marks} step="0.5" value={marks[q.id] ?? ''} disabled={!q.answer_text?.trim()}
                onChange={(e) => setMarks((m) => ({ ...m, [q.id]: Math.min(q.marks, Math.max(0, Number(e.target.value))) }))} className="input w-20 py-1.5" />
              <span className="text-slate-500">/ {q.marks}</span>
            </label>
          </div>
          <Markdown className="prose-physics mt-2 text-sm">{q.question}</Markdown>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-surface p-4 text-sm">
              <p className="font-semibold text-slate-700">Student’s answer</p>
              <p className="mt-1 whitespace-pre-wrap text-slate-800">{q.answer_text?.trim() || <span className="text-slate-400">Not attempted</span>}</p>
            </div>
            {q.solution ? <div className="rounded-xl bg-brand-50/60 p-4"><p className="text-sm font-semibold text-brand-900">Model answer</p><Markdown className="prose-physics text-sm">{q.solution}</Markdown></div> : null}
          </div>
        </div>
      ))}
      <div className="card sticky bottom-0 space-y-3 p-5">
        <label className="block"><span className="label">Feedback for the student (optional)</span><textarea name="feedback" rows={3} maxLength={4000} defaultValue={feedback} className="input" placeholder="e.g. Good derivations. Always write the unit in the final answer." /></label>
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-semibold text-brand-900">Written total: {sum} / {total}</p>
          <Go />
          {state && !state.ok && <span role="alert" className="text-sm font-medium text-red-700">{state.message}</span>}
        </div>
        {sum > total && <p className="text-sm text-amber-700">That is more than the full marks. In an “attempt any” group, only give marks to the questions that count.</p>}
      </div>
    </form>
  );
}
