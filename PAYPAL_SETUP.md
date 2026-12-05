# Upgrade 3 — 3-Step Direct PayPal + Card Setup (Inside `chart.hotgraphicksa.com`)

Accept **PayPal + Visa & Mastercard** directly inside `chart.hotgraphicksa.com` — no external store needed!

## 1. Run the SQL Once in Supabase
Open Supabase **SQL Editor → New Query**, paste `supabase-upgrade3.sql`, and click **Run**.

## 2. Get Your 2 Keys from PayPal Developer (1 Minute)
1. Go to https://developer.paypal.com and sign in with your **PayPal Business** account.
2. Click **Apps & Credentials** → choose **Sandbox** (to test free) or **Live** (for real money).
3. Click **Create App** → name it `HotGraphic Chart` → click **Create App**.
4. Copy:
   - **Client ID**
   - **Secret**

## 3. Paste into Render → Environment
Add these keys in Render → `stellar-character-profile` → **Environment**:
- `PAYPAL_CLIENT_ID` = your Client ID
- `PAYPAL_CLIENT_SECRET` = your Secret
- `PAYPAL_MODE` = `sandbox` *(change to `live` when using Live keys!)*
- `PAYPAL_PRICE_USD` = `1.35` *(~5 SAR, or any USD price you want)*
- `PAYPAL_CREDITS_PER_ORDER` = `1`
- `FREE_SIGNUP_CREDITS` = `1` *(1 free trial report for each new Google user)*
- Flip **`LAUNCH_MODE`** = `paid` whenever you're ready to start charging → **Save, rebuild, and deploy**!
