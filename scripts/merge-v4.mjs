// One-off: merges scripts/content-v4.mjs into src/data/seed.json. Safe to re-run.
import fs from 'node:fs';
import { TOPICS, EXISTING_NOTE_TOPICS, PAPERS, OLD_IS_GOLD, TIMETABLE, POSTS } from './content-v4.mjs';

const file = new URL('../src/data/seed.json', import.meta.url);
const seed = JSON.parse(fs.readFileSync(file, 'utf8'));
const slugify = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Course syllabus (chapter -> first course that has it), read from the TS file without a TS compiler.
const coursesSrc = fs.readFileSync(new URL('../src/data/courses.ts', import.meta.url), 'utf8');
const order = ['neb-11', 'neb-12', 'a-level', 'ctevt', 'technical'];
const blocks = coursesSrc.split(/\{ id: '/).slice(1);
const courseFor = (names) => {
  for (const id of order) {
    const b = blocks.find((x) => x.startsWith(id + "'"));
    if (names.some((n) => b.includes(`'${n.replace(/'/g, "\\'")}'`))) return id;
  }
  return 'neb-12';
};
const gradeOf = (c) => (c === 'neb-11' ? 11 : 12);

// Existing notes and questions belong to NEB Grade 12.
for (const n of seed.notes) { n.course ??= n.grade === 11 ? 'neb-11' : 'neb-12'; n.topics ??= EXISTING_NOTE_TOPICS[n.slug] ?? []; }
for (const q of seed.questions) q.course ??= q.grade === 11 ? 'neb-11' : 'neb-12';
for (const t of seed.mock_tests) { t.course ??= 'neb-12'; t.sections ??= []; }

// Topic lessons -> notes + MCQs
const noteSlugs = {};
let i = 0;
for (const [key, T] of Object.entries(TOPICS)) {
  const slug = slugify(T.title);
  noteSlugs[key] = slug;
  const course = courseFor(T.names);
  const body = [
    ...T.points.map((p) => `- ${p}`),
    '',
    ...(T.eq.length ? ['## Key formulas', '', ...T.eq.map(([n, l]) => `**${n}**\n\n$$${l}$$\n`)] : []),
    ...(T.lab ? [`> **Try it yourself:** open the [${T.title.toLowerCase()} experiment in the V-Lab](/lab/${T.lab}) and change the values.`] : []),
  ].join('\n');
  const note = { slug, title: T.title, nepali_title: '', grade: gradeOf(course), unit: T.unit, summary: T.points[0].replace(/\$/g, ''),
    body, formulas: T.eq.map(([name, latex]) => ({ name, latex })), pdf_url: null, status: 'published', sort_order: 100 + i++, course, topics: T.names, lab: T.lab };
  const at = seed.notes.findIndex((n) => n.slug === slug);
  at >= 0 ? (seed.notes[at] = note) : seed.notes.push(note);
  T.mcq.forEach(([question, options, correct, why], k) => {
    const seed_key = `topic:${key}:${k}`;
    const row = { seed_key, note_slug: slug, type: 'MCQ', marks: 1, title: '', question, options, correct_index: correct, solution: why,
      status: 'published', sort_order: 100 + k, grade: gradeOf(course), in_practice: true, course };
    const j = seed.questions.findIndex((q) => q.seed_key === seed_key);
    j >= 0 ? (seed.questions[j] = { ...seed.questions[j], ...row }) : seed.questions.push({ id: 1000 + seed.questions.length, ...row });
  });
}

// Exam-format mock tests
let order2 = 10;
for (const [pid, P] of Object.entries(PAPERS)) {
  const slug = `${pid}-mock-test`.replace('cie-p1-mock-test', 'as-physics-paper-1-sample');
  const links = [];
  P.sections.forEach((s, si) => s.q.forEach((item, k) => {
    const seed_key = `paper:${pid}:${si}:${k}`;
    let row;
    if (s.type === 'mcq') {
      row = { type: 'MCQ', marks: s.each, question: item[0], options: item[1], correct_index: item[2], solution: '' };
    } else {
      const parts = item;
      const question = parts.length === 1 ? parts[0][0] : parts.map(([t, m], n) => `**${'abc'[n]})** ${t} **[${m}]**`).join('\n\n');
      row = { type: s.each <= 5 ? 'Short' : 'Long', marks: parts.reduce((a, p) => a + p[1], 0), question, options: [], correct_index: null, solution: '' };
    }
    const full = { seed_key, note_slug: null, title: '', status: 'published', sort_order: k, grade: gradeOf(P.course), in_practice: false, course: P.course, ...row };
    const j = seed.questions.findIndex((q) => q.seed_key === seed_key);
    j >= 0 ? (seed.questions[j] = { ...seed.questions[j], ...full }) : seed.questions.push({ id: 1000 + seed.questions.length, ...full });
    links.push({ seed_key, section: si, position: k + 1 });
  }));
  const full = P.sections.reduce((a, s) => a + (s.pick ? s.pick : s.q.length) * s.each, 0);
  const test = { slug, title: P.title, description: P.description ?? `${full} marks in ${P.minutes / 60} hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.`,
    grade: gradeOf(P.course), duration_minutes: P.minutes, negative_mark: 0, is_free: true, sort_order: order2++, course: P.course,
    sections: P.sections.map((s) => ({ name: s.name, sub: s.sub, ...(s.pick ? { pick: s.pick } : {}) })), links, question_types: [...new Set(P.sections.map((s) => s.type))] };
  const at = seed.mock_tests.findIndex((t) => t.slug === slug);
  at >= 0 ? (seed.mock_tests[at] = test) : seed.mock_tests.push(test);
}

seed.solved = OLD_IS_GOLD.map((g, k) => ({ seed_key: g.key, course: g.course, year: g.year, label: g.label, marks: g.marks, question: g.q,
  steps: g.steps, answer: g.answer, image_url: '', youtube_url: '', note_slug: noteSlugs[g.note] ?? null, status: 'published', sort_order: k }));
seed.live_classes = TIMETABLE.map(([day, start_time, course, topic], k) => ({ id: k + 1, day, start_time, minutes: 60, course, topic, status: 'published' }));

for (const p of POSTS) if (!seed.posts.some((x) => x.slug === p.slug)) seed.posts.push({ ...p, cover_url: null, status: 'published' });

seed.settings.motto ??= 'Physics for All';
seed.settings.hero_title = 'Physics makes sense when you see it move.';
seed.settings.hero_subtitle = 'Notes, video lessons, live classes, mock tests and virtual experiments for NEB Grade 11 & 12, AS & A Level, CTEVT and technical students — every test set in your own exam’s format.';
seed.settings.tagline = 'NEB, A Level & CTEVT Physics, made clear';
seed.settings.booking_times ??= 'Morning: 7:30 AM, 8:30 AM, 9:30 AM\nEvening: 4:00 PM, 6:00 PM, 8:00 PM';

fs.writeFileSync(file, JSON.stringify(seed, null, 2) + '\n');
console.log('notes', seed.notes.length, 'questions', seed.questions.length, 'tests', seed.mock_tests.length, 'solved', seed.solved.length, 'live', seed.live_classes.length, 'posts', seed.posts.length);
