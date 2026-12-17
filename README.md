# ☕ Kafe Mekong: Telegram Mini App (Next.js + Vercel)

A coffee-shop ordering Mini App: menu, product options, cart, pickup time, order ticket, order history, a stamp-card reward and English / Khmer.

Live: https://testminiapptg.vercel.app

## Project structure

```
app/
  layout.tsx            Loads the Telegram SDK and fonts
  page.tsx              Renders <KafeApp />
  globals.css           Design (light/dark follows Telegram)
  api/orders/route.ts   POST: verifies Telegram data, recomputes prices, sends the receipt via the bot
  api/bot/route.ts      Telegram webhook: the bot answers /start 24/7, no PC needed
components/             React UI: KafeApp (state + Telegram buttons) and one file per screen
lib/
  menu.ts               ← EDIT PRODUCTS AND PRICES HERE
  cart.ts               Cart maths (shared by browser and server)
  i18n.ts               English / Khmer text
  telegram-client.ts    Browser helpers: haptics, CloudStorage, confirm
  server/telegram.ts    Server only: initData validation, Bot API calls
app/api/setup/route.ts POST: connects the bot to this deployment (run once)
scripts/set-webhook.mjs Same, from your PC using .env
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```
Outside Telegram, an in-page orange button stands in for Telegram's `MainButton`.

## Deploy (Vercel)

The Vercel project `testminiapptg` is connected to this GitHub repo, so **every `git push` to `main` deploys automatically.**

### One-time setup

1. **Add the bot token to Vercel:** Vercel → testminiapptg → Settings → Environment Variables → add `BOT_TOKEN` (Production) → then Redeploy.
   - Or from a terminal: `vercel env add BOT_TOKEN production`
2. **Connect the bot:** after the token is deployed, run once:
   ```bash
   curl -X POST https://testminiapptg.vercel.app/api/setup
   ```
   The server uses its own BOT_TOKEN to set the webhook (`/api/bot`), the **☕ Order** menu button and `/start`.
   (Or locally with a `.env` file: `npm run set-webhook`.)

## Staff group notifications

Every new order is posted in a staff Telegram group with a **✅ Mark ready** button. Tapping it messages the customer "your order is ready" (in their language) and the button changes to show who marked it and when.

1. Create a Telegram group for staff and add the bot to it.
2. In the group, send `/chatid`. The bot replies with the group ID (e.g. `-1001234567890`).
3. Add it in Vercel as `STAFF_CHAT_ID` (Production), redeploy, then run `curl -X POST https://testminiapptg.vercel.app/api/setup` once.

Only taps inside that group are accepted.

## How security works

- Without `BOT_TOKEN`, orders are accepted without checks (demo mode).
- With `BOT_TOKEN`, the server **verifies Telegram's `initData` signature** (HMAC-SHA256). Orders only work from inside Telegram, and the server knows the real user ID.
- Prices are **always recalculated on the server** from `lib/menu.ts`. Unknown products are dropped.
- The webhook only accepts calls carrying a secret derived from the bot token.

## Next ideas

- Save orders in a database: add Neon Postgres from the Vercel Marketplace and write to it in `app/api/orders/route.ts` (see the TODO there).
- Notify a staff group when an order arrives, and add an admin page to mark orders "Ready".
- Payments with Telegram Stars (`openInvoice`) or KHQR.
