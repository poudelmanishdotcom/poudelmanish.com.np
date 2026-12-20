// Builds supabase/seed.sql (and supabase/setup-all.sql) from src/data/seed.json.
// Usage: npm run seed:sql
import fs from 'node:fs';

const seed = JSON.parse(fs.readFileSync(new URL('../src/data/seed.json', import.meta.url), 'utf8'));
const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => `${q(JSON.stringify(v))}::jsonb`;
const arr = (a) => `array[${(a ?? []).map(q).join(',')}]::text[]`;

let sql = '-- Starter content. Run AFTER schema.sql (SQL Editor -> paste -> Run).\n-- Safe to run more than once: nothing you added or edited is overwritten.\n\n';

for (const n of seed.notes) {
  sql += `insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values (${q(n.slug)},${q(n.title)},${q(n.nepali_title)},${n.grade},${q(n.unit)},${q(n.summary)},${q(n.body)},${j(n.formulas)},${q(n.pdf_url)},${q(n.status)},${n.sort_order},${q(n.course)},${arr(n.topics)},${q(n.lab ?? '')})
on conflict (slug) do nothing;
update public.notes set topics = ${arr(n.topics)} where slug = ${q(n.slug)} and topics = '{}';\n\n`;
}

// Original questions (no seed key): only into an empty table.
sql += 'do $seed$ begin if (select count(*) from public.questions where seed_key is null) = 0 then\n';
for (const x of seed.questions.filter((x) => !x.seed_key)) {
  sql += `insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values (${q(x.note_slug)},${q(x.type)},${x.marks},${q(x.title)},${q(x.question)},${j(x.options)},${x.correct_index ?? 'null'},${q(x.solution)},${q(x.status)},${x.sort_order},${x.grade ?? 12},${x.in_practice === false ? 'false' : 'true'},${q(x.course)});\n`;
}
sql += 'end if; end $seed$;\n\n';

// Newer questions carry a seed key, so re-running adds only the missing ones.
for (const x of seed.questions.filter((x) => x.seed_key)) {
  sql += `insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values (${q(x.seed_key)},${q(x.note_slug)},${q(x.type)},${x.marks},${q(x.title)},${q(x.question)},${j(x.options)},${x.correct_index ?? 'null'},${q(x.solution)},${q(x.status)},${x.sort_order},${x.grade ?? 12},${x.in_practice === false ? 'false' : 'true'},${q(x.course)})
on conflict (seed_key) do nothing;\n`;
}
sql += '\n';

for (const p of seed.posts) {
  sql += `insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values (${q(p.slug)},${q(p.title)},${q(p.excerpt)},${q(p.body)},${q(p.cover_url)},${q(p.status)},${q(p.published_at)})
on conflict (slug) do nothing;\n\n`;
}

sql += 'do $plans$ begin if (select count(*) from public.plans) = 0 then\n';
for (const p of seed.plans ?? []) {
  sql += `insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values (${q(p.kind)},${q(p.title)},${q(p.description)},${p.price_npr},${q(p.price_label)},${j(p.features)},${p.premium_days},${p.highlight},'published',${p.sort_order});\n`;
}
sql += 'end if; end $plans$;\n\n';

for (const t of seed.mock_tests ?? []) {
  sql += `insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values (${q(t.slug)},${q(t.title)},${q(t.description)},${t.grade},${t.duration_minutes},${t.negative_mark},${t.is_free},'published',${t.sort_order},${q(t.course)},${j(t.sections ?? [])})
on conflict (slug) do nothing;\n`;
  if (t.links?.length) {
    // Link this test's own questions, only while the test has none (so your edits are kept).
    sql += `insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ${t.links.map((l) => `(${q(l.seed_key)},${l.section},${l.position})`).join(',')}) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = ${q(t.slug)} and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;\n\n`;
  } else {
    sql += `insert into public.mock_test_questions (test_id, question_id, position)
select t.id, x.id, x.sort_order from public.mock_tests t, public.questions x
where t.slug = ${q(t.slug)} and x.type = 'MCQ' and x.seed_key is null
  and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;\n\n`;
  }
}

for (const s of seed.solved ?? []) {
  sql += `insert into public.solved_questions (seed_key,course,year,label,marks,question,steps,answer,image_url,youtube_url,note_slug,status,sort_order)
values (${q(s.seed_key)},${q(s.course)},${q(s.year)},${q(s.label)},${s.marks},${q(s.question)},${j(s.steps)},${q(s.answer)},'','',${q(s.note_slug)},'published',${s.sort_order})
on conflict (seed_key) do nothing;\n`;
}

sql += '\ndo $live$ begin if (select count(*) from public.live_classes) = 0 then\n';
for (const c of seed.live_classes ?? []) sql += `insert into public.live_classes (day,start_time,minutes,course,topic) values (${c.day},${q(c.start_time)},${c.minutes},${q(c.course)},${q(c.topic)});\n`;
sql += 'end if; end $live$;\n\n';

sql += `insert into public.settings (id, value) values (1, ${j(seed.settings)}) on conflict (id) do nothing;\n`;
// Add new setting keys to an existing settings row without touching values you have set.
sql += `update public.settings set value = ${j(seed.settings)} || value where id = 1;\n`;

fs.writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql);
const schema = fs.readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
fs.writeFileSync(new URL('../supabase/setup-all.sql', import.meta.url),
  '-- ONE-STEP SETUP: tables + security rules + starting content. Safe to run more than once.\n\n' + schema + '\n-- ===================== STARTING CONTENT =====================\n' + sql);
console.log('Wrote supabase/seed.sql and supabase/setup-all.sql');

// The same thing in 3 smaller files, for when one big file is hard to open or copy (e.g. on a phone).
const cut = sql.indexOf('do $seed$ begin if (select count(*) from public.questions where seed_key is null)');
const parts = [
  ['step-1-tables.sql', 'STEP 1 of 3: tables and security rules. Run this first.', schema],
  ['step-2-notes.sql', 'STEP 2 of 3: chapter notes. Run after step 1.', sql.slice(0, cut)],
  ['step-3-questions-and-more.sql', 'STEP 3 of 3: questions, tests, solved questions, timetable and settings. Run after step 2.', sql.slice(cut)],
];
fs.mkdirSync(new URL('../supabase/in-3-steps/', import.meta.url), { recursive: true });
for (const [name, title, body] of parts)
  fs.writeFileSync(new URL(`../supabase/in-3-steps/${name}`, import.meta.url), `-- ${title} Safe to run more than once.\n\n${body}`);
console.log('Wrote supabase/in-3-steps/ (3 files)');
