# Upgrade 3 — 4-Step Lemon Squeezy Card & Apple Pay Setup

Accept **Visa, Mastercard, Apple Pay & Google Pay** worldwide (Saudi Arabia, Iraq, Libya, Tunisia & global) — Lemon Squeezy handles global taxes automatically.

## 1. Run 1 SQL Snippet in Supabase (10 Seconds)
Open Supabase **SQL Editor → New Query**, paste `supabase-upgrade3.sql`, and click **Run**.

## 2. Create Your Product on Lemon Squeezy (2 Minutes)
1. Sign up free at https://lemonsqueezy.com → create your Store (e.g., **HotGraphic**).
2. Create 1 **Single Payment** product: e.g. **"Character Profile Credit (Full Report + AI Advisor)"** at **$2.99** (or **$4.99** for 1 or 3 credits).
3. Copy your:
   - **Store ID** (from Settings → Stores)
   - **Variant ID** (from Products → click your product → Variant ID)
   - **API Key** (from Settings → API → `+`)

## 3. Add Your Webhook in Lemon Squeezy (30 Seconds)
1. In Lemon Squeezy → **Settings → Webhooks → `+`**:
   - **Callback URL:** `https://chart.hotgraphicksa.com/api/webhooks/lemonsqueezy`
   - **Signing Secret:** type any strong random password (remember it for Render!)
   - **Events:** check **`order_created`**
2. Click **Save Webhook**.

## 4. Paste 4 Keys into Render → Environment (30 Seconds)
- `LEMONSQUEEZY_API_KEY` = your Lemon Squeezy API key
- `LEMONSQUEEZY_STORE_ID` = your Store ID
- `LEMONSQUEEZY_VARIANT_ID` = your Variant ID
- `LEMONSQUEEZY_WEBHOOK_SECRET` = the exact Signing Secret you set in step 3
- *(Optional)* `CARD_PRICE_LABEL` = `$2.99` · `LEMONSQUEEZY_CREDITS_PER_ORDER` = `1` · `FREE_SIGNUP_CREDITS` = `1` (gives each new Google user 1 free trial report before buying!)
- When ready to start charging, flip **`LAUNCH_MODE`** = `paid` → **Save, rebuild, and deploy**!
