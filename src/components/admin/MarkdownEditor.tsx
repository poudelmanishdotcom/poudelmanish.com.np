'use client';

import { useRef, useState } from 'react';
import { Bold, Heading2, Heading3, ImagePlus, Italic, Lightbulb, List, ListOrdered, Loader2, Sigma, SquareFunction, Table } from 'lucide-react';
import Markdown from '../Markdown';
import { uploadFile } from './FileUpload';

type Tool = { icon: typeof Bold; label: string; before: string; after?: string; placeholder?: string; line?: boolean };

const TOOLS: Tool[] = [
  { icon: Heading2, label: 'Heading', before: '## ', placeholder: 'Section title', line: true },
  { icon: Heading3, label: 'Sub-heading', before: '### ', placeholder: 'Sub-section', line: true },
  { icon: Bold, label: 'Bold', before: '**', after: '**', placeholder: 'bold text' },
  { icon: Italic, label: 'Italic', before: '*', after: '*', placeholder: 'italic text' },
  { icon: List, label: 'Bullet list', before: '- ', placeholder: 'point', line: true },
  { icon: ListOrdered, label: 'Numbered list', before: '1. ', placeholder: 'step', line: true },
  { icon: Sigma, label: 'Formula in a line', before: '$', after: '$', placeholder: 'E = mc^2' },
  { icon: SquareFunction, label: 'Formula on its own line', before: '\n$$\n', after: '\n$$\n', placeholder: '\\frac{1}{2}mv^2 = eV_0' },
  { icon: Lightbulb, label: 'Tip box', before: '> **Tip:** ', placeholder: 'Remember the units!', line: true },
  { icon: Table, label: 'Table', before: '\n| Quantity | Value |\n|---|---|\n| ', after: ' | |\n', placeholder: 'e' },
];

export default function MarkdownEditor({
  name, defaultValue = '', rows = 18, label, hint,
}: { name: string; defaultValue?: string; rows?: number; label: string; hint?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [uploading, setUploading] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  const insert = (before: string, after = '', placeholder = '', line = false) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const selected = value.slice(s, e) || placeholder;
    const needsNewline = line && s > 0 && value[s - 1] !== '\n' ? '\n' : '';
    const text = needsNewline + before + selected + after;
    const next = value.slice(0, s) + text + value.slice(e);
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      const start = s + needsNewline.length + before.length;
      el.setSelectionRange(start, start + selected.length);
    });
  };

  const onImage = async (f?: File) => {
    if (!f) return;
    setUploading(true);
    try {
      const url = await uploadFile(f, 'images');
      insert('![', `](${url})`, 'diagram');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Image upload failed');
    } finally {
      setUploading(false);
      if (file.current) file.current.value = '';
    }
  };

  return (
    <div>
      <div className="mb-1.5 flex items-end justify-between gap-3">
        <span className="label mb-0">{label}</span>
        <div className="flex rounded-lg border border-slate-200 p-0.5 text-xs font-medium lg:hidden">
          {(['write', 'preview'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-md px-3 py-1 capitalize ${tab === t ? 'bg-brand-800 text-white' : 'text-slate-600'}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-300 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
        <div className="flex flex-wrap gap-0.5 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
          {TOOLS.map((t) => (
            <button key={t.label} type="button" title={t.label} aria-label={t.label} onClick={() => insert(t.before, t.after, t.placeholder, t.line)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-brand-800 hover:shadow-sm">
              <t.icon className="h-4 w-4" />
            </button>
          ))}
          <button type="button" title="Insert image" aria-label="Insert image" onClick={() => file.current?.click()} disabled={uploading}
            className="flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-slate-600 hover:bg-white hover:text-brand-800 hover:shadow-sm">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Image
          </button>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => onImage(e.target.files?.[0])} />
        </div>
        <div className="grid lg:grid-cols-2">
          <textarea
            ref={area}
            name={name}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={rows}
            spellCheck
            className={`${tab === 'preview' ? 'hidden lg:block' : ''} w-full resize-y border-0 bg-white p-4 font-mono text-[0.85rem] leading-relaxed text-slate-900 focus:outline-none lg:border-r lg:border-slate-200`}
          />
          <div className={`${tab === 'write' ? 'hidden lg:block' : ''} max-h-[38rem] min-h-40 overflow-y-auto bg-white p-4`}>
            <p className="mb-2 text-[0.65rem] font-semibold tracking-wider text-slate-400 uppercase">Live preview</p>
            {value.trim() ? <Markdown className="prose-physics prose-sm">{value}</Markdown> : <p className="text-sm text-slate-400">Start typing to see how it will look.</p>}
          </div>
        </div>
      </div>
      <p className="hint">{hint ?? 'Use the buttons above. For formulas, write LaTeX between $ signs, e.g. $h\\nu = \\phi + eV_0$.'}</p>
    </div>
  );
}
