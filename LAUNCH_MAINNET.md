# Asset #1 — 4-Step Mainnet Launch Checklist (Real USDC)

Follow these 4 short steps to go live on the internet and receive real USDC 24/7.

## Step 1: Prepare Your Real Stellar Mainnet Wallet (2 Minutes)
1. Install **Lobstr** (mobile) or **Freighter** (browser) and save your secret recovery phrase safely.
2. Fund it with ~2–5 XLM (so your Mainnet account is active) and **add the official Circle USDC trustline** (`USDC` — Issuer `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN`).
3. Copy your public address (`G...`) — this goes into `STELLAR_RECIPIENT`.

## Step 2: Get Your Mainnet x402 Key (1 Minute, Optional — for AI Agents)
- Go to https://channels.openzeppelin.com/gen and generate an API key → paste into `OZ_API_KEY`.
- *(Human USDC QR Checkout works immediately even without `OZ_API_KEY`!)*

## Step 3: Deploy Online Free on Render (3 Minutes)
1. Push `F:\stellar\skill-factory` to a private or public **GitHub** repo (`.env` is safely ignored by `.gitignore`).
2. Sign in to https://render.com → **New + → Blueprint** → pick your GitHub repo (`render.yaml` configures everything automatically!).
3. Enter your 3 secret env vars on Render:
   - `STELLAR_RECIPIENT` = your real Mainnet `G...` wallet address
   - `GEMINI_API_KEY` = your Gemini API key
   - `OZ_API_KEY` = your OpenZeppelin Channels key (for AI Agents)
4. Click **Deploy** → Render gives you a live HTTPS link like `https://stellar-character-profile.onrender.com`.

## Step 4: Share Your Link & Collect Real USDC!
- **Humans** visit your link → enter Name, Gender, Birthdate, City → scan the **Stellar USDC QR** with Lobstr/Freighter (`$0.50 USDC`) → report + 5 AI Advisor questions unlock automatically in ~5 seconds!
- **AI Agents** call `POST https://your-link/paid/natal-chart` (`$0.50 USDC`) and `POST https://your-link/paid/natal-chat` (`$0.10 USDC`) automatically over **Stellar x402**!
