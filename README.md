# Manish Poudel Physics — website v4

Physics for NEB Grade 11 & 12, AS & A Level, CTEVT and the Technical stream: courses with the full syllabus,
notes, video lessons, a V-Lab with 10 experiments, practice questions, MCQ tests and full exam papers with
written answers, Old is Gold solved questions, a live class timetable and one-to-one sessions, with a simple
admin panel.

**Updating from v3?** Open Supabase → SQL Editor, paste all of `supabase/setup-all.sql` and click **Run**.
It is safe to run again: it adds the new tables and content and keeps everything you already changed.

- **Website**: Next.js on Vercel. White background, bright blue and orange design, mobile-friendly.
- **Students**: free sign-up, progress tracking, bookmarks, saved practice answers, mock-test results and rank,
  class bookings, and premium access to locked videos and tests.
- **Admin panel** at `/admin`: manage everything with simple forms. No code needed.
- **Database, logins & files**: Supabase (the free tier is enough to start).

Until Supabase is connected the site runs in **demo mode** with the built-in content in `src/data/seed.json`.
Demo mode has no logins, so accounts, bookings and saved results only work after step 2.

---

## 1. Put the code on Vercel (replaces the old site)

1. Use this repository in Vercel. **Remove the old files** from any old repository (`admin/`, `api/`,
   `resources.php`, the old `assets/`). Those PHP files were being shown publicly as plain text.
2. Vercel → your project → **Settings → General**: Framework Preset = **Next.js**.
3. Deploy. Your domain `poudelmanish.com.np` keeps working.

> If a database password was ever inside the old `api/lib/bootstrap.php`, change that password now.

## 2. Connect the database (one time, ~15 minutes)

1. **Create a project** at [supabase.com](https://supabase.com) → New project (region: Mumbai or Singapore).
2. **Create the tables and content in one go**: Supabase → **SQL Editor** → New query → paste all of
   `supabase/setup-all.sql` → **Run** (if Supabase warns about a “destructive operation”, confirm: it only replaces
   security rules). That is the same as running `schema.sql` and then `seed.sql`.

   Or step by step: paste all of `supabase/schema.sql`.
   Your admin email (`poudelmanish062@gmail.com`) is already set on the `insert into public.admins` line. Click **Run**.
   (The file is safe to run again later, e.g. after an update.)
3. **Load the starting content**: new query → paste `supabase/seed.sql` → **Run**.
   This adds the notes, questions, a sample mock test and three sample classes. **The class prices are
   placeholders**: change them in the admin panel under **Classes & prices**.
4. **Create your admin login**: **Authentication → Users → Add user → Create new user**. Use `poudelmanish062@gmail.com`,
   a strong password, and tick **Auto Confirm User**.
5. **Student sign-up settings** (Authentication):
   - **Sign In / Providers → Email**: keep **Allow new users to sign up** ON. The admin panel stays safe because
     only emails in the `admins` table can open it.
   - **URL Configuration**: Site URL = `https://poudelmanish.com.np`; add `https://poudelmanish.com.np/auth/callback`
     to **Redirect URLs**.
   - **Email confirmation**: Supabase's built-in email only sends a few emails per hour. Either turn off
     **Confirm email** (students can log in straight away), or set up your own SMTP under
     **Project Settings → Authentication → SMTP** (e.g. Brevo or Resend, both have free plans).
6. **Add the keys to Vercel**: Supabase → **Project Settings → API**. In Vercel → **Settings → Environment Variables** add:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key |
   | `NEXT_PUBLIC_SITE_URL` | `https://poudelmanish.com.np` |

7. **Redeploy** (Vercel → Deployments → ⋯ → Redeploy). Open `https://poudelmanish.com.np/admin` and log in.
8. In **Website settings** add your **photo** (shown on the home page), your eSewa / Khalti IDs, bank details
   and payment **QR code**: students see these when they pay for a class.

## 3. Using the admin panel

| I want to… | Go to |
|---|---|
| Check a student's payment and confirm their class | **Bookings & payments → Check payment**: open the screenshot, set status to **Confirmed**, add the class time and Zoom/Meet link |
| Give premium to someone who paid in cash | **Students** → **+30 days** |
| Change class prices or add a new course | **Classes & prices** |
| Add a video lesson | Upload to YouTube (use **Unlisted** for premium videos) → **Videos → Add a video** |
| Create a mock test | Add MCQs in **Questions**, then **Mock tests → Create a test** and pick the questions |
| Set a full exam paper (Group A, B, C) | **Mock tests → Create a test → Add a group** for each part; use *Attempt any* for choice questions, then add MCQs and written questions to each group |
| Mark students' written answers | **Mark answers** (a badge shows how many are waiting). Give marks per question and a comment; the student sees them in their result |
| Change the weekly live classes or the Zoom/Meet link | **Live class timetable** |
| Add a solved past question | **Old is Gold → Add a solved question** (typed steps, a photo of your handwriting and/or a video) |
| Put a note on a course's chapter page | Open the note → **Syllabus chapters this note covers** → tick the chapters (any course) |
| Add or edit a chapter note | **Notes → Add a note** |
| Write a study tip / announcement | **Blog** |
| Upload a PDF | **PDF downloads** (or attach it inside a note) |
| Answer student questions | **Student questions** (reply by WhatsApp, call or email in one click) |
| Change headline, motto, photo, phone, booking times, payment details | **Website settings** |

How a booking works: student picks a class → pays by eSewa / Khalti / bank and uploads a screenshot → you see a
badge on **Bookings & payments** → you confirm. Confirming a plan that includes premium days unlocks premium
videos and tests for that student automatically.

- **Save draft** keeps something hidden. **Publish** makes it live immediately.
- **Mock-test secrecy**: untick *Show in the public Practice page* on a question to keep it only for tests.
  Answers are never sent to the browser before a test is submitted, and marks are calculated by the database.
- **Formulas**: type LaTeX between `$…$` or `$$…$$`, e.g. `$h\nu = \phi + eV_0$`. The preview shows the result.

## 4. Run on your computer (optional)

```bash
npm install
cp .env.example .env.local   # fill in the keys, or leave empty for demo mode
npm run dev                  # http://localhost:3000
```

If you edit `src/data/seed.json`, run `npm run seed:sql` to regenerate `supabase/seed.sql`.

## Project map

```
src/app/(site)/      public pages: home, notes, videos, practice, mock-tests, classes, book, account, login…
src/app/admin/       admin panel (login protected)
src/components/      UI pieces; mock/ = test runner; lab/ = simulations; admin/ = forms
src/lib/content.ts   where the website reads content (Supabase, or demo content)
src/lib/actions/     form handlers: admin, student, public
supabase/            schema.sql (tables + security rules) and seed.sql (starting content)
```

Security is enforced by the database itself (Row Level Security): visitors only read published content; each
student sees only their own progress, results, bookings and payment screenshots; students cannot give themselves
premium, change a price or confirm their own booking; only emails in the `admins` table can change content.
