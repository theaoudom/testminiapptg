# ☕ Kafe Mekong: Telegram Mini App

A coffee-shop ordering Mini App: menu, product options, cart, pickup time, order ticket, order history, a stamp-card reward and English / Khmer. It is plain HTML, CSS and JS, with no build step.

## Files

| File | What it is |
|---|---|
| `index.html` | Page shell. Loads the Telegram SDK. |
| `styles.css` | Design (light and dark follow the user's Telegram theme). |
| `data.js` | **Menu: edit products, prices and categories here.** |
| `app.js` | App logic and Telegram integration. |
| `bot/bot.js` | Bot (Node 20+, no packages): menu button, /start, receives orders. |

## Telegram features used

- `MainButton`: the big bottom button ("Add to order", "View order", "Place order")
- `BackButton`: native back arrow in the Telegram header
- `HapticFeedback`: vibration on taps and success
- `themeParams` / `colorScheme`: follows dark or light mode, and colours the header to match
- `initDataUnsafe.user`: greets the user by name and photo, and picks Khmer if their Telegram is Khmer
- `CloudStorage`: cart, favourites, orders and stamps sync across the user's devices
- `showConfirm`: native confirm dialogs
- `sendData`: sends the order receipt back to the bot chat

## 1. Try it in your browser

```bash
npx serve .
```
Open the address it prints. Outside Telegram, an in-page orange button stands in for the `MainButton`.

## 2. Host it (it must be HTTPS)

Pick one:
- **GitHub Pages:** push this folder to a repo, then Settings → Pages → Deploy from branch.
- **Vercel:** `npx vercel` in this folder.
- **Quick test from your PC:** `npx serve .` and in another terminal `npx cloudflared tunnel --url http://localhost:3000`. Use the `https://….trycloudflare.com` URL.

## 3. Create the bot

1. In Telegram, open **@BotFather** → `/newbot` → copy the token.
2. Copy `.env.example` to `.env` and fill in `BOT_TOKEN` and `WEBAPP_URL`.
3. Run:
   ```bash
   node --env-file=.env bot/bot.js
   ```
4. Open your bot and send `/start`.

The bot sets the **☕ Order** menu button automatically. You can also register it as a full Mini App with a direct link in BotFather → `/newapp`.

> **"Send receipt to chat"** only works when the app is opened from the **🛒 Order** keyboard button. This is Telegram's rule for `sendData`. When the app is opened from the menu or inline button, the order is still saved in the app.

## Ideas for next steps

- Save orders on a real backend and **validate `initData`** on the server (HMAC with your bot token). Never trust `initDataUnsafe` for payments.
- Take payments with Telegram Payments / Stars (`openInvoice`), or a KHQR deep link.
- Notify a staff group when a new order arrives, and add an admin page to mark orders "Ready".
