# Perth Hiking Gear Pool — website

One real website with a link anyone can open: members create an account,
admin approves them, they send booking requests in the app (max 7 days),
admin approves/declines, approved bookings show on the calendar.
Members only ever see their own requests.

You need two free accounts: **Supabase** (login + database) and
**Vercel** (puts the site on the internet). About 15 minutes total.
You do not need to install anything on your computer.

## Step 1 — Create the database (Supabase)

1. Go to https://supabase.com and sign up (free).
2. Click **New project**. Name it `perth-gear-pool`, pick a database
   password (save it somewhere), region **Sydney**, click Create.
   Wait ~2 minutes for it to set up.
3. In the left menu click **SQL Editor**, then **New query**.
4. Open the file `supabase/schema.sql` from this folder, copy ALL of it,
   paste it into the editor, click **Run**. You should see "Success".
5. In the left menu click **Project Settings** (gear icon) → **API**.
   Keep this page open — you need two values in Step 3:
   - **Project URL**
   - **anon public** key
6. Optional but recommended: **Authentication → Providers → Email** —
   leave "Confirm email" ON so people verify their email.

## Step 2 — Put this code on GitHub

Vercel deploys from GitHub, so the code needs to live there.

1. Go to https://github.com and sign up (free).
2. Click **New repository**, name it `perth-gear-pool-app`, keep it
   **Private**, click Create.
3. On the empty repo page click **uploading an existing file**, drag in
   everything inside this folder (all files and folders), click
   **Commit changes**.

## Step 3 — Put the site online (Vercel)

1. Go to https://vercel.com and sign up with **Continue with GitHub**.
2. Click **Add New → Project**, find `perth-gear-pool-app`, click **Import**.
3. Before clicking Deploy, open **Environment Variables** and add these two
   (values from Step 1.5):
   - `NEXT_PUBLIC_SUPABASE_URL` = your Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your anon public key
4. Click **Deploy**. After a minute you get your link, like
   `perth-gear-pool-app.vercel.app`. That link goes in the Instagram bio.

## Step 4 — Make yourself admin

1. Open your new site, click **Create account**, sign up with your email.
   Confirm the email Supabase sends you, then log in.
2. Go back to Supabase → **SQL Editor** → New query, paste this with
   YOUR email swapped in, and Run:

   ```sql
   update public.profiles set role='admin', approved=true
     where id = (select id from auth.users where email='you@example.com');
   ```

3. Refresh the site. You now have an **Admin** tab. Done.

## Day to day

- New member signs up → they appear in **Admin → New accounts waiting** →
  click Approve. Until then they can't send requests.
- Booking request comes in → **Admin → Booking requests** → Approve or
  Decline. Approved ones appear on the Calendar for everyone.
- Members see only their own requests and can cancel a pending one.

## Changing things later

- Gear names/photos/descriptions: edit `lib/gear.ts` (photos live in
  `public/gear/`), then re-upload the changed files to GitHub — Vercel
  redeploys automatically.
- Wording on pages: edit the files in `app/`.

## Run it on your own computer (optional, for testing)

```bash
cp .env.example .env.local   # fill in your two Supabase values
npm install
npm run dev                  # open http://localhost:3000
```

## How it works under the hood

Next.js (App Router, TypeScript) + Supabase Auth/Postgres. Security is
enforced in the database with row-level security (`supabase/schema.sql`):
members can only read/create their own requests, only approved members
can request, only admin can approve members or decide requests, and the
7-day max is a database check as well as a form check.
