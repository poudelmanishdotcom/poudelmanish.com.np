// Builds supabase/seed.sql from src/data/seed.json.
// Usage: npm run seed:sql
import fs from 'node:fs';

const seed = JSON.parse(fs.readFileSync(new URL('../src/data/seed.json', import.meta.url), 'utf8'));
const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => `${q(JSON.stringify(v))}::jsonb`;

let sql = '-- Starter content. Run AFTER schema.sql (SQL Editor -> paste -> Run).\n-- Safe to run more than once.\n\n';

for (const n of seed.notes) {
  sql += `insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
values (${q(n.slug)},${q(n.title)},${q(n.nepali_title)},${n.grade},${q(n.unit)},${q(n.summary)},${q(n.body)},${j(n.formulas)},${q(n.pdf_url)},${q(n.status)},${n.sort_order})
on conflict (slug) do nothing;\n\n`;
}

sql += 'do $seed$ begin if (select count(*) from public.questions) = 0 then\n';
for (const x of seed.questions) {
  sql += `insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order)
values (${q(x.note_slug)},${q(x.type)},${x.marks},${q(x.title)},${q(x.question)},${j(x.options)},${x.correct_index ?? 'null'},${q(x.solution)},${q(x.status)},${x.sort_order});\n`;
}
sql += 'end if; end $seed$;\n\n';

for (const p of seed.posts) {
  sql += `insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values (${q(p.slug)},${q(p.title)},${q(p.excerpt)},${q(p.body)},${q(p.cover_url)},${q(p.status)},${q(p.published_at)})
on conflict (slug) do nothing;\n\n`;
}

sql += `insert into public.settings (id, value) values (1, ${j(seed.settings)}) on conflict (id) do nothing;\n`;

fs.writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql);
console.log('Wrote supabase/seed.sql');
