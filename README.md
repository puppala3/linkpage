# Linkpage: link-in-bio app

People sign up, claim `yoursite.com/username`, add their links, pick a theme, and see how many clicks each link gets.

Built with **Next.js** (the website) and **Supabase** (accounts, database, photo storage). Both are free to start.

## What's included

| Page | What it does |
|---|---|
| `/` | Landing page with a sign-up button |
| `/login` | Sign up / log in with email and password |
| `/dashboard` | Editor: username, photo, name, bio, links (add, reorder, delete), theme, button shape, click counts, live phone preview |
| `/username` | The public bio page anyone can visit |
| `/go/<link-id>` | Counts the click, then sends the visitor to the link |

Security rules in the database mean users can only edit their own page, and nobody can fake their click counts.

---

## Launch it: step by step

### 1. Install the tools (one time)
- Install **Node.js** (the "LTS" version) from nodejs.org.
- Create free accounts at **supabase.com**, **github.com** and **vercel.com**.

### 2. Create the database
1. In Supabase, click **New project**. Pick a name and a strong database password, then wait about a minute.
2. Open **SQL Editor → New query**, paste everything in `supabase/schema.sql`, and click **Run**. You should see "Success".
3. Go to **Project Settings → API** and copy the **Project URL** and the **anon public** key.

### 3. Run it on your computer
In a terminal, inside this folder:
```bash
cp .env.example .env.local     # then paste your URL and anon key into .env.local
npm install
npm run dev
```
Open http://localhost:3000, sign up, confirm the email, and build your first page.

> Tip: to skip email confirmation while testing, go to Supabase **Authentication → Providers → Email** and turn off "Confirm email". Turn it back on before launch.

### 4. Put it online
1. Upload this folder to a new **GitHub** repository (GitHub Desktop is the easiest way).
2. In **Vercel**, click **Add New → Project**, import that repository, and add the three variables from `.env.local` (set `NEXT_PUBLIC_SITE_URL` to your Vercel address, e.g. `https://linkpage.vercel.app`). Click **Deploy**.
3. In Supabase **Authentication → URL Configuration**, set **Site URL** to your Vercel address and add `https://YOUR-ADDRESS/auth/callback` under **Redirect URLs**.

### 5. Use your own domain (optional, ~$10/year)
Buy a short domain (Namecheap, Cloudflare, Porkbun), add it in Vercel **Settings → Domains**, then update the URLs from step 4.3 and `NEXT_PUBLIC_SITE_URL`.

---

## Rename it
"Linkpage" is a placeholder. Search the project for `Linkpage` and replace it with your brand (it's in `app/layout.tsx`, `app/page.tsx`, `app/login/page.tsx`, `app/dashboard/Editor.tsx` and `components/BioPage.tsx`).

## Next features to build
1. **Pro plan with Stripe** (e.g. $6/month): remove the "Made with" badge, extra themes, clicks-over-time charts (the `link_clicks` table already records every click with a timestamp).
2. **Social icons row** (Instagram, TikTok, YouTube) under the bio.
3. **A niche:** themes and landing copy aimed at one group, e.g. musicians, barbers or realtors.
