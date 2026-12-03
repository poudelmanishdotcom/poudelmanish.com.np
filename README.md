# Manish Poudel Physics — website v2

NEB Class 12 physics notes, practice questions, simulations and a simple admin panel.

- **Website**: Next.js on Vercel, white & royal-navy design with gold accents, fast and mobile-friendly.
- **Admin panel** at `/admin`: add notes, questions, blog posts and PDFs with simple forms. No code needed.
- **Database & files**: Supabase (free tier is enough).

Until Supabase is connected the site runs in **demo mode** using the built-in content in `src/data/seed.json`,
so you can deploy first and connect the database later.

---

## 1. Put the code on GitHub and Vercel (replaces the old site)

1. Create a GitHub repository (or use your existing one) and upload this folder.
   **Remove the old files** (`admin/`, `api/`, `resources.php`, the old `assets/`). Those PHP files were being
   shown publicly as plain text on Vercel, so they must not stay in the repository.
2. In Vercel → your project → **Settings → General**: Framework Preset = **Next.js**, Root Directory = this folder.
3. Deploy. Your domain `poudelmanish.com.np` keeps working.

> If any database password was ever inside the old `api/lib/bootstrap.php`, change that password now:
> the file may have been publicly downloadable.

## 2. Connect the database (one time, ~10 minutes)

1. **Create a project** at [supabase.com](https://supabase.com) → New project (region: Mumbai or Singapore).
2. **Create the tables**: Supabase → **SQL Editor** → New query → paste `supabase/schema.sql`.
   On the line `insert into public.admins (email) values ('your-email@example.com')` put **your email**. Click **Run**.
3. **Load your existing content**: new query → paste `supabase/seed.sql` → **Run**.
4. **Create your login**: **Authentication → Users → Add user → Create new user**. Use the same email, a strong
   password, and tick **Auto Confirm User**.
5. **Block strangers from signing up**: **Authentication → Sign In / Providers** → turn off **Allow new users to sign up**.
6. **Add the keys to Vercel**: Supabase → **Project Settings → API**. In Vercel → **Settings → Environment Variables** add:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key |
   | `NEXT_PUBLIC_SITE_URL` | `https://poudelmanish.com.np` |

7. **Redeploy** (Vercel → Deployments → ⋯ → Redeploy). Open `https://poudelmanish.com.np/admin` and log in.

## 3. Using the admin panel

| I want to… | Go to |
|---|---|
| Add or edit a chapter note | **Notes → Add a note** |
| Add a quiz MCQ or a long/short/numerical question | **Questions → Add a question** |
| Write a study tip / announcement post | **Blog → Write a post** |
| Upload a PDF for students | **PDF downloads** (or attach it inside a note) |
| Read and reply to student questions | **Student questions** (reply by WhatsApp, call or email in one click) |
| Change headline, About text, phone, WhatsApp button, announcement bar | **Website settings** |

- **Save draft** keeps it hidden. **Publish** makes it live immediately.
- **Formulas**: use the Σ buttons in the editor, or type LaTeX between `$…$` (in a line) or `$$…$$` (own line).
  Example: `$h\nu = \phi + eV_0$`. The live preview shows exactly how students will see it.
- **Images**: click **Image** in the editor toolbar to upload a diagram.
- Forgot your password? Supabase → Authentication → Users → ⋯ → Send password recovery, or set a new one there.

## 4. Run on your computer (optional)

```bash
npm install
cp .env.example .env.local   # fill in the keys, or leave empty for demo mode
npm run dev                  # http://localhost:3000
```

If you edit `src/data/seed.json`, run `npm run seed:sql` to regenerate `supabase/seed.sql`.

## Project map

```
src/app/(site)/      public pages: home, notes, practice, lab, formulas, downloads, blog, about
src/app/admin/       admin panel (login protected)
src/components/      UI pieces; lab/ = simulations; admin/ = editor, uploads, forms
src/lib/content.ts   where the website reads content (Supabase, or demo content)
src/lib/actions/     saving forms (admin) and the student question box
supabase/            schema.sql (tables + security) and seed.sql (your current content)
```

Security: visitors can only read **published** content and send questions. Only emails listed in the `admins`
table can see drafts and the inbox or change anything. That is enforced by the database itself (Row Level Security).
