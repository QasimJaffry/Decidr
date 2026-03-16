# Deploy Decidr to Vercel

Follow these steps to connect your repo to Vercel and go live.

---

## 1. Push your code to GitHub

If the project isn’t on GitHub yet:

```bash
git add .
git commit -m "Ready for Vercel deploy"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/architect-ai.git
git push -u origin main
```

*(Replace `YOUR_USERNAME` and repo name with your actual GitHub repo URL.)*

---

## 2. Import the project in Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (use **Continue with GitHub**).
2. Click **Add New…** → **Project**.
3. **Import** the `architect-ai` (or your repo name) repository.
4. Vercel will detect **Next.js** and set:
   - **Framework Preset:** Next.js  
   - **Build Command:** `next build`  
   - **Output Directory:** (leave default)  
   - **Install Command:** `npm install`  
5. **Do not deploy yet** — add environment variables first (Step 3).

---

## 3. Add environment variables in Vercel

In the import screen (or later: **Project → Settings → Environment Variables**), add these. Use **Production**, and optionally **Preview** and **Development** if you want the same values there.

| Name | Value | Notes |
|------|--------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL | From Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your publishable key | Or `NEXT_PUBLIC_SUPABASE_ANON_KEY` if using legacy |
| `SUPABASE_SECRET_KEY` | Your secret key | Or `SUPABASE_SERVICE_ROLE_KEY` if using legacy |
| `OPENROUTER_API_KEY` | Your OpenRouter API key | Required for AI extract/evaluate |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` | **Set this after first deploy** (see Step 5) |

**Optional:**

| Name | Value |
|------|--------|
| `OPENROUTER_MODEL` | e.g. `openrouter/auto` (or leave blank) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | If using Stripe |
| `STRIPE_SECRET_KEY` | If using Stripe |
| `STRIPE_WEBHOOK_SECRET` | If using Stripe webhooks |

**Leave unset for production:**  
`NEXT_PUBLIC_BYPASS_AUTH`, `NEXT_PUBLIC_ALLOW_SEED`, `NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD` (so the live app uses real auth and no demo bypass).

---

## 4. Deploy

1. Click **Deploy**.
2. Wait for the build to finish. If it fails, check the build logs (often a missing env var or TypeScript error).
3. When it succeeds, Vercel gives you a URL like `https://architect-ai-xxx.vercel.app` or `https://your-project.vercel.app`.

---

## 5. Set production URL and Supabase redirects

1. **Vercel:** Project → **Settings** → **Environment Variables**.
   - Edit `NEXT_PUBLIC_APP_URL` and set it to your live URL, e.g. `https://architect-ai-xxx.vercel.app`.
   - Save and **redeploy** (Deployments → ⋮ on latest → Redeploy) so the app uses the correct URL for auth redirects and share links.

2. **Supabase:** [Dashboard](https://supabase.com/dashboard) → your project → **Authentication** → **URL Configuration**.
   - **Site URL:** set to your Vercel URL, e.g. `https://architect-ai-xxx.vercel.app`.
   - **Redirect URLs:** add:
     - `https://architect-ai-xxx.vercel.app/auth/callback`
     - `https://architect-ai-xxx.vercel.app/reset-password`
     - (Use your real Vercel domain in place of `architect-ai-xxx.vercel.app`.)
   - Save.

After that, sign-up, sign-in, and password reset will work on the live site.

---

## 6. Custom domain (optional)

In Vercel: **Project → Settings → Domains** → add your domain and follow the DNS instructions. Then set **Site URL** and **Redirect URLs** in Supabase to use that domain instead of the `.vercel.app` URL.

---

## Quick checklist

- [ ] Code pushed to GitHub  
- [ ] Project imported in Vercel (Next.js detected)  
- [ ] All required env vars added (Supabase URL + keys, OpenRouter key)  
- [ ] First deploy successful  
- [ ] `NEXT_PUBLIC_APP_URL` set to the Vercel URL and redeployed  
- [ ] Supabase Site URL and Redirect URLs updated for the Vercel domain  
- [ ] Test sign-up and sign-in on the live URL  
