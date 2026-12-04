# Upgrade 2 — 3-Minute Free Supabase + Google Sign-In Setup

Follow these 4 tiny steps to turn on **Sign in with Google**, **Permanent Saved Reports**, and **Permanent Cloud Analytics**:

## 1. Create a Free Supabase Project (1 min)
1. Go to https://supabase.com → Sign in with GitHub → **New Project** (name it `hotgraphic-chart`, pick nearest region, Free plan).
2. Open **SQL Editor → New Query**, paste the entire contents of `supabase.sql` from this repo, and click **Run**.

## 2. Enable Google Sign-In (1 min)
1. In Supabase → **Authentication → URL Configuration**:
   - **Site URL:** `https://chart.hotgraphicksa.com`
   - **Redirect URLs:** add `https://chart.hotgraphicksa.com`
2. In Supabase → **Authentication → Providers → Google** → toggle **Enable Google** and paste your Google OAuth Client ID & Secret from https://console.cloud.google.com/apis/credentials (Authorized Redirect URI = the exact callback URL shown inside Supabase!).

## 3. Paste 3 Keys into Render → Environment (30 sec)
In Supabase → **Project Settings → API**, copy these 3 values into Render → **Environment**:
- `SUPABASE_URL` = Project URL (`https://xxxx.supabase.co`)
- `SUPABASE_ANON_KEY` = `anon / public` key
- `SUPABASE_SERVICE_ROLE_KEY` = `service_role / secret` key

Click **Save, rebuild, and deploy** on Render!

## 4. Verify
- Open https://chart.hotgraphicksa.com → **Sign in with Google** appears automatically!
- Open https://chart.hotgraphicksa.com/admin → Database badge switches to **Supabase Cloud (Permanent)**!
