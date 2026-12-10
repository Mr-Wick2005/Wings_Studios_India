# Wings Studios India â€” Beginner-Friendly Supabase Setup Guide

This guide walks you step-by-step through setting up your Supabase backend from scratchâ€”tables, Row Level Security (RLS), the `site-media` image bucket, initial sample data, locking down public sign-ups, creating your single admin account, and wiring up `.env.local`.

> **Security Rule:** Never save your database password, admin login password, `SUPABASE_SERVICE_ROLE_KEY`, or `RESEND_API_KEY` inside any tracked project file or commit them to Git. `.env.local` is ignored by `.gitignore` and stays strictly on your machine.

---

## Step 1 â€” Create or Open Your Supabase Project

1. Sign in at **https://supabase.com/dashboard**.
2. Click **New project** (or select your existing Wings Studios India project).
   - **Name:** `Wings Studios India`
   - **Database Password:** Generate a strong password and save it only in your password manager (you do **not** need this database password in `.env.local`).
   - **Region:** Choose **`ap-south-1` (Mumbai)** for lowest latency in India.
3. Wait ~60 seconds for the project status badge to show **Active / Healthy**.

---

## Step 2 â€” Run the Database Migration (`001_init.sql`)

This creates all 11 tables (`admin_users`, `site_settings`, `site_content`, `categories`, `projects`, `project_media`, `services`, `team_members`, `process_steps`, `showreel`, `enquiries`), the `is_admin()` security function, Row Level Security on every table, and the `site-media` image storage bucket (5 MB limit, images only).

1. In the left sidebar of your Supabase Dashboard, click **SQL Editor**.
2. Click **+ New query**.
3. Open [`supabase/migrations/001_init.sql`](../supabase/migrations/001_init.sql) on your computer, select all (`Ctrl + A`), copy (`Ctrl + C`), and paste it into the Supabase SQL Editor.
4. Click **Run** (or press `Ctrl + Enter`).
5. Confirm the bottom panel says **`Success. No rows returned`**.

---

## Step 3 â€” Load the Initial Studio Sample Data (`seed.sql`)

This loads the same Wings Studios India settings, page copy, categories, projects, services, process steps, showreel, and team members used in `src/lib/content/seed.ts`.

1. Still inside **SQL Editor**, click **+ New query**.
2. Open [`supabase/seed.sql`](../supabase/seed.sql), copy the entire file, and paste it into the editor.
3. Click **Run**.
4. Confirm **`Success. No rows returned`**.
5. *(Optional check)* Click **Table Editor** in the left sidebarâ€”you will see your tables populated and every table displaying an **RLS enabled** lock icon.

---

## Step 4 â€” Disable Public Sign-Ups (Critical Security Step)

Because `/admin` is strictly for a **single studio administrator**, nobody on the internet should ever be able to register an account.

1. In the left sidebar, click **Authentication**.
2. Click **Sign In / Providers** (or **Attack Protection / User Signups**, depending on your dashboard layout version).
3. Under **User Signups**, find **Allow new users to sign up** and toggle it **OFF**.
4. Scroll down and click **Save changes**.

---

## Step 5 â€” Create Your Single Admin User

Even with public sign-ups disabled, you can create your own admin account directly from the dashboard:

1. In the left sidebar, go to **Authentication â†’ Users**.
2. Click **Add user** (top-right button) â†’ choose **Create new user**.
3. Fill in:
   - **Email:** Your studio admin email (for example, `info@wingsstudiosindia.net`).
   - **Password:** Generate a strong 16+ character password in your password manager. **Never paste this password into any file in the repo.**
   - **Auto Confirm User:** Make sure this checkbox is **CHECKED**.
4. Click **Create user**.
5. In the Users table, find your newly created row and click the **Copy** icon next to **User UID** (it looks like `a1b2c3d4-e5f6-7890-abcd-ef1234567890`).

---

## Step 6 â€” Grant Admin Rights in `admin_users`

Creating an Auth user lets you sign in, **but** `is_admin()` only returns `true` for the single user listed in `public.admin_users` (which enforces a database-level 1-row maximum via `singleton_guard`).

1. Open **SQL Editor â†’ + New query**.
2. Paste the query below, replacing `<PASTE-YOUR-USER-UID>` and `<YOUR-ADMIN-EMAIL>` with your values from Step 5:

```sql
insert into public.admin_users (user_id, email)
values (
  '<PASTE-YOUR-USER-UID>',
  '<YOUR-ADMIN-EMAIL>'
);
```

3. Click **Run**.
4. Verify it worked by running:

```sql
select user_id, email, created_at from public.admin_users;
```

You should see **1 row** containing your UID and email.

---

## Step 7 â€” Find Your API Keys & Create `.env.local`

1. In the left sidebar of Supabase, click **Project Settings** (the gear icon at the bottom) â†’ **Data API** (or **API**):
   - Copy **Project URL** (`https://<project-ref>.supabase.co`).
2. Click **Project Settings â†’ API Keys** (or scroll to **Project API keys** on the API page):
   - Copy the **`anon` `public`** key (or **Publishable key**).
   - If you also plan to deploy server-side Edge Functions later, note where the **`service_role` `secret`** key livesâ€”keep it revealed only when copying into server secrets, and **never** expose it under a `VITE_` variable.
3. In your local project root (`d:\All Projects\Wings_Studios_India`), copy `.env.example` to `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

4. Open `.env.local` and paste your values:

```dotenv
VITE_SUPABASE_URL=https://your-actual-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...

# Server-only keys (used later by Edge Functions â€” NEVER prefix with VITE_)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-if-needed-for-server
RESEND_API_KEY=re_your_resend_key_when_ready

CONTACT_TO_EMAIL=info@wingsstudiosindia.net
ADMIN_EMAIL=your-admin-email@wingsstudiosindia.net
```

---

## Step 8 â€” Restart the Dev Server & Verify

1. Stop any running dev server (`Ctrl + C`) and start it fresh so Vite reads `.env.local`:

```powershell
npm run dev
```

2. Open `http://localhost:3000`:
   - All pages (`/`, `/work`, `/work/lankasur`, `/services`, `/about`, `/process`, `/contact`) now fetch live published rows from Supabase!
   - Submit a test brief on `http://localhost:3000/contact` and verify the new row appears in Supabase Dashboard under **Table Editor â†’ `enquiries`** (while remaining completely unreadable to unauthenticated browser clients).
   - Check **Storage â†’ Buckets** in Supabase Dashboard to confirm the **`site-media`** bucket is present (`Public`, `5 MB` limit, image MIME types only).
