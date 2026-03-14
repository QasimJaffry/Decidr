# Supabase setup guide for Decidr

This guide walks you through setting up Supabase from scratch so your Decidr app can use authentication and the database.

---

## Part 1: Create a Supabase account and project

### 1.1 Sign up

1. Go to **[supabase.com](https://supabase.com)** and click **Start your project**.
2. Sign in with **GitHub** (easiest) or email.
3. You may be asked to create an **Organization**. Enter a name (e.g. **My Org** or your name) and continue.

### 1.2 Create a new project

1. Click **New project**.
2. If asked, choose your **Organization**.
3. Fill in:
   - **Name:** `decidr` (or any name you like).
   - **Database Password:** Create a strong password and **save it somewhere safe**. You need it only for direct database access (e.g. Supabase CLI or Table Editor). The app uses API keys, not this password.
   - **Region:** Pick the one closest to you or your users (e.g. **East US (N. Virginia)** or **West EU (Ireland)**).
4. Click **Create new project**.
5. Wait 1–2 minutes until the project status is **Active** (green).

---

## Part 2: Get your API keys and add them to the app

Supabase now uses **publishable** and **secret** keys (2025/2026). The old **anon** and **service_role** keys still work but are legacy; use the new ones when possible.

### 2.1 Find Project URL and new keys in Supabase

1. In the left sidebar, click the **Settings** (gear) icon at the bottom.
2. Click **API** (or **API Keys** in some layouts) under **Project Settings**.
3. **Project URL**  
   Copy the **Project URL** (e.g. `https://xxxxx.supabase.co`). You’ll use it as `NEXT_PUBLIC_SUPABASE_URL`.
4. **New keys (recommended)**  
   - Open the **API Keys** tab if you see it.
   - If there’s a **Create new API Keys** or **Publishable key** section:
     - **Publishable key** (`sb_publishable_...`) — use this for the app (browser + server auth). Safe to expose in frontend.
     - **Secret key** (`sb_secret_...`) — only for backend/admin; never in the browser. Decidr doesn’t need it for normal runs; optional in `.env`.
   - If you don’t see publishable/secret, use the **Legacy API Keys** (or **API** page):
     - **anon** key → use as fallback for the publishable key in the app.
     - **service_role** key → only for backend; optional for this app.

### 2.2 Add keys to your app

1. In your Decidr project folder, copy the example env file:
   ```bash
   cp .env.example .env.local
   ```
2. Open **`.env.local`** in your editor.
3. Fill in (use **new keys** if your project has them):

   **With new keys (recommended):**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Optionally, if you create a secret key for scripts/admin:  
   `SUPABASE_SECRET_KEY=sb_secret_...`

   **With legacy keys (if no publishable key yet):**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
   (The app accepts either: it uses publishable if set, otherwise anon.)

4. Save the file. **Do not** commit `.env.local` to git (it should be in `.gitignore`).

---

## Part 3: Create the database tables

Your app expects tables named `decisions`, `usage`, and `subscriptions`. You create them by running a SQL script once.

### 3.1 Open the SQL Editor

1. In the Supabase left sidebar, click **SQL Editor**.
2. Click **New query** so you have a blank editor.

### 3.2 Run the migration

1. Open the file **`supabase/migrations/001_initial.sql`** in your Decidr repo (in your code editor).
2. Select all its contents (Ctrl+A / Cmd+A) and copy.
3. Paste into the Supabase SQL Editor.
4. Click **Run** (or press Ctrl+Enter / Cmd+Enter).
5. You should see **Success. No rows returned** at the bottom.

Done: the tables, indexes, Row Level Security (RLS) policies, and triggers are now created.

### 3.3 Check that tables exist

1. In the left sidebar, click **Table Editor**.
2. You should see: **decisions**, **usage**, **subscriptions**. You can click each to see columns (no data yet is fine).

---

## Part 4: Turn on Email authentication

1. In the left sidebar, click **Authentication** (person icon).
2. Click **Providers** in the sub-menu.
3. Find **Email** in the list — it should already be **Enabled**.
4. (Optional) Click **Email** to adjust:
   - **Confirm email:** Recommended **On** in production (users must click the link in the email). You can turn it **Off** for local testing so signup works without checking email.
   - Leave other defaults if you’re not sure.

---

## Part 5: Set redirect URLs and Site URL

Supabase only redirects users to URLs you allow. You must add your app’s URLs here.

### 5.1 Open URL configuration

1. Still under **Authentication**, click **URL Configuration** in the left menu.

### 5.2 Site URL

- This is the “home” URL of your app.
- **Local development:** set to `http://localhost:3000`
- **Production:** set to your real domain, e.g. `https://decidr.vercel.app` or `https://yourdomain.com`

You can change this later when you deploy.

### 5.3 Redirect URLs

Add every URL Supabase may redirect to after login, signup, or password reset.

**For local development, add these four (one per line if the box allows multiple lines):**

```
http://localhost:3000/auth/callback
http://localhost:3000/reset-password
http://127.0.0.1:3000/auth/callback
http://127.0.0.1:3000/reset-password
```

**When you deploy, also add your production URLs**, e.g.:

```
https://your-domain.com/auth/callback
https://your-domain.com/reset-password
```

Click **Save** after editing.

---

## Part 6: (Optional) Confirm email for local testing

If **Confirm email** is On, new users must click the link in the email before they can sign in. For local development you can:

- Use a real email you control and click the link, or  
- Turn **Confirm email** **Off** under **Authentication → Providers → Email** so you can sign in immediately after signup.

---

## Part 7: Add app URL to .env.local

Your app uses `NEXT_PUBLIC_APP_URL` for things like share links and password-reset redirects.

In **`.env.local`** set:

- **Local:**  
  `NEXT_PUBLIC_APP_URL=http://localhost:3000`
- **Production (later):**  
  `NEXT_PUBLIC_APP_URL=https://your-domain.com`

---

## Part 8: Run the app and test

1. From the Decidr project folder run:
   ```bash
   npm run dev
   ```
2. Open **http://localhost:3000** in your browser.
3. Click **Get started** or **Sign in** and go to **Sign up**.
4. Enter an email and password and submit.
5. If you have **Confirm email** on, check your email and click the link; then sign in. If you turned it off, sign in right away.
6. You should land on the **Dashboard**. Try creating a decision to confirm the app is reading/writing the Supabase database.

---

## Quick checklist

| Step | What you did |
|------|-------------------------------|
| 1 | Created Supabase account and project |
| 2 | Copied Project URL, anon key, service_role key into `.env.local` |
| 3 | Ran `001_initial.sql` in SQL Editor |
| 4 | Checked Email provider is enabled (and optionally Confirm email) |
| 5 | Set **Site URL** and **Redirect URLs** (including `/auth/callback` and `/reset-password`) |
| 6 | Set `NEXT_PUBLIC_APP_URL` in `.env.local` |
| 7 | Ran `npm run dev` and tested signup/sign-in and a decision |

---

## If something goes wrong

- **“Invalid redirect URL” or redirect doesn’t work**  
  Make sure the exact URL (including `http` vs `https`, port, and path) is in **Redirect URLs** and **Site URL** matches how you open the app.

- **“Email not confirmed”**  
  Either click the link in the signup email, or turn off **Confirm email** under Authentication → Providers → Email for testing.

- **Tables don’t exist / RLS errors**  
  Run **`supabase/migrations/001_initial.sql`** again in the SQL Editor and check for errors in the message panel.

- **App can’t reach Supabase**  
  Check that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` match **Settings → API** and that you restarted the dev server after changing `.env.local`.

---

## Next steps

- Add **OpenRouter** for AI: get an API key from [openrouter.ai](https://openrouter.ai), add `OPENROUTER_API_KEY` to `.env.local`, and restart the app.
- When you deploy (e.g. Vercel), add the same env vars in the hosting dashboard and add your production **Site URL** and **Redirect URLs** in Supabase.
